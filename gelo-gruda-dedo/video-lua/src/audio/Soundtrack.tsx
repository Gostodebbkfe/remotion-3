import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import { scenes } from "../data/scenes";
import { DURATION, f, VO } from "../utils/timing";

// Narração (prioridade = 1.0), 54 cues de SFX ("ready") e trilha noturna minimalista com ducking.
const HAS_MUSIC = true;
const MUSIC = { base: 0.52, ducked: 0.21, ramp: 8 };

const musicVolume = (frame: number) => {
  // Micro-silêncio dramático suave no Gancho 2 (00:30:00 = frame 900, ~0.28s) sem click
  let hookDip = 1;
  if (frame >= 896 && frame < 905) {
    if (frame < 897) hookDip = 0.5;
    else if (frame >= 904) hookDip = 0.5;
    else hookDip = 0.06;
  }
  let duck = 0;
  for (const seg of VO) {
    const start = f(seg.at);
    const end = f(seg.at + seg.seconds);
    const d = Math.min(
      Math.max(0, (frame - (start - MUSIC.ramp)) / MUSIC.ramp),
      Math.max(0, (end + MUSIC.ramp * 2 - frame) / (MUSIC.ramp * 2)),
      1,
    );
    duck = Math.max(duck, d);
  }
  const fadeIn = Math.min(1, frame / 18);
  const fadeOut = Math.min(1, Math.max(0, (DURATION - frame) / 45));
  return (MUSIC.base - (MUSIC.base - MUSIC.ducked) * duck) * fadeIn * fadeOut * hookDip;
};

export const Soundtrack: React.FC = () => (
  <>
    {HAS_MUSIC ? <Audio name="Trilha noturna" src={staticFile("audio/music.wav")} volume={musicVolume} /> : null}
    {scenes.map((sc) => (
      <Sequence key={sc.id} name={`Áudio · ${sc.id}`} from={sc.startFrame} durationInFrames={sc.durationInFrames + 120} layout="none">
        {sc.audioCues
          .filter((cue) => cue.status === "ready")
          .map((cue, i) => (
            <Audio
              key={`${cue.src}-${i}`}
              name={`${cue.kind} · ${cue.src}`}
              src={staticFile(cue.src)}
              from={Math.max(0, cue.at)}
              volume={cue.volume}
            />
          ))}
      </Sequence>
    ))}
  </>
);
