import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import { scenes } from "../data/scenes";
import { DURATION, f, VO } from "../utils/timing";

// Áudio: narração (prioridade), efeitos de cada cena e trilha instrumental discreta.
// A trilha abaixa sempre que a voz entra (sidechain simples por volume).
// Só toca o que está com status "ready" — cues "planned" ainda não existem em disco.

/** Ligar depois de gerar public/audio/music.wav (scripts/music.py). */
const HAS_MUSIC = true;
const MUSIC = { base: 0.30, ducked: 0.10, ramp: 10 };

const musicVolume = (frame: number) => {
  let duck = 0;
  for (const seg of VO) {
    const start = f(seg.at);
    const end = f(seg.at + seg.seconds);
    const d = Math.min(Math.max(0, (frame - (start - MUSIC.ramp)) / MUSIC.ramp), Math.max(0, (end + MUSIC.ramp * 2 - frame) / (MUSIC.ramp * 2)), 1);
    duck = Math.max(duck, d);
  }
  const fadeIn = Math.min(1, frame / 12);
  const fadeOut = Math.min(1, Math.max(0, (DURATION - frame) / 20));
  return (MUSIC.base - (MUSIC.base - MUSIC.ducked) * duck) * fadeOut * fadeIn;
};

export const Soundtrack: React.FC = () => (
  <>
    {HAS_MUSIC ? <Audio name="Trilha mecânica" src={staticFile("audio/music.wav")} volume={musicVolume} /> : null}
    {scenes.map((sc) => (
      <Sequence key={sc.id} name={`Áudio · ${sc.id}`} from={sc.startFrame} durationInFrames={sc.durationInFrames + 60} layout="none">
        {sc.audioCues
          .filter((cue) => cue.status === "ready")
          .map((cue, i) => (
            <Audio key={`${cue.src}-${i}`} name={`${cue.kind} · ${cue.src}`} src={staticFile(cue.src)} from={Math.max(0, cue.at)} volume={cue.volume} />
          ))}
      </Sequence>
    ))}
  </>
);
