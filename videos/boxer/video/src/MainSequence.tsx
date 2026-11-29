import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Soundtrack } from "./audio/Soundtrack";
import { AnimatedCaptions } from "./components/AnimatedCaptions";
import { Background } from "./components/Background";
import { CameraController } from "./components/CameraController";
import { Lighting } from "./components/Lighting";
import { SceneLabels } from "./components/SceneLabels";
import { BadgeLayer } from "./components/TechnicalBadge";
import { scenes, track } from "./data/scenes";
import { CAMERA } from "./theme";
import { World } from "./world/World";

// Orquestra o vídeo do motor boxer: um canvas 3D com o motor persistente, uma camada 2D por cena
// (rótulos, badges), legendas palavra a palavra e áudio.

const FadeOut: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = track("fade", frame);
  if (fade <= 0.001) return null;
  return <AbsoluteFill style={{ background: "#04060a", opacity: fade }} />;
};

/** "Flash" curto de corte entre cenas. */
const CutFlash: React.FC<{ cuts: number[] }> = ({ cuts }) => {
  const frame = useCurrentFrame();
  if (!cuts.length) return null;
  const d = Math.min(...cuts.map((c) => Math.abs(frame - c)));
  if (d > 3 || frame === 0) return null;
  return <AbsoluteFill style={{ background: "#e8f2ff", opacity: 0.16 * (1 - d / 3) }} />;
};

export const MainSequence: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#05070b" }}>
      <Background />
      <ThreeCanvas
        width={width}
        height={height}
        gl={{ antialias: true, alpha: true }}
        style={{ position: "absolute", inset: 0 }}
        camera={{ fov: CAMERA.fov, near: CAMERA.near, far: CAMERA.far, position: [10, 3, 20] }}
      >
        <CameraController />
        <Lighting />
        <World />
      </ThreeCanvas>

      {scenes.map((sc) => (
        <Sequence key={sc.id} name={sc.id} from={sc.startFrame} durationInFrames={sc.durationInFrames} layout="none">
          <BadgeLayer badges={sc.badges} sceneDuration={sc.durationInFrames} />
          <SceneLabels labels={sc.labels} startFrame={sc.startFrame} />
        </Sequence>
      ))}

      <AnimatedCaptions />
      <CutFlash cuts={scenes.slice(1).map((sc) => sc.startFrame)} />
      <FadeOut />
      <Soundtrack />
    </AbsoluteFill>
  );
};
