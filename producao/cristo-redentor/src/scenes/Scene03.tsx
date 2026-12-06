import { track } from "../data/scenes";
import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { DimLine, useSceneClock, type SceneProps } from "./common";
import { FEET_Y, SHOULDER_Y } from "../components/Statue";

// Cena 3 · o projeto. A silhueta "original" (cruz, globo, coração) se desfaz e a de braços abertos
// toma o lugar; a cota de 28 m aparece sob os braços.

export const ProjetoScene = {
  Stage: () => null,
  Overlay: ({ scene }: SceneProps) => {
    const { frame, pose, at, vis } = useSceneClock(scene);
    const originalOpacity = track("ghostOriginal.opacity", frame);
    const aOriginal = vis(at(13) - 4, at(21) + 12) * originalOpacity;
    const aCruz = vis(at(15) - 2, at(18) + 10) * originalOpacity;
    const aGlobo = vis(at(16) - 2, at(18) + 10) * originalOpacity;
    const a28 = vis(at(31) - 2);
    return (
      <>
        <WorldLabel pose={pose} point={[0, FEET_Y + 7.9, 0]} text="PROJETO ORIGINAL" appear={aOriginal} offset={[0, -150]} accent={PALETTE.info} size={32} />
        <WorldLabel pose={pose} point={[3.55, FEET_Y + 6.9, 0]} text="cruz" appear={aCruz} offset={[150, -50]} accent={PALETTE.warning} size={30} />
        <WorldLabel pose={pose} point={[-3.55, FEET_Y + 5.5, 0]} text="globo" appear={aGlobo} offset={[-150, -20]} accent={PALETTE.warning} size={30} />
        <DimLine pose={pose} a={[-3.75, SHOULDER_Y - 0.9, 0]} b={[3.75, SHOULDER_Y - 0.9, 0]} text="28 m" appear={a28} color={PALETTE.warning} offset={[0, 90]} />
      </>
    );
  },
};
