import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { City } from "./City";
import { Fair } from "./Fair";
import { Foundations } from "./Foundations";
import { Ground } from "./Ground";
import { People } from "./People";
import { Tower } from "./Tower";
import { Wind } from "./Wind";
import { Cranes, Scaffold, Yard } from "./Yard";

// O diorama inteiro num canvas só (vídeo de dia, do começo ao fim): solo com o Sena, o Trocadéro e o Champ de Mars,
// Paris haussmanniana em volta (+ marcos de hoje com city.modern), pavilhões da Exposição de 1889 (fair.on), a TORRE
// treliçada que se monta/desmonta por tower.build, o corte do solo com a cápsula de ar comprimido (found.cut /
// caisson.sink), o pátio de peças, andaimes e guindastes da montagem, as figuras (multidão, operários, turma de rebites)
// e o vento esquemático. Tudo lê trilhas no frame GLOBAL; a troca de cena é só a câmera.

const FOG = new THREE.Fog("#d7e4ef", 260, 950);

export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const cut = clamp(track("found.cut", frame, 0), 0, 1);
  return (
    <group>
      <Ground />
      <City />
      <Fair />
      <Foundations />
      <Tower cutOpen={cut > 0.5} />
      <Yard />
      <Scaffold />
      <Cranes />
      <People />
      <Wind />
      <primitive object={FOG} attach="fog" />
    </group>
  );
};
