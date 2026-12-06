import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { useSceneClock, type SceneProps } from "./common";

// Cena 6 · andaimes sobre o abismo: a câmera inclina para o vale ("700 m"); a janela da casinha do
// mestre de obras acende; a casca de concreto cresce da cabeça para os pés e os andaimes saem.

export const AndaimesScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const a700 = vis(at(8) - 2, at(14) + 4);
    const aMestre = vis(at(11) - 2, at(23) - 2);
    const aCabeca = vis(at(23) - 2);
    return (
      <>
        <WorldLabel pose={pose} point={[4.6, 12.5, 4.2]} text="700 m" appear={a700} offset={[40, -80]} accent={PALETTE.warning} size={48} />
        <WorldLabel pose={pose} point={[-1.9, 20.75, 1.15]} text="MESTRE DE OBRAS" appear={aMestre} offset={[-200, -60]} accent={PALETTE.info} size={30} />
        <WorldLabel pose={pose} point={[0, 30.6, 0]} text="CABEÇA PRIMEIRO · 1930" appear={aCabeca} offset={[0, -120]} accent={PALETTE.positive} size={32} />
      </>
    );
  },
};
