// MainSequenceB.tsx — Burj Khalifa: sets por cena + crossfade FADEB, badges, legendas
// palavra-a-palavra, grade e trilha. Cortes derivados da VO real.
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { SoundtrackB } from "./audio/SoundtrackB";
import { AnimatedCaptionsB } from "./components/AnimatedCaptionsB";
import { BadgeLayer } from "./components/TechnicalBadge";
import { scenesB, FADEB } from "./data/scenesB";
import { FadeOutB, GradeB, HudTailB, SceneSetB, WeatherB } from "./scenesB/commonB";
import { AgulhaB, BombaB, EstreiaB, FlorB, FundacoesB, HojeB, PeleB, RecordesB } from "./scenesB/SetsB";
import { DURATION } from "./utils/timing";

const SETSB = [AgulhaB, FundacoesB, BombaB, FlorB, PeleB, RecordesB, EstreiaB, HojeB];

export const MainSequenceB: React.FC<{ clean?: boolean }> = ({ clean = false }) => {
  const rootFrame = useCurrentFrame();
  const opOf = (i: number) => (i === 0 ? 1 : Math.max(0, Math.min(1, (rootFrame - scenesB[i].startFrame) / FADEB)));
  const wopOf = (i: number) => (i === 0 ? 1 : opOf(i)) * (i === scenesB.length - 1 ? 1 : 1 - opOf(i + 1));
  const fadeOf = (i: number) => Math.min(opOf(i), i === scenesB.length - 1 ? 1 : 1 - opOf(i + 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#cfe3ef" }}>
      {scenesB.map((sc, i) => {
        const Set = SETSB[i];
        const from = Math.max(0, sc.startFrame - FADEB);
        const tail = i < scenesB.length - 1 ? FADEB : 0;
        const dur = Math.min(DURATION - from, sc.durationInFrames + FADEB + tail);
        return (
          <Sequence key={sc.id} name={sc.id} from={from} durationInFrames={dur}>
            <Sequence name={`${sc.id} · set`} from={i === 0 ? 0 : FADEB} durationInFrames={sc.durationInFrames + tail} layout="none">
              <SceneSetB i={i} op={fadeOf(i)} g={rootFrame}>
                <Set />
              </SceneSetB>
            </Sequence>
            <Sequence name={`${sc.id} · clima`} from={i === 0 ? 0 : FADEB} durationInFrames={sc.durationInFrames} layout="none">
              <div style={{ position: "absolute", inset: 0, opacity: wopOf(i), pointerEvents: "none" }}>
                <WeatherB scene={sc} />
              </div>
            </Sequence>
            <Sequence name={`${sc.id} · 2D`} from={i === 0 ? 0 : FADEB} durationInFrames={sc.durationInFrames + tail} layout="none">
              <HudTailB tail={tail} dur={sc.durationInFrames}>
                {!clean && <BadgeLayer badges={sc.badges} />}
              </HudTailB>
            </Sequence>
          </Sequence>
        );
      })}
      <GradeB />
      {!clean && <AnimatedCaptionsB />}
      <FadeOutB />
      <SoundtrackB />
    </AbsoluteFill>
  );
};
