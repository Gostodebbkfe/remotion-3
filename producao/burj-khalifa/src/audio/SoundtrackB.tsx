// SoundtrackB.tsx — trilha ambiente + narração por cena (cues de scenesB).
import { Audio, Sequence, staticFile } from "remotion";
import { scenesB } from "../data/scenesB";

export const SoundtrackB: React.FC = () => (
  <>
    <Audio src={staticFile("audio/music.wav")} volume={0.16} />
    {scenesB.map((sc) =>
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
