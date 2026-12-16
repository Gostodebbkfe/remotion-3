import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { PerspectiveCamera, Vector3 } from "three";
import { useCurrentFrame } from "remotion";
import { CAMERA } from "../theme";
import { WIDTH, HEIGHT } from "../utils/timing";
import type { Vec3 } from "../utils/animation";
import { cameraPoseAt, type CameraPose } from "../utils/camera";

// Câmera única do diorama (parte React): aplica a pose calculada por utils/camera.ts.
// A pose pura (cameraPoseAt/sphericalToPosition) vive em utils/camera.ts para poder ser usada
// fora do bundler (scripts de depuração) sem arrastar imports de CSS.

export { cameraPoseAt, sphericalToPosition } from "../utils/camera";
export type { CameraPose } from "../utils/camera";

const scratch = new PerspectiveCamera();
const v = new Vector3();

/** Projeta um ponto do mundo para pixels da tela, dada uma pose e o tamanho do viewport. */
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

/** Aplica uma pose à câmera do canvas antes de o frame ser desenhado. */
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
