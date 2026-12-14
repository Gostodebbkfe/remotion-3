// Soundtrack7.tsx — trilha da v7: música de fundo + cues (narração nova + sfx) por cena.
import { Audio, Sequence, staticFile } from "remotion";
import { scenes7 } from "../data/scenesV7";

export const Soundtrack7: React.FC = () => (
  <>
    <Audio src={staticFile("audio/music.wav")} volume={0.16} />
    {scenes7.map((sc) => (
      <Sequence key={sc.id} from={sc.startFrame} layout="none">
        {sc.audioCues.map((cue, i) => (
          <Sequence key={i} from={Math.max(0, Math.round(cue.at))} layout="none">
            <Audio src={staticFile(cue.src)} volume={cue.volume} />
          </Sequence>
        ))}
      </Sequence>
    ))}
  </>
);
