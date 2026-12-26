import { Boat, Dunes, Pyramid, River } from "../three/models";
import { SKY } from "../theme";
import type { CamKey } from "../three/CameraRig";
import type { SceneDef, StageProps } from "./types";

// Barcos de carga descem o Nilo; a câmera acompanha o barco da frente.
const boat1X = (t: number) => -6 + 1.5 * t;
const boat2X = (t: number) => -1.5 + 1.5 * t;

const Stage = ({ t }: StageProps) => (
  <group>
    <Dunes seed={3} river />
    <River t={t} width={5.4} />
    <Boat position={[boat1X(t), 0, 0]} blocks={4} crew t={t} rotation={[0, 0, 0]} />
    <Boat position={[boat2X(t), 0, 0.95]} blocks={2} t={t + 1} />
    <Pyramid position={[7.5, 0, -5.5]} scale={1.2} casing={1} />
  </group>
);

const camera: CamKey[] = Array.from({ length: 9 }, (_, i) => {
  const bx = boat1X(i);
  return { t: i, pos: [bx - 0.7, 2.1, 7.4], look: [bx + 0.3, 0.5, 0], linear: true };
});

export const barco: SceneDef = {
  id: "barco",
  from: 13,
  to: 21,
  sky: SKY.day,
  camera,
  Stage,
  captions: [
    { from: 13.4, to: 16.9, lines: ["Os blocos seguiam de", "barco por 15 a 20 km", "até Gizé."], hl: ["barco"] },
    { from: 17.1, to: 20.7, lines: ["Um diário de mais de", "4.500 anos registra", "essas viagens."], hl: ["diário"] },
  ],
  badges: [{ from: 13.2, to: 20.8, text: "DO RIO AO PLANALTO", variant: "info" }],
};
