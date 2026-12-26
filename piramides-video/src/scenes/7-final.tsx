import { Dunes, Palm, Pyramid, River, Worker, Sun } from "../three/models";
import type { CamKey } from "../three/CameraRig";
import { SKY } from "../theme";
import type { SceneDef, StageProps } from "./types";

const Stage = ({ t }: StageProps) => (
  <group>
    <Dunes seed={7} />
    <River z={-7.5} width={7} t={t + 52} />
    <Pyramid casing={1} />
    <Palm position={[-3.0, 0, 2.4]} scale={1.1} />
    <Palm position={[3.1, 0, 2.9]} scale={0.95} lean={0.1} />
    <Sun position={[-3.4, 3.6, -6.5]} />
    <Worker pose="walk" t={t} position={[3.2 - t * 0.35, 0, 0.9]} rotation={[0, -Math.PI / 2, 0]} scale={1.6} />
    <Worker pose="walk" t={t} phase={2.0} position={[2.7 - t * 0.35, 0, 1.5]} rotation={[0, -Math.PI / 2, 0]} scale={1.6} linen="#e6cf9e" />
  </group>
);

// Órbita suave ao redor da pirâmide pronta.
const camera: CamKey[] = [0, 2, 4, 6, 8].map((t, i) => {
  const az = 0.6 + i * 0.22;
  return { t, pos: [17 * Math.sin(az), 3.8 + i * 0.3, 17 * Math.cos(az)], look: [0, 1.25, 0] };
});

export const final: SceneDef = {
  id: "final",
  from: 52,
  to: 60,
  sky: SKY.morning,
  camera,
  Stage,
  captions: [
    { from: 52.4, to: 55.6, lines: ["Estimados em cerca", "de 2,3 milhões de", "blocos de pedra."], hl: ["2,3"] },
    { from: 56.0, to: 59.7, lines: ["Logística, equipes", "e engenharia:", "agora você entende."], hl: ["Logística", "engenharia"] },
  ],
  badges: [{ from: 53.0, to: 58.7, text: "PIRÂMIDE PRONTA", variant: "positive", large: true }],
  note: "Ilustração esquemática · valores aproximados",
};
