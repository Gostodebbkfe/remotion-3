import { useCurrentFrame } from "remotion";
import { cameraPoseAt } from "../components/CameraController";

/** Pose da câmera no frame atual — usada para ancorar rótulos 2D em pontos 3D. */
export const usePose = () => cameraPoseAt(useCurrentFrame());
