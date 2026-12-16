// cameraB.ts — câmera do Burj: um movimento lento por cena (órbita alvo/dist/azim/elev),
// enquadre vertical fov 30. Torre ~28 unidades de altura (1 u ≈ 30 m).
import { SCENE_FRAMES, DURATION } from "./timing";
import { orbit, type Vec3 } from "./animation";

export type PoseB = { position: Vec3; target: Vec3; fov: number };
type KeyB = { u: number; pose: PoseB };

const K = (u: number, target: Vec3, dist: number, azim: number, elev: number): KeyB => ({ u, pose: { ...orbit(target, dist, azim, elev), fov: 30 } });

const POSES: KeyB[][] = [
  // 1 agulha: torre inteira + skyline
  [K(0, [0, 9, 0], 64, 18, 6), K(1, [0, 15, 0], 56, 12, 9)],
  // 2 fundações: desce no poço
  [K(0, [0, -2.4, 0], 28, 14, 36), K(1, [0, -3.5, 0], 20, 8, 50)],
  // 3 bomba: acompanha a forma que salta
  [K(0, [-6, 6, 0], 36, 14, 8), K(0.5, [0, 10, 0], 34, 8, 10), K(1, [0, 14, 0], 30, 5, 12)],
  // 4 flor: órbita alta lendo a planta em Y
  [K(0, [0, 10, 0], 52, 24, 42), K(1, [0, 12, 0], 44, 50, 50)],
  // 5 pele: travelling rente à fachada
  [K(0, [0, 9, 2], 20, 6, 5), K(1, [0, 7, 2], 15, 2, 3)],
  // 6 recordes: três monumentos no quadro
  [K(0, [-0.6, 8, -1], 62, 18, 9), K(1, [-0.6, 9, -1], 58, 12, 10)],
  // 7 estreia: noite, torre inteira + foguetes
  [K(0, [0, 11, 0], 60, 16, 8), K(1, [0, 13, 0], 52, 10, 10)],
  // 8 hoje: pull-back revelando torre + fonte
  [K(0, [0, 8, 2], 52, 24, 7), K(1, [0, 13, 0], 74, 14, 12)],
];

const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixV = (a: Vec3, b: Vec3, t: number): Vec3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export const cameraPoseAtB = (frame: number): PoseB => {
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
