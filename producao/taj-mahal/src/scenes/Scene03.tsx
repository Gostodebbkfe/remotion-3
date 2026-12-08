import { PALETTE } from "../theme";
import { DimLine, useSceneClock, type SceneProps } from "./common";
import { Pin } from "./taj2d";
import { PLINTH, TERRACE, WELLS } from "../components/siteConstants";

// Cena 3 · como (1): o solo da margem em corte — os poços descem até a camada firme, enchem-se de pedra e cal; o terraço
// de arenito sobe sobre a margem; o pedestal de mármore por cima. Pinos nomeiam cada peça; cotas dão a escala.

export const FundacaoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const wx = ((WELLS.nx - 1) / 2) * WELLS.dx;
    return (
      <>
        <Pin pose={pose} point={[wx + 3, 1, -96]} text="POÇOS DE ALVENARIA" appear={vis(at(8), at(17))} accent={PALETTE.warning} dx={-240} dy={-110} />
        <Pin pose={pose} point={[-wx - 3, WELLS.bottom + 1, -60]} text="CAMADA FIRME" appear={vis(at(11), at(17))} accent={PALETTE.warning} dx={200} dy={60} />
        <Pin pose={pose} point={[TERRACE.x1 - 2, TERRACE.top, 0]} text="TERRAÇO DE ARENITO" appear={vis(at(18), at(25))} accent={PALETTE.info} dx={-60} dy={-50} />
        <DimLine pose={pose} a={[TERRACE.x0, TERRACE.top + 1, -100]} b={[TERRACE.x1, TERRACE.top + 1, -100]} text="300 m" appear={vis(at(20), at(25))} color={PALETTE.info} />
        <Pin pose={pose} point={[PLINTH.half - 2, PLINTH.top, -14]} text="PEDESTAL DE MÁRMORE" appear={vis(at(26))} accent={PALETTE.positive} dx={-60} dy={-70} />
        <DimLine pose={pose} a={[-PLINTH.half, PLINTH.top + 1, -12]} b={[PLINTH.half, PLINTH.top + 1, -12]} text="95 m" appear={vis(at(27))} color={PALETTE.positive} />
      </>
    );
  },
};
