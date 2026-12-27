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
import { AlignScene } from "./scenes/AlignScene";
import { CasingScene } from "./scenes/CasingScene";
import { EmptyScene } from "./scenes/EmptyScene";
import { InteriorScene } from "./scenes/InteriorScene";
import { NileScene } from "./scenes/NileScene";
import { RampScene } from "./scenes/RampScene";
import { ScaleScene } from "./scenes/ScaleScene";
import { SledScene } from "./scenes/SledScene";
import type { SceneModule } from "./scenes/types";
import { WeightScene } from "./scenes/WeightScene";
import { WorkersScene } from "./scenes/WorkersScene";
import { CAMERA } from "./theme";

// Orquestra o vídeo a partir do array tipado de cenas (src/data/scenes.ts):
// um único canvas 3D com o diorama persistente + extras de cada cena,
// e por cima as camadas 2D (rótulos ancorados), badges e legendas.

const MODULES: Record<string, SceneModule> = {
  "scene-01-gancho": { Overlay: EmptyScene },
  "scene-02-escala": { Overlay: ScaleScene },
  "scene-03-peso": { Overlay: WeightScene },
  "scene-04-nilo": { Overlay: NileScene },
  "scene-05-treno": { Overlay: SledScene },
  "scene-06-rampa-reta": { Overlay: RampScene },
  "scene-07-hipoteses": { Overlay: EmptyScene },
  "scene-08-alinhamento": { Overlay: AlignScene },
  "scene-09-interior": { Overlay: InteriorScene },
  "scene-10-revestimento": { Overlay: CasingScene },
  "scene-11-trabalhadores": { Overlay: WorkersScene },
  "scene-12-final": { Overlay: EmptyScene },
};

const FadeOut: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = track("fade", frame);
  if (fade <= 0.001) return null;
  return <AbsoluteFill style={{ background: "#1a0f06", opacity: fade }} />;
};

export const MainSequence: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#f6e3bb" }}>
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
        <Lighting shadowExtent={14} />
        <World />
      </ThreeCanvas>
      {scenes.map((sc) => {
        const Overlay = MODULES[sc.id].Overlay;
        return (
          <Sequence key={sc.id} name={sc.id} from={sc.startFrame} durationInFrames={sc.durationInFrames}>
            {Overlay ? <Overlay scene={sc} /> : null}
            <BadgeLayer badges={sc.badges} />
          </Sequence>
        );
      })}
      <AnimatedCaptions />
      <FadeOut />
      <EndCard />
      <Soundtrack />
    </AbsoluteFill>
  );
};
