import { Path, alongPath, Part, boxGeo, type V3 } from "../three/shading";
import { Dunes, Pyramid } from "../three/models";
import { PALETTE, SKY } from "../theme";
import { clamp } from "../timeline";
import { RAMP_ZIGZAG } from "./5-rampas";
import type { SceneDef, StageProps } from "./types";

// Camadas assentadas uma a uma; no fim, o revestimento liso cobre os degraus.
const Stage = ({ t }: StageProps) => {
  const layers = Array.from({ length: 8 }, (_, k) => clamp((t - (0.3 + k * 0.85)) / 0.6));
  const casing = clamp((t - 8.0) / 1.0);
  const [bx, by, bz]: V3 = alongPath(RAMP_ZIGZAG, clamp(t / 4.5));
  return (
    <group>
      <Dunes seed={6} amp={0.12} />
      <Pyramid courses={layers} casing={casing} />
      <Path pts={RAMP_ZIGZAG} />
      <Part geo={boxGeo(0.55, 0.3, 0.42)} color={PALETTE.limestone} position={[bx, by + 0.2, bz]} />
    </group>
  );
};

export const assentamento: SceneDef = {
  id: "assentamento",
  from: 42,
  to: 52,
  sky: SKY.morning,
  camera: [
    { t: 0, pos: [11.5, 3.1, 13.2], look: [0, 1.0, 0] },
    { t: 10, pos: [12.5, 7.9, 10.8], look: [0, 1.6, 0] },
  ],
  Stage,
  captions: [
    { from: 42.6, to: 46.9, lines: ["Os blocos subiam e", "eram assentados", "camada por camada."], hl: ["camada"] },
    { from: 47.2, to: 51.6, lines: ["No fim, um revestimento", "de calcário liso."], hl: ["liso"] },
  ],
  badges: [{ from: 42.5, to: 50.5, text: "CAMADA POR CAMADA", variant: "info" }],
};
