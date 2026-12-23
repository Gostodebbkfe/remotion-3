import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { PerspectiveCamera, Vector3 } from "three";
import { useCurrentFrame } from "remotion";
import { scenes } from "../data/scenes";
import { CAMERA } from "../theme";
import { EASE, type EaseName, type Vec3 } from "../utils/animation";
import { HEIGHT, WIDTH } from "../utils/timing";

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
  .flatMap((sc) => sc.cameraKeys.map((k) => ({ frame: sc.startFrame + k.at, easing: (k.easing ?? "inOut") as EaseName, ...toSpherical(k.position, k.target, k.zoom ?? 1) })))
  .sort((a, b) => a.frame - b.frame);

const fovFor = (zoom: number) => (2 * Math.atan(Math.tan(((CAMERA.fov / 2) * Math.PI) / 180) / zoom) * 180) / Math.PI;

const unwrapAngles = (values: number[]) => {
  const out = [values[0]];
  for (let i = 1; i < values.length; i++) {
    let next = values[i];
    while (next - out[i - 1] > Math.PI) next -= Math.PI * 2;
    while (next - out[i - 1] < -Math.PI) next += Math.PI * 2;
    out.push(next);
  }
  return out;
};

const trackFor = (values: number[], driftPerFrame = 0) => ({
  initial: values[0],
  driftPerFrame,
  segments: KEYS.slice(0, -1).map((key, i) => {
    const next = KEYS[i + 1];
    const interval = next.frame - key.frame;
    // Sobrepõe o próximo movimento entre 0,3 e 1,3 s antes da chegada.
    const lead = i === 0 ? 0 : Math.min(39, Math.max(9, Math.round(interval * 0.22)));
    return {
      startFrame: key.frame - lead,
      endFrame: next.frame,
      amount: values[i + 1] - values[i],
      easing: !next.easing || next.easing === "linear" ? EASE.softPeak : EASE[next.easing],
    };
  }),
});

const cameraTracks = (() => {
  const targets = [0, 1, 2].map((axis) => KEYS.map((k) => k.target[axis] as number));
  return {
    target: targets.map((values) => trackFor(values)),
    logDistance: trackFor(KEYS.map((k) => Math.log(k.distance))),
    azimuth: trackFor(unwrapAngles(KEYS.map((k) => k.azimuth)), 0.00012),
    elevation: trackFor(KEYS.map((k) => k.elevation), 0.00004),
    logZoom: trackFor(KEYS.map((k) => Math.log(k.zoom))),
  };
})();

const evalTrack = (frame: number, track: ReturnType<typeof trackFor>) => {
  let value = track.initial + track.driftPerFrame * frame;
  for (const segment of track.segments) {
    const t = Math.max(0, Math.min(1, (frame - segment.startFrame) / (segment.endFrame - segment.startFrame)));
    if (frame > segment.startFrame) value += segment.amount * segment.easing(t);
  }
  return value;
};

/** Pose da câmera no frame global; trilhas aditivas mantêm movimentos sobrepostos. */
export const cameraPoseAt = (frame: number): CameraPose => {
  const target: Vec3 = [
    evalTrack(frame, cameraTracks.target[0]),
    evalTrack(frame, cameraTracks.target[1]),
    evalTrack(frame, cameraTracks.target[2]),
  ];
  const distance = Math.exp(evalTrack(frame, cameraTracks.logDistance));
  const azimuth = evalTrack(frame, cameraTracks.azimuth);
  const elevation = evalTrack(frame, cameraTracks.elevation);
  const zoom = Math.exp(evalTrack(frame, cameraTracks.logZoom));
  return { position: sphericalToPosition(target, distance, azimuth, elevation), target, fov: fovFor(zoom) };
};

export const sphericalToPosition = (target: Vec3, distance: number, azimuth: number, elevation: number): Vec3 => [
  target[0] + distance * Math.sin(azimuth) * Math.cos(elevation),
  target[1] + distance * Math.sin(elevation),
  target[2] + distance * Math.cos(azimuth) * Math.cos(elevation),
];

const scratch = new PerspectiveCamera();
const v = new Vector3();

export const projectPoint = (pose: CameraPose, point: Vec3, width = WIDTH, height = HEIGHT) => {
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

export const usePose = (pose: CameraPose) => {
  const camera = useThree((st) => st.camera) as PerspectiveCamera;
  useLayoutEffect(() => {
    camera.position.set(...pose.position);
    camera.fov = pose.fov;
    camera.near = CAMERA.near;
    camera.far = CAMERA.far;
    camera.lookAt(...pose.target);
    camera.updateProjectionMatrix();
  }, [camera, pose]);
};

export const CameraController: React.FC = () => {
  const frame = useCurrentFrame();
  usePose(cameraPoseAt(frame));
  return null;
};
