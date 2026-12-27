import { Audio } from "@remotion/media";
import { Sequence, staticFile, Track } from "remotion";
import { scenes } from "../data/scenes";
import { DURATION, f, VO } from "../utils/timing";
import { clamp } from "../utils/animation";

// Áudio: narração (prioridade), efeitos sincronizados de cada cena e trilha instrumental discreta (90 s).
//
// DIREÇÃO: a medição da mixagem anterior dava só 4,1 dB entre fala (−21,0 dB) e pausas
// (−25,1 dB), com a trilha chegando a −13,3 dB dentro de um respiro: a música competia com
// a voz. Agora o bed é mais baixo, o ducking é mais fundo e o ataque é rápido (5 frames),
// com soltura longa (26 frames) para não "bombear". Os SFX também entram 20% mais baixos.

const MUSIC = { base: 0.3, ducked: 0.045, attack: 5, release: 26 };
const SFX_GAIN = 0.8;

const musicVolume = (frame: number) => {
  let duck = 0;
  for (const seg of VO) {
    const start = f(seg.at) - MUSIC.attack;
    const end = f(seg.at + seg.seconds);
    const d = Math.min(clamp((frame - start) / MUSIC.attack, 0, 1), clamp((end + MUSIC.release - frame) / MUSIC.release, 0, 1));
    duck = Math.max(duck, d);
  }
  const fadeOut = clamp((DURATION - frame) / 46, 0, 1);
  return (MUSIC.base - (MUSIC.base - MUSIC.ducked) * duck) * fadeOut;
};

export const Soundtrack: React.FC = () => (
  <>
    <Audio name="Trilha instrumental" src={staticFile("audio/music.wav")} volume={musicVolume} />
    <Track name="Narração">
      {scenes.map((sc) => (
        <Audio key={sc.id} name={`Narração ${sc.audio.voKey}`} src={staticFile(sc.audio.narrationSrc)} from={sc.startFrame + sc.audio.narrationAt} volume={1} />
      ))}
    </Track>
    {scenes.map((sc) => (
      <Sequence key={sc.id} name={`SFX · ${sc.id}`} from={sc.startFrame} durationInFrames={sc.durationInFrames + 120} layout="none">
        {sc.audio.sfx.map((cue, i) => (
          <Audio key={`${cue.src}-${i}`} name={`SFX · ${cue.src}`} src={staticFile(`audio/sfx/${cue.src}.wav`)} from={Math.max(0, cue.at)} volume={cue.volume * SFX_GAIN} />
        ))}
      </Sequence>
    ))}
  </>
);
