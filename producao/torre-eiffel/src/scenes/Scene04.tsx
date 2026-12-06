import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { DimLine, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";

// Cena 4 · como (1): as bases — os quatro pilares de pedra vistos do lado do Sena; o corte do solo mostra a cápsula de ar
// comprimido afundando até a argila firme, com os escavadores dentro. Cotas 2D: nível do Sena, cápsula, argila.

export const BasesScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const dims = clamp(track("dims.found", frame, 0), 0, 1);
    const nePier: [number, number, number] = [20, 4.2, -20];
    const chamber: [number, number, number] = [-20, -3.2, -17];
    const clay: [number, number, number] = [-28, -6.3, -28];
    const pipe: [number, number, number] = [-24.3, 4.6, -24.3];
    return (
      <>
        <WorldLabel pose={pose} point={nePier} text="PILAR DE PEDRA" appear={vis(at(4) + 4, at(9) + 4, 8, 8)} offset={[-170, -60]} accent={PALETTE.warning} size={30} />
        <WorldLabel pose={pose} point={chamber} text="CÁPSULA DE AR COMPRIMIDO" appear={dims * vis(at(17) + 2, undefined, 8, 8)} offset={[210, -150]} accent={PALETTE.positive} size={28} />
        <WorldLabel pose={pose} point={clay} text="ARGILA FIRME" appear={dims * vis(at(13) + 6, undefined, 8, 8)} offset={[200, 70]} accent="#9fb3cc" size={28} />
        <WorldLabel pose={pose} point={pipe} text="AR COMPRIMIDO" appear={dims * vis(at(18) + 4, undefined, 8, 8)} offset={[220, -60]} accent={PALETTE.accent} size={26} />
        <DimLine pose={pose} a={[-44, -0.9, -14.5]} b={[-30, -0.9, -14.5]} text="NÍVEL DO SENA" appear={dims * vis(at(13) + 2, undefined, 8, 8)} color="#9fb3cc" offset={[0, -44]} />
        <DimLine pose={pose} a={[-20, 0, -12.8]} b={[-20, -5, -12.8]} text="ABAIXO DO RIO" appear={dims * vis(at(13) + 8, undefined, 8, 8)} color={PALETTE.warning} offset={[150, 0]} />
      </>
    );
  },
};
