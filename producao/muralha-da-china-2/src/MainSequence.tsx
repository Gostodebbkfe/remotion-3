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
import { PerguntaScene } from "./scenes/Scene01";
import { EstepeScene } from "./scenes/Scene02";
import { FronteiraScene } from "./scenes/Scene03";
import { QinScene } from "./scenes/Scene04";
import { HangtuScene } from "./scenes/Scene05";
import { MingScene } from "./scenes/Scene06";
import { SerraScene } from "./scenes/Scene07";
import { FechoScene } from "./scenes/Scene08";
import { CAMERA } from "./theme";

// Orquestra o vídeo a partir do array tipado de cenas (src/data/scenes.ts):
// um único canvas 3D — o World.tsx monta cordilheira, muralha, torres, mar, portão e estepe de uma vez,
// e cada componente lê as trilhas GLOBAIS (track/isVisible); a troca de cena é só um movimento de câmera.
// Por cima, cada cena tem uma camada 2D (rótulos projetados, fichas, painéis), badges, legendas e áudio.

/** Camadas 2D por cena: rótulos projetados, painéis, fichas de época, linhas de cota e contadores. */
const MODULES: Record<string, SceneModule> = {
  "scene-01-pergunta": PerguntaScene,
  "scene-02-estepe": EstepeScene,
  "scene-03-fronteira": FronteiraScene,
  "scene-04-qin": QinScene,
  "scene-05-hangtu": HangtuScene,
  "scene-06-ming": MingScene,
  "scene-07-serra": SerraScene,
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
