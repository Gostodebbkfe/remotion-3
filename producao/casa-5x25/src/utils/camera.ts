// camera.ts — shim puro: tipos de pose + delegação para cameraC (Burj).
import { orbit, type Vec3 } from "./animation";
import { cameraPoseAtC } from "./cameraC";

export type CameraPose = { position: Vec3; target: Vec3; fov: number };

export const sphericalToPosition = (target: Vec3, distance: number, azimuth: number, elevation: number, zoom = 1) =>
  ({ ...orbit(target, distance, azimuth, elevation), zoom });

export const cameraPoseAt = (frame: number): CameraPose => cameraPoseAtC(frame);
