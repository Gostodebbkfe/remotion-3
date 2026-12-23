import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { PerspectiveCamera, Vector3 } from "three";
import { useCurrentFrame } from "remotion";
import { scenes } from "../data/scenes";
import { CAMERA } from "../theme";
import type { Vec3 } from "../utils/animation";
import { createCameraTrack, sphericalToPosition as sphericalPoseToPosition, toSpherical, type SphericalKey } from "../utils/camera-motion";
import { HEIGHT, WIDTH } from "../utils/timing";

// Câmera única do diorama. As poses-chave de todas as cenas formam UMA trilha global
// avaliada por spline monotônica em coordenadas orbitais (ver utils/camera-motion.ts):
// a câmera atravessa as fronteiras de cena sem parar nem saltar, passa exatamente
// pelos enquadramentos autorados e mantém uma deriva lenta e limitada o tempo todo.
// O campo `easing` das chaves em data/scenes.ts não vale mais para a câmera
// (a spline substitui os easings por segmento); ele segue válido para as trilhas
// de objetos em utils/animation.ts.

export type CameraPose = { position: Vec3; target: Vec3; fov: number };

const sphericalKeys: SphericalKey[] = scenes.flatMap((sc) =>
  sc.cameraKeys.map((k) => ({ ...toSpherical(k.position, k.target, k.zoom ?? 1), frame: sc.startFrame + k.at })),
);

/** Trilha global de câmera (chaves deduplicadas; usada também na verificação numérica). */
export const cameraTrack = createCameraTrack(sphericalKeys);

/** Chaves globais deduplicadas da trilha (frame + pose autorada). */
export const CAMERA_KEYS = cameraTrack.keys;

const fovFor = (zoom: number) => (2 * Math.atan(Math.tan(((CAMERA.fov / 2) * Math.PI) / 180) / zoom) * 180) / Math.PI;

/** Pose da câmera no frame global (função pura — também usada para ancorar rótulos 2D). */
export const cameraPoseAt = (frame: number): CameraPose => {
  const spherical = cameraTrack.at(frame);
  return { position: sphericalPoseToPosition(spherical), target: spherical.target, fov: fovFor(spherical.zoom) };
};

/** Converte órbita (alvo/distância/ângulos) em posição — assinatura usada pela tela dividida. */
export const sphericalToPosition = (target: Vec3, distance: number, azimuth: number, elevation: number): Vec3 =>
  sphericalPoseToPosition({ target, distance, azimuth, elevation, zoom: 1 });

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
