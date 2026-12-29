import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Soundtrack } from "./audio/Soundtrack";
import { AnimatedCaptions } from "./components/AnimatedCaptions";
import { Background } from "./components/Background";
import { CameraController } from "./components/CameraController";
import { EndCard } from "./components/EndCard";
import { Lighting } from "./components/Lighting";
import { BadgeLayer } from "./components/TechnicalBadge";
import { World } from "./components/World";
import { scenes, track } from "./data/scenes";
import { CAMERA } from "./theme";

// Orquestra o vídeo a partir do array tipado de cenas (src/data/scenes.ts): um único canvas
// 3D com o diorama persistente e, por cima, as camadas 2D (badges e legendas).

const FadeOut: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = track("fade", frame);
  if (fade <= 0.001) return null;
  return <AbsoluteFill style={{ background: "#040c16", opacity: fade }} />;
};

export const MainSequence: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a1422" }}>
      <Background />
      <ThreeCanvas
        width={width}
        height={height}
        gl={{ antialias: true }}
        shadows="percentage"
        flat
        camera={{ fov: CAMERA.fov, near: CAMERA.near, far: CAMERA.far, position: [10, 8, 22] }}
      >
        <CameraController />
        <Lighting shadowExtent={18} />
        <World />
      </ThreeCanvas>
      {scenes.map((sc) => (
        <Sequence key={sc.id} name={sc.id} from={sc.startFrame} durationInFrames={sc.durationInFrames}>
          <BadgeLayer badges={sc.badges} />
        </Sequence>
      ))}
      <AnimatedCaptions />
      <FadeOut />
      <EndCard />
      <Soundtrack />
    </AbsoluteFill>
  );
};
