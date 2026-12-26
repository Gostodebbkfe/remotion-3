import { Path, alongPath, Part, boxGeo, type V3 } from "../three/shading";
import { Dunes, Pyramid } from "../three/models";
import { PALETTE, SKY } from "../theme";
import { clamp } from "../timeline";
import type { SceneDef, StageProps } from "./types";

// Duas hipóteses para subir os blocos (ainda debatidas): rampa reta e rampa em zigue-zague.
export const RAMP_STRAIGHT: V3[] = [
  [5, 0, 0],
  [1.2, 1.6, 0],
];
export const RAMP_ZIGZAG: V3[] = [
  [4.6, 0, -1.7],
  [1.6, 0.8, -1.7],
  [1.6, 0.8, 1.7],
  [4.6, 1.6, 1.7],
];

const Stage = ({ t }: StageProps) => {
  const straight = t < 6;
  const pts = straight ? RAMP_STRAIGHT : RAMP_ZIGZAG;
  const u = straight ? t / 5.6 : (t - 6) / 5.6;
  const [bx, by, bz] = alongPath(pts, clamp(u));
  return (
    <group>
      <Dunes seed={5} amp={0.12} />
      <Pyramid courses={[1, 1, 1, 1, 1, 1, 0, 0]} />
      {straight ? <Path pts={RAMP_STRAIGHT} /> : <Path pts={RAMP_ZIGZAG} />}
      <Part geo={boxGeo(0.55, 0.3, 0.42)} color={PALETTE.limestone} position={[bx, by + 0.2, bz]} />
    </group>
  );
};

export const rampas: SceneDef = {
  id: "rampas",
  from: 30,
  to: 42,
  sky: SKY.day,
  camera: [
    { t: 0, pos: [9.2, 4.1, 11.5], look: [1.4, 1.1, 0] },
    { t: 5.9, pos: [8.4, 4.2, 12.3], look: [1.4, 1.1, 0] },
    { t: 6.0, pos: [8.7, 3.6, -10.6], look: [1.4, 1.0, 0], cut: true },
    { t: 12, pos: [7.8, 4.3, -11.8], look: [1.4, 1.1, 0] },
  ],
  Stage,
  captions: [
    { from: 30.4, to: 34.6, lines: ["Ninguém tem certeza.", "Uma hipótese é a", "rampa reta."], hl: ["certeza"] },
    { from: 35.0, to: 41.6, lines: ["Outra é a rampa em", "zigue-zague, subindo", "pela lateral."], hl: ["zigue-zague"] },
  ],
  badges: [{ from: 30.5, to: 41.0, text: "COMO SUBIAM?", variant: "warning" }],
};
