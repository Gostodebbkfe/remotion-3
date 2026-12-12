import { scenes6, track6 } from "../data/scenesV6";
// FOV base igual ao de utils/camera.ts (30°); sem importar theme para este módulo ficar
// livre de CSS (scripts de depuração rodam via tsx sem bundler).
const CAMERA6 = { fov: 30 } as const;
import { EASE, lerp, progress, type EaseName, type Vec3 } from "./animation";
import { sphericalToPosition, type CameraPose } from "./camera";

// Câmera v6 — SETS FECHADOS: a pose do frame vem SÓ das chaves da cena ativa (cada set tem seu
// próprio trilho curto). Entre cenas há crossfade (MainSequenceV6), não movimento contínuo — por
// isso o frame local é CLAMPADO aos limites da cena: durante a janela do crossfade cada set segura
// a pose final/inicial (quadro estático), sem extrapolar o trilho nem "voar" entre poses alheias.
// Sem deriva micro nos holds (mesma regra do v5: aresta rasante + deriva sub-pixel = flicker).

type Spherical = { target: Vec3; distance: number; azimuth: number; elevation: number; zoom: number };

const toSpherical = (position: Vec3, target: Vec3, zoom: number): Spherical => {
  const dx = position[0] - target[0];
  const dy = position[1] - target[1];
  const dz = position[2] - target[2];
  const distance = Math.hypot(dx, dy, dz);
  return { target, distance, azimuth: Math.atan2(dx, dz), elevation: Math.asin(dy / distance), zoom };
};

const RAILS = scenes6.map((sc) => ({
  start: sc.startFrame,
  end: sc.startFrame + sc.durationInFrames,
  keys: sc.camera.keys.map((k) => ({ at: k.at, easing: (k.easing ?? "inOut") as EaseName, ...toSpherical(k.position, k.target, k.zoom ?? 1) })),
}));

const fovFor = (zoom: number) => (2 * Math.atan(Math.tan(((CAMERA6.fov / 2) * Math.PI) / 180) / zoom) * 180) / Math.PI;

/** Pose da câmera no frame GLOBAL (função pura — também ancora os rótulos 2D das cenas). */
export const cameraPoseAt6 = (frame: number): CameraPose => {
  const found = scenes6.findIndex((sc) => frame < sc.startFrame + sc.durationInFrames);
  const rail = RAILS[Math.max(0, Math.min(RAILS.length - 1, found === -1 ? RAILS.length - 1 : found))];
  const local = Math.max(0, Math.min(rail.end - rail.start - 1, frame - rail.start));
  const keys = rail.keys;
  let a = keys[0];
  let b = keys[keys.length - 1];
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].at <= local) a = keys[i];
    if (keys[i].at > local) {
      b = keys[i];
      break;
    }
    b = keys[i];
  }
  const t = b.at > a.at ? progress(local, a.at, b.at, EASE[b.easing]) : 1;
  const target: Vec3 = [lerp(a.target[0], b.target[0], t), lerp(a.target[1], b.target[1], t), lerp(a.target[2], b.target[2], t)];
  const distance = Math.exp(lerp(Math.log(a.distance), Math.log(b.distance), t));
  const azimuth = lerp(a.azimuth, b.azimuth, t);
  const elevation = lerp(a.elevation, b.elevation, t);
  const zoom = lerp(a.zoom, b.zoom, t);
  // tremor de TRANSLAÇÃO no sismo do set 5 (trilha quake.on): posição e alvo deslocados juntos,
  // sem paralaxe — os rótulos 2D projetam com esta mesma pose e tremem junto com o que nomeiam.
  const quake = Math.min(1, Math.max(0, track6("quake.on", frame, 0)));
  const amp = quake > 0 ? quake * Math.min(0.5, Math.max(0.08, distance * 0.012)) : 0;
  const sh: Vec3 = [amp * Math.sin(frame * 1.3), amp * 0.7 * Math.sin(frame * 1.7 + 1), amp * 0.5 * Math.sin(frame * 1.1 + 2)];
  // deriva viva contínua (review v6.1): push-in linear lento + balanço senoidal mínimo — nenhum
  // hold fica 100% parado; amplitude pequena o bastante para não virar "câmera bêbada"
  const lt = local / (rail.end - rail.start);
  const driftAz = 0.032 * Math.sin((2 * Math.PI * local) / (6.8 * 30) + rail.start * 0.13);
  const driftEl = 0.01 * Math.sin((2 * Math.PI * local) / (8.9 * 30) + rail.start * 0.07 + 1.1);
  const push = 1 - 0.055 * lt + 0.004 * Math.sin((2 * Math.PI * local) / (5.9 * 30) + 0.5);
  const position = sphericalToPosition(target, distance * push, azimuth + driftAz, elevation + driftEl);
  return {
    position: [position[0] + sh[0], position[1] + sh[1], position[2] + sh[2]],
    target: [target[0] + sh[0], target[1] + sh[1], target[2] + sh[2]],
    fov: fovFor(zoom),
  };
};
