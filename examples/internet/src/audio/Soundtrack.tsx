import { Audio } from "@remotion/media";
import { Sequence, staticFile, Track } from "remotion";
import { scenes } from "../data/scenes";
import { DURATION, f, VO } from "../utils/timing";
import { clamp } from "../utils/animation";

// Áudio: narração (prioridade), efeitos sincronizados de cada cena e o bed pedido pelo
// usuário — "audio 2.mp3" do Google Drive, cortado em 90 s com fade in/out em
// public/audio/music.wav (ver scripts/prepare_bed.py).
//
// DIREÇÃO: os números NÃO são os do vídeo das pirâmides. Lá a trilha era sintetizada e
// constante; este MP3 tem introdução suave (primeiros 12 s ~7 dB abaixo do resto) e RMS
// médio de −18,2 dBFS. Medido no arquivo: base 0,55 deixa o bed em ~−23 dB nas pausas e o
// ducking em 0,20 o leva a ~−31 dB sob a fala — 13 dB abaixo da voz, presente sem competir.
// O ataque continua rápido (6 frames) e a soltura longa (30 frames) evita "bombear".

const MUSIC = { base: 0.55, ducked: 0.2, attack: 6, release: 30 };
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
