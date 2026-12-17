import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import React from "react";
import { AbsoluteFill } from "remotion";
import { computeView, TEST_FRAMES } from "./ep01-3d-v4/anim";
import { BryanV4 } from "./ep01-3d-v4/bryan-v4";
import { RoomV4, WindowV4, CurtainV4 } from "./ep01-3d-v4/bedroom-v4";
import { LightsV4 } from "./ep01-3d-v4/lights-v4";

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

// Grão fino (SVG turbulence) — acabamento
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>\")";

// ————— BryanTeste3DV4 —————
// Prova visual de 15 s na direção LOW POLY 3D animation.
// 1080×1920 @30fps (450 quadros), silencioso. Sequência aprovada preservada.
// Acabamento: MSAA + dpr 1,25 + vinheta/grão/grade em CSS (depth via névoa).

export const BryanTeste3DV4: React.FC = () => {
  const frame = useCurrentFrame();
  const v = computeView(frame);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0e13" }}>
      <ThreeCanvas
        shadows
        width={1080}
        height={1920}
        dpr={1.25}
        gl={{ antialias: true }}
        camera={{ fov: 50, near: 0.05, far: 40, position: [-0.6, 1.16, 1.42] }}
        style={{
          background: "#0b0e13",
          filter: "brightness(1.04) contrast(1.05) saturate(1.07)",
        }}
      >
        <color attach="background" args={["#0e141f"]} />
        <fogExp2 attach="fog" args={["#131b2a", 0.035]} />
        <LightsV4 />
        <RoomV4 />
        <WindowV4 />
        <CurtainV4 lenVar={v.curtainLen} />
        <BryanV4 view={v} gripL={v.gripL} gripR={v.gripR} hairJiggle={v.hairJiggle} />
        <CameraRig pos={v.camPos} target={v.camTarget} />
      </ThreeCanvas>
      {/* vinheta */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 125% 92% at 50% 44%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.42) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* grão fino */}
      <AbsoluteFill
        style={{
          backgroundImage: GRAIN,
          opacity: 0.05,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

export const TEST_DURATION = TEST_FRAMES;
