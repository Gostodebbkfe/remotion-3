import { PALETTE } from "../theme";
import { DimLine, Tag, project, useSceneClock, type SceneProps } from "./common";
import { SPRING } from "../components/siteConstants";
import type { SceneModule } from "./types";

// Cena 6 · água: o mito "água por milagre" respondido pela hidráulica — nascente etiquetada,
// cota do canal em DimLine e a escadaria de fontes no fecho.

export const AguaScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const nascente = project([SPRING[0], SPRING[1] + 6, SPRING[2]], pose);
    const fontes = project([-25, 4, -10], pose);
    return (
      <>
        {nascente.visible ? <Tag x={nascente.x} y={nascente.y} text="NASCENTE" appear={vis(at(8), at(14))} accent={PALETTE.info} size={30} /> : null}
        <DimLine pose={pose} a={[SPRING[0], SPRING[1], SPRING[2]]} b={[-25, 2, -70]} text="749 M · 3%" appear={vis(at(12), at(26))} color={PALETTE.accent} />
        {fontes.visible ? <Tag x={fontes.x} y={fontes.y} text="16 FONTES" appear={vis(at(28))} accent={PALETTE.positive} size={34} /> : null}
      </>
    );
  },
};
