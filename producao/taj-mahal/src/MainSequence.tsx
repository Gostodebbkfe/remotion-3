import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Soundtrack } from "./audio/Soundtrack";
import { AnimatedCaptions } from "./components/AnimatedCaptions";
import { Atmosphere } from "./components/Atmosphere";
import { Background } from "./components/Background";
import { CameraController } from "./components/CameraController";
import { Lighting } from "./components/Lighting";
import { SsaaCanvas } from "./components/SsaaCanvas";
import { BadgeLayer } from "./components/TechnicalBadge";
import { World } from "./components/World";
import { scenes, track } from "./data/scenes";
import type { SceneModule } from "./scenes/types";
import { GanchoScene } from "./scenes/Scene01";
import { LocalScene } from "./scenes/Scene02";
import { FundacaoScene } from "./scenes/Scene03";
import { MarmoreScene } from "./scenes/Scene04";
import { DetalheScene } from "./scenes/Scene05";
import { JardimScene } from "./scenes/Scene06";
import { PeScene } from "./scenes/Scene07";
import { HojeScene } from "./scenes/Scene08";

// Orquestra o vídeo a partir do array tipado de cenas (src/data/scenes.ts): um único canvas 3D — o World.tsx monta
// a planície de Agra, o Yamuna, o terraço, o pedestal, o túmulo, o jardim e a cidade de uma vez; cada componente lê as trilhas GLOBAIS
// (track) e a troca de cena é só um movimento de câmera. Por cima, cada cena tem sua camada 2D.

const MODULES: Record<string, SceneModule> = {
  "scene-01-gancho": GanchoScene,
  "scene-02-local": LocalScene,
  "scene-03-fundacao": FundacaoScene,
  "scene-04-marmore": MarmoreScene,
  "scene-05-detalhe": DetalheScene,
  "scene-06-jardim": JardimScene,
  "scene-07-pe": PeScene,
  "scene-08-hoje": HojeScene,
};

const FadeOut: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = track("fade", frame);
  if (fade <= 0.001) return null;
  return <AbsoluteFill style={{ background: "#0a0604", opacity: fade }} />;
};

export const MainSequence: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#9fc3e3" }}>
      <Background />
      <SsaaCanvas>
        <CameraController />
        <Lighting shadowExtent={220} />
        <World />
      </SsaaCanvas>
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
