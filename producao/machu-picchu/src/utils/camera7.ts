// camera7.ts — pose de câmera da v7: interpolação esférica entre as chaves da cena ativa.
// Sem drift/shake globais: o "sismo" da cena 5 vive na geometria do set (regra v7).
import { PerspectiveCamera, Vector3 } from "three";
import { CAMERA } from "../theme";
import { lerp } from "./animation";
import type { CameraPose } from "./camera";
import { scenes7 } from "../data/scenesV7";

const toSpherical = (position: [number, number, number], target: [number, number, number]) => {
  const dx = position[0] - target[0];
  const dy = position[1] - target[1];
  const dz = position[2] - target[2];
  const distance = Math.hypot(dx, dy, dz);
  return { target, distance, azimuth: Math.atan2(dx, dz), elevation: Math.asin(dy / distance) };
};

const fromSpherical = (target: [number, number, number], distance: number, azimuth: number, elevation: number): [number, number, number] => [
  target[0] + distance * Math.cos(elevation) * Math.sin(azimuth),
  target[1] + distance * Math.sin(elevation),
  target[2] + distance * Math.cos(elevation) * Math.cos(azimuth),
];

const ease = (t: number, name?: string) => {
  const x = Math.min(1, Math.max(0, t));
  return name === "linear" ? x : x * x * (3 - 2 * x); // inOut smoothstep
};

export const cameraPoseAt7 = (frame: number): CameraPose => {
  const scene = scenes7.find((s) => frame >= s.startFrame && frame < s.startFrame + s.durationInFrames) ?? scenes7[scenes7.length - 1];
  const local = frame - scene.startFrame;
  const keys = scene.camera.keys.map((k) => ({ at: k.at, ...toSpherical(k.position, k.target) }));
  let i = 0;
  while (i < keys.length - 2 && local > keys[i + 1].at) i++;
  const a = keys[i];
  const b = keys[Math.min(i + 1, keys.length - 1)];
  const span = Math.max(1, b.at - a.at);
  const t = ease((local - a.at) / span, scene.camera.keys[Math.min(i + 1, scene.camera.keys.length - 1)].easing);
  const target: [number, number, number] = [lerp(a.target[0], b.target[0], t), lerp(a.target[1], b.target[1], t), lerp(a.target[2], b.target[2], t)];
  const position = fromSpherical(target, lerp(a.distance, b.distance, t), lerp(a.azimuth, b.azimuth, t), lerp(a.elevation, b.elevation, t));
  return { position, target, fov: CAMERA.fov };
};

export const projectPoint7 = (pose: CameraPose, point: [number, number, number], width: number, height: number) => {
  const scratch = new PerspectiveCamera();
  const v = new Vector3();
  scratch.fov = pose.fov;
  scratch.aspect = width / height;
  scratch.near = CAMERA.near;
  scratch.far = CAMERA.far;
  scratch.position.set(...pose.position);
  scratch.lookAt(...pose.target);
  scratch.updateProjectionMatrix();
  scratch.updateMatrixWorld(true);
  v.set(...point).project(scratch);
  return { x: (v.x * 0.5 + 0.5) * width, y: (-v.y * 0.5 + 0.5) * height, visible: v.z < 1 };
};
