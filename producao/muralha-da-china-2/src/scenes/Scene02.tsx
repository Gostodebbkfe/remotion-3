import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { Tag, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { hordeCenter } from "../components/People";

// Cena 2 · por quê (1): do lado norte, a estepe e a horda diante da face norte da muralha. Rótulos: ESTEPE (no
// capim) e CAVALEIROS NÔMADES (sobre a coluna, que acompanha o avanço em "Atacavam").

export const EstepeScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const approach = clamp(track("horde.approach", frame, 0), 0, 1);
    const steppe: [number, number, number] = [-14, 4.6, -24];
    return (
      <>
        <WorldLabel pose={pose} point={steppe} text="ESTEPE" appear={vis(at(2) + 4, at(9) + 6, 8, 8)} offset={[-120, -60]} accent={PALETTE.earth} size={34} />
        <WorldLabel pose={pose} point={hordeCenter(approach)} text="CAVALEIROS NÔMADES" appear={vis(at(4) + 4, at(13) + 12, 8, 8)} offset={[120, -160]} accent={PALETTE.negative} size={34} />
        <Tag x={540} y={880} text="ATACAVAM · SAQUEAVAM · SUMIAM" appear={vis(at(9) + 2, at(13) + 6, 6, 8)} accent={PALETTE.negative} size={30} />
      </>
    );
  },
};
