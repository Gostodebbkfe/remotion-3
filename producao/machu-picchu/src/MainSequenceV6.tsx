import { AbsoluteFill, Sequence } from "remotion";
import { Soundtrack } from "./audio/Soundtrack";
import { AnimatedCaptions } from "./components/AnimatedCaptions";
import { BadgeLayer } from "./components/TechnicalBadge";
import { scenes6 } from "./data/scenesV6";
import { DURATION } from "./utils/timing";
import { Background6, FadeOut6, FADE6, Grade6, HudTail6, SceneSet6, SceneWeather6 } from "./scenes6/common6";
import type { SceneModule6 } from "./scenes6/types6";
import { Gancho6 } from "./scenes6/Scene01";
import { Pachacuti6 } from "./scenes6/Scene02";
import { Subsolo6 } from "./scenes6/Scene03";
import { Terracos6 } from "./scenes6/Scene04";
import { Pedras6 } from "./scenes6/Scene05";
import { Agua6 } from "./scenes6/Scene06";
import { Abandono6 } from "./scenes6/Scene07";
import { Hoje6 } from "./scenes6/Scene08";

// v6 — SETS FECHADOS: cada cena monta seu próprio mini-mundo (canvas + câmera + luz próprios)
// dentro do seu <Sequence>, com crossfade de FADE6 quadros nas bordas. Não existe mais mundo
// contínuo nem flyover entre cenas: nada pode "flutuar sobre o terreno errado" ou teleportar.
// Por cima ficam as camadas 2D de sempre (overlays, badges, legendas) e o áudio global.

const MODULES6: SceneModule6[] = [Gancho6, Pachacuti6, Subsolo6, Terracos6, Pedras6, Agua6, Abandono6, Hoje6];

export const MainSequenceV6: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#9fc3e3" }}>
      <Background6 />
      {scenes6.map((sc, i) => {
        const mod = MODULES6[i];
        const Overlay = mod.Overlay;
        const Set = mod.Set;
        const from = Math.max(0, sc.startFrame - FADE6);
        // o set fica montado FADE6 quadros ALEM do corte (coberto pelo seguinte) e a cena seguinte
        // começa FADE6 antes: as duas janelas se sobrepõem = crossfade de verdade
        const tail = i < scenes6.length - 1 ? FADE6 : 0;
        const dur = Math.min(DURATION - from, sc.durationInFrames + FADE6 + tail);
        return (
          <Sequence key={sc.id} name={sc.id} from={from} durationInFrames={dur}>
            <Sequence name={`${sc.id} · set`} from={i === 0 ? 0 : FADE6} durationInFrames={sc.durationInFrames + tail} layout="none">
              <SceneSet6 i={i}>
                <Set />
              </SceneSet6>
            </Sequence>
            <Sequence name={`${sc.id} · clima`} from={i === 0 ? 0 : FADE6} durationInFrames={sc.durationInFrames} layout="none">
              <SceneWeather6 scene={sc} />
            </Sequence>
            <Sequence name={`${sc.id} · 2D`} from={i === 0 ? 0 : FADE6} durationInFrames={sc.durationInFrames + tail} layout="none">
              <HudTail6 tail={tail} dur={sc.durationInFrames}>
                {Overlay ? <Overlay scene={sc} /> : null}
                <BadgeLayer badges={sc.badges} />
              </HudTail6>
            </Sequence>
          </Sequence>
        );
      })}
      <Grade6 />
      <AnimatedCaptions />
      <FadeOut6 />
      <Soundtrack />
    </AbsoluteFill>
  );
};
