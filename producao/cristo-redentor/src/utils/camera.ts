import { scenes } from "../data/scenes";
import { EASE, lerp, progress, type EaseName, type Vec3 } from "./animation";

const CAMERA = { fov: 24 } as const;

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
  // deriva lenta e contínua: a câmera nunca fica totalmente parada
  const azimuth = lerp(a.azimuth, b.azimuth, t) + 0.012 * Math.sin(frame / 41);
  const elevation = lerp(a.elevation, b.elevation, t) + 0.006 * Math.sin(frame / 33 + 1.3);
  const zoom = lerp(a.zoom, b.zoom, t);
  return { position: sphericalToPosition(target, distance, azimuth, elevation), target, fov: fovFor(zoom) };
};

export const sphericalToPosition = (target: Vec3, distance: number, azimuth: number, elevation: number): Vec3 => [
  target[0] + distance * Math.sin(azimuth) * Math.cos(elevation),
  target[1] + distance * Math.sin(elevation),
  target[2] + distance * Math.cos(azimuth) * Math.cos(elevation),
];

