import { PALETTE } from "../theme";
import { ScaleBar, ScreenTitle, Tag, useSceneClock, type SceneProps } from "./common";
import type { SceneModule } from "./types";

// Cena 1 · mitos: título de abertura, régua de altitude e os três mitos flutuando sobre o monumento
// construído — cada lenda aparece e some com a narração; fecha no contraste "nenhum muro caiu".

export const GanchoScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { at, vis } = useSceneClock(scene);
    return (
      <>
        <ScreenTitle appear={vis(at(0), at(6))} text="MACHU PICCHU" sub="2.430 m · Andes do Peru" y={300} />
        <ScaleBar appear={vis(at(2), at(12))} topLabel="2.430 M" bottomLabel="RIO −450 M" color={PALETTE.warning} />
        <Tag x={300} y={700} text="DEUSES?" appear={vis(at(4), at(7))} accent={PALETTE.negative} size={36} />
        <Tag x={560} y={620} text="GIGANTES?" appear={vis(at(6), at(9))} accent={PALETTE.negative} size={36} />
        <Tag x={790} y={700} text="ALIENS?" appear={vis(at(8), at(11))} accent={PALETTE.negative} size={36} />
        <Tag x={540} y={980} text="E NENHUM MURO CAIU" appear={vis(at(18))} accent={PALETTE.positive} size={44} />
      </>
    );
  },
};
