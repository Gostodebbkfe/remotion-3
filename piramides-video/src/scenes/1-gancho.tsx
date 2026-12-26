import { Dunes, Palm, Pyramid, Sun } from "../three/models";
import { SKY } from "../theme";
import type { SceneDef } from "./types";

const Stage = () => (
  <group>
    <Dunes seed={1} />
    <Pyramid casing={1} />
    <Palm position={[3.6, 0, -2.4]} scale={1.15} />
    <Palm position={[-3.7, 0, 1.4]} scale={0.95} lean={-0.1} />
    <Sun position={[2.6, 2.3, -7.5]} />
  </group>
);

export const gancho: SceneDef = {
  id: "gancho",
  from: 0,
  to: 5,
  sky: SKY.dusk,
  camera: [
    { t: 0, pos: [12.5, 5.5, 14.5], look: [0, 1.25, 0] },
    { t: 5, pos: [-4.4, 6.2, 15.7], look: [0, 1.2, 0] },
  ],
  Stage,
  captions: [
    { from: 0.25, to: 2.6, lines: ["Sem guindastes.", "Sem motores."], hl: ["guindastes", "motores"] },
    { from: 2.7, to: 4.9, lines: ["Como ergueram isso", "há mais de 4.500 anos?"], hl: ["ergueram"] },
  ],
  badges: [{ from: 0.5, to: 4.8, text: "COMO FOI FEITO?", variant: "warning" }],
};
