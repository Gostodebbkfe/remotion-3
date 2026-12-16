import { Audio, Sequence, interpolate, staticFile } from "remotion";
import { NARR, SFX } from "./config";

// Mix do EP01 — SOMENTE arquivos existentes em public/:
//   ambience/bed.wav (cama contínua com automação de volume), vo/*.wav (narração real Piper),
//   sfx/*.wav (one-shots) e music/drone.wav (entra em S5).
// ★ A janela [SILENCE_FROM, SILENCE_TO) não contém NENHUM cue: cama em 0, narração s4a já
//   terminou (1431), s4b começa em 1482, sfx e trilha começam depois — silêncio absoluto.

// Automação contínua da cama (sem degraus = sem cliques): sobe/desce em rampas de 6
// frames nas fronteiras de cena e chega em 0 DUAS janelas antes do silêncio absoluto
// (f1429 < 1431 = SILENCE_FROM) — a janela [1431,1476) fica em silêncio digital total
// sem nenhum degrau de ganho no boundary do frame 1431.
const BED_F = [0, 354, 360, 1164, 1170, 1423, 1429, 1476, 1491, 1734, 1740, 2094, 2100, 2409, 2415];
const BED_V = [0.1, 0.1, 0.15, 0.15, 0.14, 0.14, 0, 0, 0.13, 0.13, 0.11, 0.11, 0.09, 0.09, 0];

const bedVol = (f: number): number =>
  interpolate(f, BED_F, BED_V, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const droneVol = (f: number): number =>
  interpolate(f, [0, 60, 588, 645], [0, 0.22, 0.22, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

export const Soundtrack: React.FC = () => {
  return (
    <>
      <Audio src={staticFile("audio/ambience/bed.wav")} volume={bedVol} />
      {NARR.map((e) => (
        <Sequence key={e.key} from={e.at}>
          <Audio src={staticFile(`audio/vo/${e.key}.wav`)} volume={1} />
        </Sequence>
      ))}
      {SFX.map((s, i) => (
        <Sequence key={`${s.src}-${i}`} from={s.at}>
          <Audio src={staticFile(`audio/sfx/${s.src}.wav`)} volume={s.vol} />
        </Sequence>
      ))}
      <Sequence from={1740} durationInFrames={675}>
        <Audio src={staticFile("audio/music/drone.wav")} volume={droneVol} />
      </Sequence>
    </>
  );
};
