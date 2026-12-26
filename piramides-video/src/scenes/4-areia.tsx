import { Part, boxGeo, coneGeo, icoGeo, Segment } from "../three/shading";
import { Dunes, Sledge, Worker } from "../three/models";
import { PALETTE, SKY } from "../theme";
import { clamp } from "../timeline";
import type { CamKey } from "../three/CameraRig";
import type { SceneDef, StageProps } from "./types";

// Trenó sobre areia: molhar a areia (na medida certa) reduz o atrito.
const sledgeX = (t: number) => -2.6 + 0.38 * t;

const Stage = ({ t }: StageProps) => {
  const sx = sledgeX(t);
  const wet = clamp((t - 2.0) / 2.0);
  return (
    <group>
      <Dunes seed={4} amp={0.2} />
      <group position={[sx, 0, 0]}>
        {/* faixa molhada à frente do trenó */}
        <Part geo={boxGeo(1.7, 0.012, 0.9)} color={PALETTE.wetSand} outline={0} opacity={Math.max(0.01, wet * 0.95)} position={[1.3, 0.004, 0]} />
        {/* monte de areia seca que some com a água */}
        <group position={[0.95, 0, 0]} scale={[1, 1 - 0.8 * wet, 1]}>
          <Part geo={coneGeo(0.5, 0.3, 5)} color={PALETTE.sandDeep} outline={0.03} />
        </group>
        <Sledge />
        {/* equipe puxando com cordas até a frente do trenó */}
        {[
          { wz: 0.5, pz: 0.2 },
          { wz: -0.15, pz: -0.2 },
        ].map((w, i) => (
          <group key={i}>
            <Worker pose="pull" t={t} phase={i * 1.3} position={[1.6, 0, w.wz]} rotation={[0, Math.PI / 2, 0]} scale={2.1} />
            <Segment a={[0.6, 0.25, w.pz]} b={[1.8, 0.22, w.wz]} width={0.025} thick={0.025} color={PALETTE.wood} outline={0} />
          </group>
        ))}
        {/* quem derrama a água, de pé ao lado do trenó */}
        <Worker pose="pour" t={t} phase={0.7} position={[1.1, 0, 0.6]} rotation={[0, Math.PI, 0]} scale={2.2} linen="#e6cf9e" />
        <Part geo={coneGeo(0.05, 0.14, 6)} color="#c8a46a" outline={0.05} position={[1.1, 0.35, 0.42]} rotation={[0.5, 0, 0]} />
        {/* gotas caindo sobre a areia */}
        {t > 2 &&
          t < 6.3 &&
          Array.from({ length: 10 }, (_, i) => {
            const p = ((t - 2) * 0.9 + i / 10) % 1;
            return (
              <Part
                key={i}
                geo={icoGeo(0.03, 0)}
                color="#4fb3e8"
                outline={0}
                position={[1.08 - 0.18 * p, 0.45 * (1 - p) + 0.08, 0.4 - 0.4 * p]}
              />
            );
          })}
      </group>
    </group>
  );
};

const camera: CamKey[] = Array.from({ length: 7 }, (_, i) => {
  const x = sledgeX(i * 1.5);
  return { t: i * 1.5, pos: [x - 0.2, 2.6, 10.0], look: [x + 0.5, 0.45, 0], linear: true };
});

export const areia: SceneDef = {
  id: "areia",
  from: 21,
  to: 30,
  sky: SKY.day,
  camera,
  Stage,
  captions: [
    { from: 21.3, to: 23.4, lines: ["Arrastar a pedra", "na areia seca exige", "muito esforço."], hl: ["seca"] },
    { from: 24.0, to: 29.4, lines: ["Com a dose certa de", "água, o atrito cai", "quase pela metade."], hl: ["água", "atrito"] },
  ],
  badges: [{ from: 23.5, to: 29.5, text: "AREIA ÚMIDA", variant: "positive" }],
};
