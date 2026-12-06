import { track } from "../data/scenes";
import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { DimLine, useSceneClock, type SceneProps } from "./common";

// Cena 4 · a base estreita e a solução estrutural. O corte do morro revela a fundação fincada na
// rocha e o esqueleto de concreto armado subindo; cotas de 15 m (platô) e das fundações.

export const EstruturaScene = {
  Stage: () => null,
  Overlay: ({ scene }: SceneProps) => {
    const { frame, pose, at, vis } = useSceneClock(scene);
    const cut = track("cut.reveal", frame);
    const spine = track("skeleton.spine", frame);
    const aVazio = vis(at(7) - 2, at(12) + 10);
    const a15 = vis(at(13) - 2) * cut;
    const aHeitor = vis(at(20) - 2, at(26) + 40);
    const aEsqueleto = vis(at(29) - 2) * spine;
    const aRocha = vis(at(32) - 2) * cut;
    return (
      <>
        <WorldLabel pose={pose} point={[0, 21.5, 0]} text="VAZIO" appear={aVazio} offset={[170, -40]} accent={PALETTE.negative} size={36} />
        <DimLine pose={pose} a={[-2, 20.2, 0]} b={[2, 20.2, 0]} text="≈15 m" appear={a15} color={PALETTE.warning} offset={[0, -70]} />
        <WorldLabel pose={pose} point={[0, 24, 0]} text="Heitor da Silva Costa" appear={aHeitor} offset={[0, -230]} accent={PALETTE.info} size={32} />
        <WorldLabel pose={pose} point={[0, 21.6, 0]} text="esqueleto" appear={aEsqueleto} offset={[-190, 60]} accent={PALETTE.positive} size={32} />
        <WorldLabel pose={pose} point={[0, 19.3, 0]} text="fincado na rocha" appear={aRocha} offset={[-200, 90]} accent={PALETTE.positive} size={30} />
      </>
    );
  },
};
