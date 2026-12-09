import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { useCurrentFrame } from "remotion";
import { Garden } from "./Garden";
import { People } from "./People";
import { Effects } from "./Effects";
import { Quarry } from "./Quarry";
import { Tomb } from "./Tomb";
import { Terrain } from "./Terrain";

// Mundo único (um canvas só): a planície de Agra e o Yamuna, o solo com os poços de fundação, o terraço de arenito, o
// pedestal de mármore, o túmulo com o domo duplo e os minaretes, o charbagh, o portão, a mesquita e o jawab, a pedreira
// esquemática com os elefantes e a gente. Cada componente lê as trilhas GLOBAIS (valores 0–1 definidos por cena em
// scene-plan.ts); a troca de cena é só um movimento de câmera. O tremor do terremoto está na pose da câmera
// (utils/camera.ts, trilha quake.on), para que a imagem e os rótulos 2D tremem juntos.
/** O corte local (seção do domo duplo, cena 7) precisa deste flag no renderer. */
export const EnableLocalClipping: React.FC = () => {
  const gl = useThree((st) => st.gl);
  useLayoutEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);
  return null;
};

export const World: React.FC = () => {
  useCurrentFrame(); // o mundo é função pura do frame: cada componente relê as trilhas a cada quadro
  return (
    <group>
      <EnableLocalClipping />
      <Terrain />
      <Garden />
      <Tomb />
      <Quarry />
      <People />
      <Effects />
    </group>
  );
};
