import { PALETTE } from "../theme";
import { useSceneClock, type SceneProps } from "./common";
import { WorldLabel } from "../components/WorldLabel";
import { COLOSSEUM_B, PALACES } from "../components/siteConstants";

// Cena 7 · por que está assim: fim dos jogos, pedreira, o terremoto de 1349 derruba o anel externo sul (que assentava em
// terreno mais mole), a pedra vai para os palácios de Roma e o lado norte aguenta (contrafortes em 1820/1826).

export const RuinaScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    return (
      <>
        <WorldLabel pose={pose} point={[47, 1.5, COLOSSEUM_B + 4]} text="TERRENO MAIS MOLE" appear={vis(at(19), at(23))} offset={[0, 70]} accent="#ff5a5d" />
        <WorldLabel pose={pose} point={[PALACES[0], 30, PALACES[2]]} text="PALÁCIOS DE ROMA" appear={vis(at(26), at(31))} offset={[0, -60]} accent={PALETTE.warning} />
      </>
    );
  },
};
