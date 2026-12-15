// MainSequenceV8.tsx — PROJETO v8 "A jornada de uma pedra": sets fechados por cena +
// crossfade de FADE8 quadros, camadas 2D globais (badges em fade, legendas palavra-a-palavra,
// grade) e trilha. Cortes vêm de scenes8 (derivados da VO real).
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Soundtrack7 } from "./audio/Soundtrack7";
import { AnimatedCaptions8 } from "./components/AnimatedCaptions8";
import { BadgeLayer } from "./components/TechnicalBadge";
import { scenes8, FADE8 } from "./data/scenesV8";
import { FadeOut8, SceneSet8, Weather8 } from "./scenes8/common8";
import { Grade7, HudTail7 } from "./scenes7/common7";
import { Cidade8, Crista8, Hoje8, Parede8, Pedreira8, Silencio8, Subsolo8, Viagem8 } from "./scenes8/Sets8";
import { DURATION } from "./utils/timing";

const SETS8 = [Crista8, Pedreira8, Viagem8, Subsolo8, Parede8, Cidade8, Silencio8, Hoje8];

export const MainSequenceV8: React.FC<{ clean?: boolean }> = ({ clean = false }) => {
  const rootFrame = useCurrentFrame(); // frame GLOBAL real: o crossfade não depende de semântica de Sequence
  const opOf = (i: number) => (i === 0 ? 1 : Math.max(0, Math.min(1, (rootFrame - scenes8[i].startFrame) / FADE8)));
  // névoa/clima também entra e sai em dissolve (sem pop no unmount do Sequence)
  const wopOf = (i: number) =>
    (i === 0 ? 1 : opOf(i)) * (i === scenes8.length - 1 ? 1 : 1 - opOf(i + 1));
  // dissolve simétrico: cena i some exatamente na medida em que i+1 aparece (op 0 no unmount)
  const fadeOf = (i: number) =>
    Math.min(opOf(i), i === scenes8.length - 1 ? 1 : 1 - opOf(i + 1));
  return (
  <AbsoluteFill style={{ backgroundColor: "#9fc3e3" }}>
    {scenes8.map((sc, i) => {
      const Set = SETS8[i];
      const from = Math.max(0, sc.startFrame - FADE8);
      const tail = i < scenes8.length - 1 ? FADE8 : 0;
      const dur = Math.min(DURATION - from, sc.durationInFrames + FADE8 + tail);
      return (
        <Sequence key={sc.id} name={sc.id} from={from} durationInFrames={dur}>
          <Sequence name={`${sc.id} · set`} from={i === 0 ? 0 : FADE8} durationInFrames={sc.durationInFrames + tail} layout="none">
            <SceneSet8 i={i} op={fadeOf(i)} g={rootFrame}>
              <Set />
            </SceneSet8>
          </Sequence>
          <Sequence name={`${sc.id} · clima`} from={i === 0 ? 0 : FADE8} durationInFrames={sc.durationInFrames} layout="none">
            <div style={{ position: "absolute", inset: 0, opacity: wopOf(i), pointerEvents: "none" }}>
              <Weather8 scene={sc} />
            </div>
          </Sequence>
          <Sequence name={`${sc.id} · 2D`} from={i === 0 ? 0 : FADE8} durationInFrames={sc.durationInFrames + tail} layout="none">
            <HudTail7 tail={tail} dur={sc.durationInFrames}>
              {!clean && <BadgeLayer badges={sc.badges} />}
            </HudTail7>
          </Sequence>
        </Sequence>
      );
    })}
    <Grade7 />
    {!clean && <AnimatedCaptions8 />}
    <FadeOut8 />
    <Soundtrack7 />
  </AbsoluteFill>
  );
};
