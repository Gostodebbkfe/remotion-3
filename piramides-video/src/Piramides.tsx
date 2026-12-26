import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Badge } from "./overlay/Badge";
import { Caption } from "./overlay/Caption";
import { CameraRig } from "./three/CameraRig";
import { Lights } from "./three/Lights";
import { CUT_FRAMES, SCENES, sceneAt } from "./scenes";
import { skyGradient } from "./theme";
import { HEIGHT, WIDTH } from "./timeline";
import { FONT } from "./fonts";

// Vídeo "Como as pirâmides foram construídas": um único canvas 3D por cena,
// com legendas e selos 2D por cima e um escurecimento curto em cada corte.
export const Piramides: React.FC = () => {
  const frame = useCurrentFrame();
  const { scene, local } = sceneAt(frame);
  const Stage = scene.Stage;

  const nearestCut = Math.min(...CUT_FRAMES.map((c) => Math.abs(frame - c)));
  const dark = Math.max(0, 1 - nearestCut / 5) * 0.85;

  return (
    <AbsoluteFill style={{ background: skyGradient(scene.sky), fontFamily: FONT }}>
      <AbsoluteFill>
        <ThreeCanvas
          width={WIDTH}
          height={HEIGHT}
          shadows
          gl={{ antialias: true, alpha: true }}
          camera={{ fov: 30, near: 0.1, far: 300, position: [8, 3, 9] }}
        >
          <Lights />
          <CameraRig keys={scene.camera} t={local} />
          <Stage t={local} />
        </ThreeCanvas>
      </AbsoluteFill>

      {scene.captions.map((c, i) => (
        <Caption key={`${scene.id}-c${i}`} def={c} />
      ))}
      {scene.badges.map((b, i) => (
        <Badge key={`${scene.id}-b${i}`} def={b} />
      ))}
      {scene.note && (
        <div
          style={{
            position: "absolute",
            left: 90,
            right: 90,
            top: 1612,
            textAlign: "center",
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 34,
            color: "rgba(255,255,255,0.92)",
            WebkitTextStroke: "8px rgba(27,18,12,0.85)",
            paintOrder: "stroke fill",
          }}
        >
          {scene.note}
        </div>
      )}

      <AbsoluteFill style={{ background: "#000", opacity: dark }} />
      <SceneCountGuard />
    </AbsoluteFill>
  );
};

/** Sanidade: as cenas precisam cobrir o vídeo sem lacunas (verificado ao renderizar). */
const SceneCountGuard = () => {
  const last = SCENES[SCENES.length - 1];
  if (last.to !== 60) throw new Error("A linha do tempo precisa terminar em 60 s.");
  return null;
};
