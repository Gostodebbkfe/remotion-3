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
import { ExposicaoScene } from "./scenes/Scene02";
import { ProtestoScene } from "./scenes/Scene03";
import { BasesScene } from "./scenes/Scene04";
import { PecasScene } from "./scenes/Scene05";
import { MontagemScene } from "./scenes/Scene06";
import { TopoScene } from "./scenes/Scene07";
import { FechoScene } from "./scenes/Scene08";
import { CAMERA } from "./theme";

// Orquestra o vídeo a partir do array tipado de cenas (src/data/scenes.ts):
// um único canvas 3D — o World.tsx monta Paris, o Sena, o Trocadéro, o Champ de Mars e a torre de uma vez,
// e cada componente lê as trilhas GLOBAIS (track/isVisible); a troca de cena é só um movimento de câmera.
// Por cima, cada cena tem uma camada 2D (rótulos projetados, fichas, painéis), badges, legendas e áudio.

/** Camadas 2D por cena: rótulos projetados, painéis, fichas de época, linhas de cota e contadores. */
const MODULES: Record<string, SceneModule> = {
  "scene-01-gancho": GanchoScene,
  "scene-02-exposicao": ExposicaoScene,
  "scene-03-protesto": ProtestoScene,
  "scene-04-bases": BasesScene,
  "scene-05-pecas": PecasScene,
  "scene-06-montagem": MontagemScene,
  "scene-07-topo": TopoScene,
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
