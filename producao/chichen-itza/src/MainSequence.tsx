import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Soundtrack } from "./audio/Soundtrack";
import { AnimatedCaptions } from "./components/AnimatedCaptions";
import { Atmosphere } from "./components/Atmosphere";
import { Background } from "./components/Background";
import { CameraController } from "./components/CameraController";
import { Lighting } from "./components/Lighting";
import { BadgeLayer } from "./components/TechnicalBadge";
import { World } from "./components/World";
import { scenes, track } from "./data/scenes";
import type { SceneModule } from "./scenes/types";
import { GanchoScene } from "./scenes/Scene01";
import { AguaScene } from "./scenes/Scene02";
import { PedraScene } from "./scenes/Scene03";
import { CalendarioScene } from "./scenes/Scene04";
import { EquinocioScene } from "./scenes/Scene05";
import { EncaixadaScene } from "./scenes/Scene06";
import { SelvaScene } from "./scenes/Scene07";
import { FechoScene } from "./scenes/Scene08";
import { CAMERA } from "./theme";

// Orquestra o vídeo a partir do array tipado de cenas (src/data/scenes.ts): um único canvas 3D — o World.tsx monta
// a planície, o cenote, o sacbe, El Castillo, a mata e a cidade de uma vez; cada componente lê as trilhas GLOBAIS
// (track/isVisible) e a troca de cena é só um movimento de câmera. Por cima, cada cena tem sua camada 2D.

const MODULES: Record<string, SceneModule> = {
  "scene-01-gancho": GanchoScene,
  "scene-02-agua": AguaScene,
  "scene-03-pedra": PedraScene,
  "scene-04-calendario": CalendarioScene,
  "scene-05-equinocio": EquinocioScene,
  "scene-06-encaixada": EncaixadaScene,
  "scene-07-selva": SelvaScene,
  "scene-08-fecho": FechoScene,
};

const FadeOut: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = track("fade", frame);
  if (fade <= 0.001) return null;
  return <AbsoluteFill style={{ background: "#050b14", opacity: fade }} />;
};

export const MainSequence: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#9cc0e2" }}>
      <Background />
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }} shadows="percentage" flat camera={{ fov: CAMERA.fov, near: CAMERA.near, far: CAMERA.far, position: [8, 6, 30] }}>
        <CameraController />
        <Lighting />
        <World />
      </ThreeCanvas>
      <Atmosphere />
      {scenes.map((sc) => {
        const Overlay = MODULES[sc.id]?.Overlay;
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
