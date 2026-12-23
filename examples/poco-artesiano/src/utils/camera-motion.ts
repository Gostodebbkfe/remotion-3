import { unwrapAngles, type Vec3 } from "./animation";

// Trilha global de câmera: spline cúbica de Hermite monotônica (PCHIP) sobre as
// chaves de todas as cenas, em coordenadas esféricas (alvo, distância, azimute,
// elevação) com distância/zoom em escala logarítmica.
//
// Por que PCHIP (e não a interpolação por segmento com easing nem trilhas aditivas)?
// - Passa exatamente por cada pose-chave autorada (enquadramentos preservados);
// - velocidade contínua (C1) entre segmentos: a câmera não para a cada chave nem
//   acelera de uma vez ao sair de um segmento "linear" — sem pausas nem solavancos;
// - tangentes monotônicas: nenhum componente extrapola além dos valores das chaves
//   vizinhas (sem "respiração" do zoom no plano final, sem overshoot no alvo);
// - sobreposição natural: como a velocidade nas chaves é a média harmônica das
//   velocidades dos segmentos vizinhos, o movimento seguinte já começa a se insinuar
//   antes de a câmera chegar à chave (antecipação sem saltar a pose autorada).
//
// Sobre isso soma-se uma deriva senoidal limitada (a mesma do projeto original),
// que mantém micro-movimento constante inclusive nos trechos de menor ação.

export type SphericalKey = {
  frame: number;
  target: Vec3;
  distance: number;
  azimuth: number;
  elevation: number;
  zoom: number;
};

export type SphericalPose = Omit<SphericalKey, "frame">;

/** Deriva lenta e limitada da câmera (amplitudes em radianos; ~1,2% da distância). */
export const CAMERA_DRIFT = {
  azimuthAmplitude: 0.012,
  azimuthPeriod: 41,
  elevationAmplitude: 0.006,
  elevationPeriod: 33,
  elevationPhase: 1.3,
} as const;

/** Converte pose cartesiana (posição/alvo) em coordenadas esféricas orbitais. */
export const toSpherical = (position: Vec3, target: Vec3, zoom = 1): SphericalKey => {
  const dx = position[0] - target[0];
  const dy = position[1] - target[1];
  const dz = position[2] - target[2];
  const distance = Math.max(Math.hypot(dx, dy, dz), 1e-6);
  return {
    frame: 0,
    target: [target[0], target[1], target[2]],
    distance,
    azimuth: Math.atan2(dx, dz),
    elevation: Math.asin(Math.min(1, Math.max(-1, dy / distance))),
    zoom: Math.max(zoom, 1e-6),
  };
};

/** Pose cartesiana a partir de coordenadas esféricas orbitais. */
export const sphericalToPosition = (pose: SphericalPose): Vec3 => [
  pose.target[0] + pose.distance * Math.sin(pose.azimuth) * Math.cos(pose.elevation),
  pose.target[1] + pose.distance * Math.sin(pose.elevation),
  pose.target[2] + pose.distance * Math.cos(pose.azimuth) * Math.cos(pose.elevation),
];

// Componentes avaliados pela spline: alvo (xyz), logDist, azimute, elevação, logZoom.
const COMPONENTS = 7;

const keyToVector = (k: SphericalKey): number[] => [
  k.target[0],
  k.target[1],
  k.target[2],
  Math.log(Math.max(k.distance, 1e-6)),
  k.azimuth,
  k.elevation,
  Math.log(Math.max(k.zoom, 1e-6)),
];

