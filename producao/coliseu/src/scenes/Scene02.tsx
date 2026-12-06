import { PALETTE } from "../theme";
import { DimLine, LocationCard, useSceneClock, type SceneProps } from "./common";
import { WorldLabel } from "../components/WorldLabel";
import { FOUNDATION_A, FOUNDATION_B, FOUNDATION_DEPTH } from "../components/siteConstants";

// Cena 2 · o lago de Nero: a bacia drena, o leito de argila aparece e o anel de concreto de 12 m é despejado (solo
// translúcido). Cota "12 m" na seção sul do anel; ficha de lugar; rótulo na Domus Aurea.

export const LagoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const card = vis(at(0), at(8));
    const dims = vis(at(14));
    return (
      <>
        <LocationCard label="ROMA" sub="vale entre o Palatino, o Esquilino e o Célio" opacity={card} y={380} />
        <WorldLabel pose={pose} point={[-80, 18, -150]} text="DOMUS AUREA" appear={vis(at(1), at(9))} offset={[0, -70]} accent={PALETTE.warning} />
        <DimLine pose={pose} a={[FOUNDATION_A * 0.72, -FOUNDATION_DEPTH, FOUNDATION_B * 0.69]} b={[FOUNDATION_A * 0.72, 0, FOUNDATION_B * 0.69]} text="12 m" appear={dims} offset={[70, 0]} />
        <WorldLabel pose={pose} point={[0, -6, FOUNDATION_B]} text="ANEL DE CONCRETO" appear={vis(at(16))} offset={[0, 40]} accent="#9a9283" />
      </>
    );
  },
};
