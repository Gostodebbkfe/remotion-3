import { PALETTE } from "../theme";
import { ScaleBar, ScreenTitle, Tag, project, useSceneClock, type SceneProps } from "./common";
import { HUAYNA, MACHU_MTN } from "../components/siteConstants";
import type { SceneModule } from "./types";

// Cena 1 · gancho: título de abertura, régua de altitude (rio > platô > picos), a falha nomeada
// no momento em que a narração diz "duas falhas" e o "COMO?" que fecha a pergunta do gancho.

export const GanchoScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const huayna = project([HUAYNA.x, HUAYNA.y + 20, HUAYNA.z], pose);
    const machu = project([MACHU_MTN.x, MACHU_MTN.y + 20, MACHU_MTN.z], pose);
    const falha = project([-60, 3, -40], pose);
    return (
      <>
        <ScreenTitle appear={vis(at(0), at(6))} text="MACHU PICCHU" sub="2.430 m · Andes do Peru" y={300} />
        <ScaleBar appear={vis(at(2), at(14))} topLabel="2.430 M" bottomLabel="RIO −450 M" color={PALETTE.warning} />
        {huayna.visible ? <Tag x={huayna.x} y={huayna.y} text="HUAYNA PICCHU" appear={vis(at(12), at(19))} accent={PALETTE.info} size={26} /> : null}
        {machu.visible ? <Tag x={machu.x} y={machu.y} text="MACHU PICCHU (montanha)" appear={vis(at(14), at(21))} accent={PALETTE.info} size={26} /> : null}
        {falha.visible ? <Tag x={falha.x} y={falha.y} text="FALHA GEOLÓGICA" appear={vis(at(6), at(16))} accent={PALETTE.negative} size={28} /> : null}
        <Tag x={540} y={980} text="COMO?" appear={vis(at(28))} accent={PALETTE.warning} size={64} />
      </>
    );
  },
};
