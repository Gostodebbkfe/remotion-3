import { scenes, track } from "../data/scenes";
import { EASE, lerp, progress, type EaseName, type Vec3 } from "./animation";

const CAMERA = { fov: 30 } as const;

// Parte PURA da câmera (sem React/three): pose no frame global a partir das chaves de scenes.ts.
// Usada pelo CameraController e por scripts de depuração (tsx) — não importe CSS aqui.

export type CameraPose = { position: Vec3; target: Vec3; fov: number };

type Spherical = { target: Vec3; distance: number; azimuth: number; elevation: number; zoom: number };

const toSpherical = (position: Vec3, target: Vec3, zoom: number): Spherical => {
  const dx = position[0] - target[0];
  const dy = position[1] - target[1];
  const dz = position[2] - target[2];
  const distance = Math.hypot(dx, dy, dz);
  return { target, distance, azimuth: Math.atan2(dx, dz), elevation: Math.asin(dy / distance), zoom };
};

const KEYS = scenes
  .flatMap((sc) => sc.camera.keys.map((k) => ({ frame: sc.startFrame + k.at, easing: (k.easing ?? "inOut") as EaseName, ...toSpherical(k.position, k.target, k.zoom ?? 1) })))
  .sort((a, b) => a.frame - b.frame);

const fovFor = (zoom: number) => (2 * Math.atan(Math.tan(((CAMERA.fov / 2) * Math.PI) / 180) / zoom) * 180) / Math.PI;

/** Pose da câmera no frame global (função pura — também usada para ancorar rótulos 2D). */
export const cameraPoseAt = (frame: number): CameraPose => {
  let a = KEYS[0];
  let b = KEYS[0];
  for (let i = 0; i < KEYS.length; i++) {
    if (KEYS[i].frame <= frame) a = KEYS[i];
    if (KEYS[i].frame > frame) {
      b = KEYS[i];
      break;
    }
    b = KEYS[i];
  }
  const t = b.frame > a.frame ? progress(frame, a.frame, b.frame, EASE[b.easing]) : 1;
  const target: Vec3 = [lerp(a.target[0], b.target[0], t), lerp(a.target[1], b.target[1], t), lerp(a.target[2], b.target[2], t)];
  const distance = Math.exp(lerp(Math.log(a.distance), Math.log(b.distance), t));
  // SEM deriva micro: holds precisam ficar bit-a-bit estáticos. Uma deriva senoidal
  // sub-pixel (já testada: 0,012 rad az / 0,006 rad elev) fazia arestas rasantes
  // (listras do jardim, fiações de borda) cruzarem linhas de pixel em holds →
  // aliasing temporal visível como flicker de período 2 (medido no cartão final).
  // Movimento de verdade já dá vida; tremor do terremoto é intencional (abaixo).
  const azimuth = lerp(a.azimuth, b.azimuth, t);
  const elevation = lerp(a.elevation, b.elevation, t);
  const zoom = lerp(a.zoom, b.zoom, t);
  // terremoto de 363 (trilha quake.on, cena 7): a câmera treme — posição e alvo deslocados juntos, isto é, um tremor
  // de TRANSLAÇÃO (a imagem inteira oscila, sem paralaxe). Aqui na pose pura, e não no grupo do mundo, para que os
  // rótulos 2D (WorldLabel/Pin, que projetam com esta mesma pose) trema­m junto com o que nomeiam. Amplitude ≈ 1,2 %
  // da distância da câmera (0,8–4 m): o mesmo espaço em tela nos planos gerais (380 m) e nos closes (90–150 m);
  // frequências baixas (períodos de 3,7–5,7 quadros) — tremor pesado, não um bate-cabe de 2 quadros.
  const quake = Math.min(1, Math.max(0, track("quake.on", frame, 0)));
  const sx = quake > 0 ? quake * Math.min(4, Math.max(0.8, distance * 0.012)) : 0;
  const sh: Vec3 = [sx * Math.sin(frame * 1.3), sx * 0.7 * Math.sin(frame * 1.7 + 1), sx * 0.5 * Math.sin(frame * 1.1 + 2)];
  const position = sphericalToPosition(target, distance, azimuth, elevation);
  return { position: [position[0] + sh[0], position[1] + sh[1], position[2] + sh[2]], target: [target[0] + sh[0], target[1] + sh[1], target[2] + sh[2]], fov: fovFor(zoom) };
};

export const sphericalToPosition = (target: Vec3, distance: number, azimuth: number, elevation: number): Vec3 => [
  target[0] + distance * Math.sin(azimuth) * Math.cos(elevation),
  target[1] + distance * Math.sin(elevation),
  target[2] + distance * Math.cos(azimuth) * Math.cos(elevation),
];

