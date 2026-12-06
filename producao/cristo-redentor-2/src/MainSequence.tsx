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
import { GanchoScene } from "./scenes/Scene01";
import { OficinaScene } from "./scenes/Scene02";
import { CabecaScene } from "./scenes/Scene03";
import { NegativoScene } from "./scenes/Scene04";
import { BalancoScene } from "./scenes/Scene05";
import { AndaimesScene } from "./scenes/Scene06";
import { InauguracaoScene } from "./scenes/Scene07";
import { HojeScene } from "./scenes/Scene08";
import type { SceneModule } from "./scenes/types";
import { CAMERA } from "./theme";

// Orquestra o vídeo a partir do array tipado de cenas (src/data/scenes.ts):
// um único canvas 3D — o World.tsx monta morro, cidade, oficina, estátua, andaimes e noite de uma vez,
// e cada componente lê as trilhas GLOBAIS (track/isVisible); a troca de cena é só um movimento de câmera.
// Por cima, cada cena tem uma camada 2D (rótulos projetados, fichas, mapas), badges, legendas e áudio.

const MODULES: Record<string, SceneModule> = {
  "scene-01-gancho": GanchoScene,
  "scene-02-quadriculas": OficinaScene,
  "scene-03-cabeca-50-pecas": CabecaScene,
  "scene-04-negativo": NegativoScene,
  "scene-05-balanço": BalancoScene,
  "scene-06-andaimes": AndaimesScene,
  "scene-07-inauguracao": InauguracaoScene,
  "scene-08-hoje": HojeScene,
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
    <AbsoluteFill style={{ backgroundColor: "#0e2036" }}>
      <Background />
      <ThreeCanvas width={width} height={height} gl={{ antialias: true }} shadows="percentage" flat camera={{ fov: CAMERA.fov, near: CAMERA.near, far: CAMERA.far, position: [8, 6, 30] }}>
        <CameraController />
        <Lighting />
        <World />
      </ThreeCanvas>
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
