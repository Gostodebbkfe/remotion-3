import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { HEAD_Y } from "../components/Statue";
import { ScaleBar, useSceneClock, type SceneProps } from "./common";

// Cena 1 · gancho. A silhueta ciano surge no topo do morro enquanto a câmera sobe; a régua mostra a
// altura do Corcovado (710 m) e o rótulo "30 m" aponta para a estátua-fantasma.

export const GanchoScene = {
  Stage: () => null,
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const t30 = vis(at(6) - 2);
    const t710 = vis(at(14) - 2);
    return (
      <>
        <ScaleBar appear={t710} topLabel="710 m" bottomLabel="nível do mar" color={PALETTE.accent} />
        <WorldLabel pose={pose} point={[0, HEAD_Y + 0.4, 0]} text="30 m" appear={t30} offset={[130, -60]} accent={PALETTE.warning} size={46} />
        <WorldLabel pose={pose} point={[0, 19.9, 0]} text="Corcovado · 710 m" appear={t710} offset={[-40, 150]} accent={PALETTE.accent} size={34} />
      </>
    );
  },
};
