import { PALETTE } from "../theme";
import { ScreenTitle, Tag, project, useSceneClock, type SceneProps } from "./common";
import type { SceneModule } from "./types";

// Cena 8 · verdade: 1911 com guias locais, UNESCO 1983 e a vista explodida final —
// o fecho do arco de mitos: "não foi magia, foi a montanha bem construída".

export const HojeScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const subsolo = project([95, 0, -20], pose);
    return (
      <>
        <Tag x={540} y={760} text="GUIAS LOCAIS SABIAM" appear={vis(at(3), at(10))} accent={PALETTE.info} size={32} />
        {subsolo.visible ? <Tag x={subsolo.x} y={subsolo.y} text="60% NO SUBSOLO" appear={vis(at(18), at(24))} accent={PALETTE.info} size={30} /> : null}
        <ScreenTitle appear={vis(at(25))} text="MACHU PICCHU" sub="não foi magia · foi engenharia" y={300} />
      </>
    );
  },
};
