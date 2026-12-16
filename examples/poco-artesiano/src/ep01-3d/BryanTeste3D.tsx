import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame } from "remotion";
import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import React from "react";
import { computeView, TEST_FRAMES } from "./anim";
import { Bryan } from "./bryan";
import { Bedroom, Curtain } from "./bedroom";
import { Lighting } from "./lights";

// Câmera dirigida por keyframes (aplicada antes de cada render do fiber)
const CameraRig: React.FC<{ pos: [number, number, number]; target: [number, number, number] }> = ({
  pos,
  target,
}) => {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(target[0], target[1], target[2]);
  });
  return null;
};

export const BryanTeste3D: React.FC = () => {
  const frame = useCurrentFrame();
  const v = computeView(frame);
  return (
    <ThreeCanvas
      shadows
      width={1080}
      height={1920}
      gl={{ antialias: true }}
      camera={{ fov: 42, near: 0.05, far: 40, position: [-0.6, 1.16, 1.42] }}
      style={{ background: "#0b0e13" }}
    >
      <color attach="background" args={["#0b0e13"]} />
      <fogExp2 attach="fog" args={["#0b0e13", 0.03]} />
      <Lighting />
      <Bedroom />
      <Curtain lenVar={v.curtainLen} />
      <Bryan view={v} gripL={v.gripL} gripR={v.gripR} />
      <CameraRig pos={v.camPos} target={v.camTarget} />
    </ThreeCanvas>
  );
};

export const TEST_DURATION = TEST_FRAMES;
