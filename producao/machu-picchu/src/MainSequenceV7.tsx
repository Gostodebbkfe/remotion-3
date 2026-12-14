// MainSequenceV7.tsx — REMAKE v7: sets fechados por cena + crossfade de FADE7 quadros,
// camadas 2D globais (badges, legendas palavra-a-palhora, grade) e trilha nova.
import { AbsoluteFill, Sequence } from "remotion";
import { Soundtrack7 } from "./audio/Soundtrack7";
import { AnimatedCaptions7 } from "./components/AnimatedCaptions7";
import { BadgeLayer } from "./components/TechnicalBadge";
import { scenes7, FADE7 } from "./data/scenesV7";
import { Background7, FadeOut7, Grade7, HudTail7, SceneSet7, Weather7 } from "./scenes7/common7";
import { Abandono7, Agua7, Hoje7, Hook7, Maos7, Pedras7, Subsolo7, Terracos7 } from "./scenes7/Sets7";
import { DURATION } from "./utils/timing";

const SETS7 = [Hook7, Maos7, Subsolo7, Terracos7, Pedras7, Agua7, Abandono7, Hoje7];

export const MainSequenceV7: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#9fc3e3" }}>
    <Background7 />
    {scenes7.map((sc, i) => {
      const Set = SETS7[i];
      const from = Math.max(0, sc.startFrame - FADE7);
      const tail = i < scenes7.length - 1 ? FADE7 : 0;
      const dur = Math.min(DURATION - from, sc.durationInFrames + FADE7 + tail);
      return (
        <Sequence key={sc.id} name={sc.id} from={from} durationInFrames={dur}>
          <Sequence name={`${sc.id} · set`} from={i === 0 ? 0 : FADE7} durationInFrames={sc.durationInFrames + tail} layout="none">
            <SceneSet7 i={i}>
              <Set />
            </SceneSet7>
          </Sequence>
          <Sequence name={`${sc.id} · clima`} from={i === 0 ? 0 : FADE7} durationInFrames={sc.durationInFrames} layout="none">
            <Weather7 scene={sc} />
          </Sequence>
          <Sequence name={`${sc.id} · 2D`} from={i === 0 ? 0 : FADE7} durationInFrames={sc.durationInFrames + tail} layout="none">
            <HudTail7 tail={tail} dur={sc.durationInFrames}>
              <BadgeLayer badges={sc.badges} />
            </HudTail7>
          </Sequence>
        </Sequence>
      );
    })}
    <Grade7 />
    <AnimatedCaptions7 />
    <FadeOut7 />
    <Soundtrack7 />
  </AbsoluteFill>
);
