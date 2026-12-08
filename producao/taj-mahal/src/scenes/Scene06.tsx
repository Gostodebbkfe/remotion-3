import { PALETTE } from "../theme";
import { DimLine, useSceneClock, type SceneProps } from "./common";
import { Pin } from "./taj2d";
import { CROSS_Z, GARDEN, JAWAB, MOSQUE, TERRACE } from "../components/siteConstants";

// Cena 6 · como (4): o charbagh — quatro quadrantes cortados pelo espelho d'água; a mesquita de um lado e o jawab do outro,
// idênticos: a simetria vale mais que a função.

export const JardimScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    return (
      <>
        <DimLine pose={pose} a={[GARDEN.x0, TERRACE.top + 1, CROSS_Z]} b={[GARDEN.x1, TERRACE.top + 1, CROSS_Z]} text="300 m" appear={vis(at(4), at(12))} color={PALETTE.positive} />
        <Pin pose={pose} point={[0, TERRACE.top + 1.5, 120]} text="ESPELHO D'ÁGUA" appear={vis(at(9), at(13))} accent={PALETTE.accent} dx={90} dy={-40} />
        <Pin pose={pose} point={[MOSQUE.x, TERRACE.top + MOSQUE.h + 6, MOSQUE.z]} text="MESQUITA" appear={vis(at(14))} accent={PALETTE.warning} dx={-70} dy={-40} />
        <Pin pose={pose} point={[JAWAB.x, TERRACE.top + JAWAB.h + 6, JAWAB.z]} text="JAWAB" appear={vis(at(17))} accent={PALETTE.warning} dx={70} dy={-40} />
      </>
    );
  },
};
