// camera8.ts — câmera do v8 "A jornada de uma pedra": um movimento lento por cena,
// travelling lateral COLADO no bloco na cena 3 (chaves por u), grua abrindo na 6, push-in na 8.
// Enquadre vertical (fov 30 portrait): distâncias generosas e elevação média p/ ler a cena inteira.
import { SCENE_FRAMES, DURATION } from "./timing";
import { orbit, type Vec3 } from "./animation";

export type Pose8 = { position: Vec3; target: Vec3; fov: number };
type Key8 = { u: number; pose: Pose8 };

const K = (u: number, target: Vec3, dist: number, azim: number, elev: number): Key8 => ({ u, pose: { ...orbit(target, dist, azim, elev), fov: 30 } });

const POSES: Key8[][] = [
  [K(0, [0, 2.8, -12], 36, 14, 14), K(1, [0, 3.0, -12.5], 29, 9, 12)],
  [K(0, [-1.5, 2.2, -6.5], 30, 26, 10), K(1, [-0.2, 1.8, -6], 22, 18, 8)],
  [K(0, [-16, 1.0, 0], 17, 8, 7), K(0.39, [-5, 1.0, 0], 17, 6, 7), K(0.57, [9.5, 1.6, -1.8], 15, 10, 10), K(0.78, [12.6, 2.6, -3.6], 13, -6, 12), K(1, [13.5, 2.8, -4.2], 12, -10, 12)],
  [K(0, [0, -2.2, 1], 34, 10, 24), K(1, [0, -3.2, -1], 17, 4, 22)],
  [K(0, [0, 2.0, 0], 26, 8, 9), K(1, [0, 2.8, 0], 18, -2, 12)],
  [K(0, [0, 2.2, 0], 34, 12, 16), K(1, [0, 3.2, 0], 44, 9, 11)],
  [K(0, [0, 2.6, -4], 34, 12, 10), K(1, [1, 2.4, -2], 25, 18, 8)],
  [K(0, [0, 2.4, -2], 30, 6, 10), K(1, [0, 2.9, -3], 21, 3, 9)],
];

const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixV = (a: Vec3, b: Vec3, t: number): Vec3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export const cameraPoseAt8 = (frame: number): Pose8 => {
  const fr = Math.max(0, Math.min(DURATION - 1, frame));
  let i = SCENE_FRAMES.findIndex((sc, k) => fr >= sc.from && (k === SCENE_FRAMES.length - 1 || fr < SCENE_FRAMES[k + 1].from));
  if (i < 0) i = SCENE_FRAMES.length - 1;
  const sc = SCENE_FRAMES[i];
  const u = Math.max(0, Math.min(1, (fr - sc.from) / Math.max(1, sc.durationInFrames - 1)));
  const ks = POSES[i];
  let a = ks[0];
  let b = ks[ks.length - 1];
  for (let k = 0; k < ks.length - 1; k++) {
    if (u >= ks[k].u && u <= ks[k + 1].u) {
      a = ks[k];
      b = ks[k + 1];
      break;
    }
  }
  const span = Math.max(1e-6, b.u - a.u);
  const t = ease(Math.max(0, Math.min(1, (u - a.u) / span)));
  return { position: mixV(a.pose.position, b.pose.position, t), target: mixV(a.pose.target, b.pose.target, t), fov: 30 };
};
