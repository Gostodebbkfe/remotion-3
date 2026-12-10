// Machu Picchu — mundo 3D: um canvas só, cenário persistente. Cada peça lê as trilhas globais
// (track) e a troca de cena é só movimento de câmera (+ o tremor do sismo, em utils/camera).
import { City } from "./City";
import { Effects } from "./Effects";
import { Ascent } from "./Ascent";
import { People } from "./People";
import { Terrain } from "./Terrain";
import { Underground } from "./Underground";
import { Water } from "./Water";

export const World: React.FC = () => (
  <group>
    <Terrain />
    <Underground />
    <Water />
    <City />
    <People />
    <Ascent />
    <Effects />
  </group>
);
