// cameraC.ts — câmera da casa 5×25: órbita alvo/dist/azim/elev por cena, fov 30.
// Lote em metros (1 u = 1 m): casa z 7..22, rua em z > 25.
import { SCENE_FRAMES, DURATION } from "./timing";
import { orbit, type Vec3 } from "./animation";

export type PoseB = { position: Vec3; target: Vec3; fov: number };
type KeyB = { u: number; pose: PoseB };

const K = (u: number, target: Vec3, dist: number, azim: number, elev: number): KeyB => ({ u, pose: { ...orbit(target, dist, azim, elev), fov: 30 } });

const POSES: KeyB[][] = [
  // 1 terreno: rua -> gabarito
  [K(0, [0, 0.8, 15], 42, 14, 12), K(1, [0, 0.6, 15], 32, 9, 9)],
  // 2 escavacao: desce no corte
  [K(0, [0, -0.5, 14], 36, 12, 18), K(1, [0, -1.0, 14], 26, 7, 26)],
  // 3 fundacao: sapatas + betoneira na rua
  [K(0, [0, 0.2, 14], 30, 6, 22), K(1, [0, 0.0, 13], 24, 3, 18)],
  // 4 alvenaria: 3/4 alto por cima dos vizinhos
  [K(0, [0, 2.2, 14], 40, 14, 24), K(1, [0, 3.2, 14], 33, 10, 21)],
  // 5 laje: 3/4 alto
  [K(0, [0, 4.2, 14], 36, 22, 28), K(1, [0, 5.0, 14], 29, 15, 24)],
  // 6 cobertura: frontal
  [K(0, [0, 3.6, 15], 32, 7, 12), K(1, [0, 4.3, 15], 26, 4, 10)],
  // 7 acabamento: fachada
  [K(0, [0, 2.6, 20], 20, 6, 8), K(1, [0, 3.1, 19], 16, 3, 6)],
  // 8 entrega: pull-back
  [K(0, [0, 3.0, 16], 34, 6, 11), K(1, [0, 3.4, 15], 46, 9, 15)],
];

const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixV = (a: Vec3, b: Vec3, t: number): Vec3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export const cameraPoseAtC = (frame: number): PoseB => {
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
