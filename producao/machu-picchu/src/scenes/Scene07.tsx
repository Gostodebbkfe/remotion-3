import { PALETTE } from "../theme";
import { Tag, project, useSceneClock, type SceneProps } from "./common";
import type { SceneModule } from "./types";

// Cena 7 · floresta: o mito "perdida por acaso" respondido com a decisão de ~1550 — esvaziada
// de propósito; a floresta cobre e, ainda assim, encontra os muros de pé.

export const AbandonoScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const cidade = project([0, 20, -20], pose);
    const mata = project([0, 30, 120], pose);
    const muros = project([0, 12, -60], pose);
    return (
      <>
        {cidade.visible ? <Tag x={cidade.x} y={cidade.y} text="~1550: ADEUS" appear={vis(at(7), at(14))} accent={PALETTE.warning} size={34} /> : null}
        {mata.visible ? <Tag x={mata.x} y={mata.y} text="A FLORESTA COBRE" appear={vis(at(19), at(26))} accent={PALETTE.info} size={30} /> : null}
        {muros.visible ? <Tag x={muros.x} y={muros.y} text="MUROS DE PÉ" appear={vis(at(26))} accent={PALETTE.positive} size={38} /> : null}
      </>
    );
  },
};
