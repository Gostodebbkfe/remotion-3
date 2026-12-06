import { PALETTE } from "../theme";
import { useSceneClock, type SceneProps } from "./common";
import { WorldLabel } from "../components/WorldLabel";
import { COLOSSEUM_A, COLOSSEUM_B, COLOSSEUM_H, ell } from "../components/siteConstants";

// Cena 5 · o velário: 240 mastros no ático, lona em 24 setores, marinheiros de Miseno puxando as cordas do lado de fora.

const T_MAST = ((300 + 25) * Math.PI) / 180; // um mastro do lado noroeste (emquadramento do close)

export const VelarioScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const mastTop = ell(COLOSSEUM_A - 0.8, COLOSSEUM_B - 0.8, T_MAST, COLOSSEUM_H + 6);
    const sailor = ell(COLOSSEUM_A + 13.5, COLOSSEUM_B + 13.5, T_MAST, 1.5);
    return (
      <>
        <WorldLabel pose={pose} point={mastTop} text="240 MASTROS" appear={vis(at(3), at(7))} offset={[0, -70]} accent={PALETTE.warning} />
        <WorldLabel pose={pose} point={sailor} text="1 000 MARINHEIROS" appear={vis(at(10), at(15))} offset={[0, 60]} accent="#4fdcff" />
      </>
    );
  },
};
