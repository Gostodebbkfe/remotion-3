// SoundtrackC.tsx — trilha ambiente + narração por cena (cues de scenesC).
import { Audio, Sequence, staticFile } from "remotion";
import { scenesC } from "../data/scenesC";

export const SoundtrackC: React.FC = () => (
  <>
    <Audio src={staticFile("audio/music.wav")} volume={0.16} />
    {scenesC.map((sc) =>
      sc.audioCues.map((cue, k) =>
        cue.status === "ready" ? (
          <Sequence key={`${sc.id}-${k}`} layout="none" from={sc.startFrame + cue.at}>
            <Audio src={staticFile(cue.src)} volume={cue.volume} />
          </Sequence>
        ) : null,
      ),
    )}
  </>
);
