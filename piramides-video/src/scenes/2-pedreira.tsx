import { Part, boxGeo } from "../three/shading";
import { Dunes, Worker } from "../three/models";
import { PALETTE, SKY } from "../theme";
import { clamp } from "../timeline";
import type { SceneDef, StageProps } from "./types";

/** Pedreira: blocos sendo soltos da rocha com cunhas de madeira. */
const Stage = ({ t }: StageProps) => {
  const push = clamp(t / 8) * 0.35;
  return (
    <group>
      <Dunes seed={2} amp={0.14} />
      <Part geo={boxGeo(3.4, 1.8, 2.4)} color={PALETTE.rock} position={[0, 0.9, 0]} />
      {[-1.2, -0.4, 0.4, 1.2].map((x, i) => (
        <Part key={i} geo={boxGeo(0.12, 0.07, 0.22)} color={PALETTE.wood} outline={0.04} position={[x, 1.84, 0.5]} />
      ))}
      <Part geo={boxGeo(1.1, 0.6, 1.3)} color={PALETTE.limestone} position={[-1.9, 0.3, 1.9 + push]} />
      {/* lascas que saltam a cada golpe */}
      {Array.from({ length: 6 }, (_, i) => {
        const p = (t * 0.9 + i / 6) % 1;
        return (
          <Part
            key={i}
            geo={boxGeo(0.08, 0.08, 0.08)}
            color={PALETTE.limestone}
            outline={0.04}
            opacity={1 - p}
            position={[-0.8 + i * 0.3, 1.2 + p * 0.9 - p * p * 1.6, 1.5 + p * 0.4]}
          />
        );
      })}
      <Worker pose="hammer" t={t} position={[-0.9, 0, 2.5]} rotation={[0, Math.PI, 0]} scale={2.2} />
      <Worker pose="hammer" t={t} phase={2.4} position={[1.2, 0, 2.7]} rotation={[0, Math.PI + 0.25, 0]} scale={2.2} linen="#e6cf9e" />
    </group>
  );
};

export const pedreira: SceneDef = {
  id: "pedreira",
  from: 5,
  to: 13,
  sky: SKY.day,
  camera: [
    { t: 0, pos: [5.4, 2.8, 9.6], look: [0, 1.0, 0] },
    { t: 8, pos: [-2.0, 2.8, 9.6], look: [0, 1.1, 0] },
  ],
  Stage,
  captions: [
    { from: 5.6, to: 8.8, lines: ["Blocos são soltos", "da rocha à mão."], hl: ["soltos"] },
    { from: 9.0, to: 12.7, lines: ["Cunhas de madeira", "molhadas incham e", "racham a pedra."], hl: ["Cunhas", "racham"] },
  ],
  badges: [{ from: 5.5, to: 12.6, text: "PEDREIRA DE CALCÁRIO", variant: "info" }],
};
