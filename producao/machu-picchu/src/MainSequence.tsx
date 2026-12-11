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
import { PachacutiScene } from "./scenes/Scene02";
import { SubsoloScene } from "./scenes/Scene03";
import { TerracosScene } from "./scenes/Scene04";
import { PedrasScene } from "./scenes/Scene05";
import { AguaScene } from "./scenes/Scene06";
import { AbandonoScene } from "./scenes/Scene07";
import { HojeScene } from "./scenes/Scene08";

// Orquestra o vídeo a partir do array tipado de cenas (src/data/scenes.ts): um único canvas 3D — o World.tsx monta
// a planície de Agra, o Yamuna, o terraço, o pedestal, o túmulo, o jardim e a cidade de uma vez; cada componente lê as trilhas GLOBAIS
// (track) e a troca de cena é só um movimento de câmera. Por cima, cada cena tem sua camada 2D.

const MODULES: Record<string, SceneModule> = {
  "01-gancho": GanchoScene,
  "02-pachacuti": PachacutiScene,
  "03-subsolo": SubsoloScene,
  "04-terracos": TerracosScene,
  "05-pedras": PedrasScene,
  "06-agua": AguaScene,
  "07-abandono": AbandonoScene,
  "08-hoje": HojeScene,
};

// v5: grade de cor cinematográfica por cima do 3D (abaixo de badges/legendas, que permanecem nítidos)
const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 130% 95% at 50% 44%, rgba(0,0,0,0) 52%, rgba(24,16,8,0.34) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,186,105,0.12) 0%, rgba(0,0,0,0) 34%, rgba(26,44,84,0.12) 100%)", mixBlendMode: "soft-light" }} />
  </AbsoluteFill>
);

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
      <Grade />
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
