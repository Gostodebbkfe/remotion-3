import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {Background} from './components/Background';
import {Finale} from './components/Finale';
import {Fonts} from './components/Fonts';
import {Hook} from './components/Hook';
import {Round} from './components/Round';
import narrationData from './data/narration.json';
import {questions} from './data/questions';
import {
  FINALE_FRAMES,
  HOOK_FRAMES,
  LOCAL,
  ROUND_FRAMES,
  TOTAL_FRAMES,
  finaleStart,
  roundStart,
} from './data/timeline';
import {accents, theme} from './theme';

type Cue = {from: number; src: string; volume: number; duration: number};
type Vo = {id: string; src: string; startFrame: number; durationInFrames: number};

const VO = narrationData as Vo[];

const buildCues = (): Cue[] => {
  const cues: Cue[] = [];
  questions.forEach((_q, i) => {
    const rs = roundStart(i);
    [0, 1, 2].forEach((k) => {
      cues.push({
        from: rs + LOCAL.options + k * 7,
        src: 'audio/sfx/pop.wav',
        volume: 0.38,
        duration: 30,
      });
    });
    [0, 1, 2].forEach((k) => {
      cues.push({
        from: rs + LOCAL.countdownStart + k * 30,
        src: 'audio/sfx/tick.wav',
        volume: 0.34,
        duration: 30,
      });
    });
    cues.push({
      from: rs + LOCAL.reveal,
      src: 'audio/sfx/buzzer.wav',
      volume: 0.42,
      duration: 60,
    });
    cues.push({
      from: rs + LOCAL.reveal + 2,
      src: 'audio/sfx/ding.wav',
      volume: 0.26,
      duration: 90,
    });
    cues.push({
      from: rs + LOCAL.banner,
      src: 'audio/sfx/stamp.wav',
      volume: 0.42,
      duration: 60,
    });
  });

  cues.push({
    from: finaleStart - 42,
    src: 'audio/sfx/riser.wav',
    volume: 0.42,
    duration: 60,
  });
  cues.push({
    from: finaleStart,
    src: 'audio/sfx/stamp.wav',
    volume: 0.55,
    duration: 60,
  });
  cues.push({
    from: finaleStart + 2,
    src: 'audio/sfx/score.wav',
    volume: 0.34,
    duration: 60,
  });
  return cues;
};

const CUES = buildCues();

/** Abafa a trilha enquanto a narração fala (ducking com ataque/relaxamento). */
const musicVolume = (f: number) => {
  const duck = VO.reduce((acc, v) => {
    const x = interpolate(
      f,
      [v.startFrame - 3, v.startFrame + 2, v.startFrame + v.durationInFrames, v.startFrame + v.durationInFrames + 9],
      [0, 1, 1, 0],
      {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
    );
    return Math.max(acc, x);
  }, 0);
  const tail = interpolate(f, [TOTAL_FRAMES - 18, TOTAL_FRAMES], [1, 0.15], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (0.62 - 0.4 * duck) * tail;
};

export const Quiz: React.FC = () => {
  const frame = useCurrentFrame();

  const section =
    frame < HOOK_FRAMES
      ? 0
      : frame >= finaleStart
        ? questions.length
        : Math.min(questions.length - 1, Math.floor((frame - HOOK_FRAMES) / ROUND_FRAMES));
  const accent = accents[section % accents.length];

  return (
    <AbsoluteFill style={{backgroundColor: theme.bg0, overflow: 'hidden'}}>
      <Fonts />
      <Background accent={accent} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 60% 40% at 50% 30%, ${accent}0d, transparent 70%)`,
        }}
      />

      <Sequence from={0} durationInFrames={HOOK_FRAMES} name="Hook">
        <Hook />
      </Sequence>

      {questions.map((question, i) => (
        <Sequence
          key={question.prompt}
          from={roundStart(i)}
          durationInFrames={ROUND_FRAMES}
          name={`Pergunta ${i + 1}`}
        >
          <Round question={question} index={i} accent={accents[i]} />
        </Sequence>
      ))}

      <Sequence from={finaleStart} durationInFrames={FINALE_FRAMES} name="Finale">
        <Finale />
      </Sequence>

      <Audio src={staticFile('audio/music.wav')} volume={musicVolume} />

      {VO.map((v) => (
        <Sequence
          key={v.id}
          from={v.startFrame}
          durationInFrames={Math.max(1, v.durationInFrames)}
          name={`voz-${v.id}`}
        >
          <Audio src={staticFile(v.src)} volume={1} />
        </Sequence>
      ))}

      {CUES.map((cue, i) => (
        <Sequence key={i} from={cue.from} durationInFrames={cue.duration} name={`sfx-${i}`}>
          <Audio src={staticFile(cue.src)} volume={cue.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