/** Tangentes PCHIP (Fritsch–Butland) para um componente: zero em extremos locais. */
const pchipTangents = (values: number[], frames: number[]): number[] => {
  const n = values.length;
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i++) slopes.push((values[i + 1] - values[i]) / (frames[i + 1] - frames[i]));
  const m: number[] = new Array(n).fill(0);
  if (n === 2) return [slopes[0], slopes[0]];
  const endpoint = (h0: number, h1: number, d0: number, d1: number) => {
    let t = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1);
    if (Math.sign(t) !== Math.sign(d0)) t = 0;
    else if (Math.sign(d0) !== Math.sign(d1) && Math.abs(t) > Math.abs(3 * d0)) t = 3 * d0;
    return t;
  };
  m[0] = endpoint(frames[1] - frames[0], frames[2] - frames[1], slopes[0], slopes[1]);
  m[n - 1] = endpoint(frames[n - 1] - frames[n - 2], frames[n - 2] - frames[n - 3], slopes[n - 2], slopes[n - 3]);
  for (let i = 1; i < n - 1; i++) {
    const d0 = slopes[i - 1];
    const d1 = slopes[i];
    if (d0 === 0 || d1 === 0 || Math.sign(d0) !== Math.sign(d1)) {
      m[i] = 0;
    } else {
      const h0 = frames[i] - frames[i - 1];
      const h1 = frames[i + 1] - frames[i];
      const w1 = 2 * h1 + h0;
      const w2 = h1 + 2 * h0;
      m[i] = (w1 + w2) / (w1 / d0 + w2 / d1);
    }
  }
  return m;
};

export type CameraTrack = {
  /** Chaves deduplicadas (ordenadas), exatamente como autoradas. */
  keys: SphericalKey[];
  /** Pose esférica no frame global (função pura; inclui a deriva senoidal). */
  at: (frame: number) => SphericalPose;
};

/**
 * Monta a trilha global a partir das chaves esféricas de todas as cenas.
 * Chaves no mesmo frame colapsam na última (nas cenas atuais são duplicatas
 * idênticas de fim/início; se divergirem, vence a pose de início da cena seguinte).
 */
export const createCameraTrack = (input: SphericalKey[]): CameraTrack => {
  const sorted = [...input].sort((a, b) => a.frame - b.frame);
  const keys: SphericalKey[] = [];
  for (const k of sorted) {
    if (keys.length > 0 && keys[keys.length - 1].frame === k.frame) keys[keys.length - 1] = k;
    else keys.push(k);
  }
  const frames = keys.map((k) => k.frame);
  const vectors = keys.map(keyToVector);
  // Azimute desembrulhado: nunca dar a volta longa ao cruzar −π/π.
  const azimuths = unwrapAngles(vectors.map((v) => v[4]));
  azimuths.forEach((a, i) => (vectors[i][4] = a));
  const tangents: number[][] = [];
  for (let c = 0; c < COMPONENTS; c++) tangents.push(pchipTangents(vectors.map((v) => v[c]), frames));

  const at = (frame: number): SphericalPose => {
    let v: number[];
    if (keys.length === 1) {
      v = [...vectors[0]];
    } else {
      const f = Math.min(frames[frames.length - 1], Math.max(frames[0], frame));
      let i = 0;
      while (i < keys.length - 2 && f > frames[i + 1]) i++;
      const h = frames[i + 1] - frames[i];
      const u = h === 0 ? 0 : (f - frames[i]) / h;
      const u2 = u * u;
      const u3 = u2 * u;
      const h00 = 2 * u3 - 3 * u2 + 1;
      const h10 = u3 - 2 * u2 + u;
      const h01 = -2 * u3 + 3 * u2;
      const h11 = u3 - u2;
      v = vectors[0].map((_, c) => h00 * vectors[i][c] + h10 * h * tangents[c][i] + h01 * vectors[i + 1][c] + h11 * h * tangents[c][i + 1]);
    }
    const elevation = Math.min(Math.PI / 2 - 0.05, Math.max(-(Math.PI / 2 - 0.05), v[5] + CAMERA_DRIFT.elevationAmplitude * Math.sin(frame / CAMERA_DRIFT.elevationPeriod + CAMERA_DRIFT.elevationPhase)));
    return {
      target: [v[0], v[1], v[2]],
      distance: Math.exp(v[3]),
      azimuth: v[4] + CAMERA_DRIFT.azimuthAmplitude * Math.sin(frame / CAMERA_DRIFT.azimuthPeriod),
      elevation,
      zoom: Math.exp(v[6]),
    };
  };

  return { keys, at };
};
