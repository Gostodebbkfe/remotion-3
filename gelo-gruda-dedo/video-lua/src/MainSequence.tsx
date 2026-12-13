import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Soundtrack } from "./audio/Soundtrack";
import { AnimatedCaptions } from "./components/AnimatedCaptions";
import { Background } from "./components/Background";
import { CameraController } from "./components/CameraController";
import { Lighting } from "./components/Lighting";
import { BadgeLayer } from "./components/TechnicalBadge";
import { World } from "./components/World";
import { scenes, track } from "./data/scenes";
import { SCENE_MODULES } from "./scenes/AllScenes";
import { CAMERA } from "./theme";

const FadeOut: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = track("fade", frame);
  if (fade <= 0.001) return null;
  return <AbsoluteFill style={{ background: "#030712", opacity: fade }} />;
};

export const MainSequence: React.FC = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  // Em s11, quando o split-screen opaco cobre 100% da tela, pula o <World /> oculto atrás para economizar GPU/CPU.
  const splitFull = track("split.open", frame, 0) >= 0.999;
  return (
    <AbsoluteFill style={{ backgroundColor: "#081226" }}>
      <Background />
      {!splitFull ? (
        <ThreeCanvas
          width={width}
          height={height}
          gl={{ antialias: true, alpha: true }}
          shadows="percentage"
          flat
          camera={{ fov: CAMERA.fov, near: CAMERA.near, far: CAMERA.far, position: [5, 2, 18] }}
        >
          <CameraController />
          <Lighting />
          <World />
          {scenes.map((sc) => {
            const Stage = SCENE_MODULES[sc.voKey]?.Stage;
            return Stage ? (
              <Sequence key={sc.id} name={`3D · ${sc.id}`} from={sc.startFrame} durationInFrames={sc.durationInFrames} layout="none">
                <Stage scene={sc} />
              </Sequence>
            ) : null;
          })}
        </ThreeCanvas>
      ) : null}

      {scenes.map((sc) => {
        const Overlay = SCENE_MODULES[sc.voKey]?.Overlay;
        return (
          <Sequence key={sc.id} name={sc.id} from={sc.startFrame} durationInFrames={sc.durationInFrames}>
            {Overlay ? <Overlay scene={sc} /> : null}
            <BadgeLayer badges={sc.badges} />
          </Sequence>
        );
      })}

      <AnimatedCaptions />
      <FadeOut />
      <Soundtrack />
    </AbsoluteFill>
  );
};
