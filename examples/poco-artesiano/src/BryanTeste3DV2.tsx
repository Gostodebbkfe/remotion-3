import { ThreeCanvas } from "@remotion/three";
import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import React from "react";
import { AbsoluteFill } from "remotion";
import { computeView, TEST_FRAMES } from "./ep01-3d-v2/anim";
import { BryanV2 } from "./ep01-3d-v2/bryan-v2";
import { RoomV2, WindowV2, CurtainV2 } from "./ep01-3d-v2/bedroom-v2";
import { LightsV2 } from "./ep01-3d-v2/lights-v2";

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

// Grão fino (SVG turbulence) — acabamento sem EffectComposer
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>\")";

// ————— BryanTeste3DV2 —————
// 1080x1920 @30fps (450 quadros, 15 s), silencioso — refazer do teste do EP01
// com foco em qualidade visual: MSAA + supersampling (dpr 1.25), vinheta,
// grão fino e leve grade de cor em CSS, texturas procedurais e personagem
// com anatomia integrada. (EffectComposer não compõe no loop do Remotion —
// testado — então o acabamento final é feito em camadas sobre o canvas.)

export const BryanTeste3DV2: React.FC = () => {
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
        camera={{ fov: 42, near: 0.05, far: 40, position: [-0.6, 1.16, 1.42] }}
        style={{
          background: "#0b0e13",
          filter: "brightness(1.03) contrast(1.04) saturate(1.06)",
        }}
      >
        <color attach="background" args={["#0b0e13"]} />
        <fogExp2 attach="fog" args={["#0b0e13", 0.03]} />
        <LightsV2 />
        <RoomV2 />
        <WindowV2 />
        <CurtainV2 lenVar={v.curtainLen} />
        <BryanV2 view={v} gripL={v.gripL} gripR={v.gripR} hairJiggle={v.hairJiggle} />
        <CameraRig pos={v.camPos} target={v.camTarget} />
      </ThreeCanvas>
      {/* vinheta */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 125% 92% at 50% 44%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.40) 100%)",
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
