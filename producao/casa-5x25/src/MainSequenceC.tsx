// MainSequenceC.tsx — Burj Khalifa: sets por cena + crossfade FADEC, badges, legendas
// palavra-a-palavra, grade e trilha. Cortes derivados da VO real.
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { SoundtrackC } from "./audio/SoundtrackC";
import { AnimatedCaptionsC } from "./components/AnimatedCaptionsC";
import { BadgeLayer } from "./components/TechnicalBadge";
import { scenesC, FADEC } from "./data/scenesC";
import { FadeC, GradeC, HudC, SceneSetC, WeatherC } from "./scenesC/commonC";
import { Etapa1, Etapa2, Etapa3, Etapa4, Etapa5, Etapa6, Etapa7, Etapa8 } from "./scenesC/SetsC";
import { DURATION } from "./utils/timing";

const SETSC = [Etapa1, Etapa2, Etapa3, Etapa4, Etapa5, Etapa6, Etapa7, Etapa8];

export const MainSequenceC: React.FC<{ clean?: boolean }> = ({ clean = false }) => {
  const rootFrame = useCurrentFrame();
  const opOf = (i: number) => (i === 0 ? 1 : Math.max(0, Math.min(1, (rootFrame - scenesC[i].startFrame) / FADEC)));
  const wopOf = (i: number) => (i === 0 ? 1 : opOf(i)) * (i === scenesC.length - 1 ? 1 : 1 - opOf(i + 1));
  const fadeOf = (i: number) => Math.min(opOf(i), i === scenesC.length - 1 ? 1 : 1 - opOf(i + 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#cfe3ef" }}>
      {scenesC.map((sc, i) => {
        const Set = SETSC[i];
        const from = Math.max(0, sc.startFrame - FADEC);
        const tail = i < scenesC.length - 1 ? FADEC : 0;
        const dur = Math.min(DURATION - from, sc.durationInFrames + FADEC + tail);
        return (
          <Sequence key={sc.id} name={sc.id} from={from} durationInFrames={dur}>
            <Sequence name={`${sc.id} · set`} from={i === 0 ? 0 : FADEC} durationInFrames={sc.durationInFrames + tail} layout="none">
              <SceneSetC i={i} op={fadeOf(i)} g={rootFrame}>
                <Set />
              </SceneSetC>
            </Sequence>
            <Sequence name={`${sc.id} · clima`} from={i === 0 ? 0 : FADEC} durationInFrames={sc.durationInFrames} layout="none">
              <div style={{ position: "absolute", inset: 0, opacity: wopOf(i), pointerEvents: "none" }}>
                <WeatherC scene={sc} />
              </div>
            </Sequence>
            <Sequence name={`${sc.id} · 2D`} from={i === 0 ? 0 : FADEC} durationInFrames={sc.durationInFrames + tail} layout="none">
              <HudC tail={tail} dur={sc.durationInFrames}>
                {!clean && <BadgeLayer badges={sc.badges} />}
              </HudC>
            </Sequence>
          </Sequence>
        );
      })}
      <GradeC />
      {!clean && <AnimatedCaptionsC />}
      <FadeC />
      <SoundtrackC />
    </AbsoluteFill>
  );
};
