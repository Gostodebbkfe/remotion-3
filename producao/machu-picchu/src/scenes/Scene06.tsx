import { PALETTE } from "../theme";
import { DimLine, InfoPanel, Tag, project, useSceneClock, type SceneProps } from "./common";
import { CANAL_X, FOUNTAINS, SPRING } from "../components/siteConstants";
import type { SceneModule } from "./types";

// Cena 6 · água: ficha da hidráulica, cota do canal (nascente > 1ª fonte) e o tag da fonte do
// imperador sobre a escadaria 3D.

export const AguaScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const primeira = project([FOUNTAINS.x, 2, FOUNTAINS.z0], pose);
    return (
      <>
        <InfoPanel
          x={90}
          y={860}
          width={420}
          title="HIDRÁULICA POR GRAVIDADE"
          opacity={vis(at(1))}
          rows={[
            { label: "nascente na encosta N", on: vis(at(1)) > 0.5, accent: PALETTE.pool },
            { label: "canal 749 m · 3%", on: vis(at(3)) > 0.5, accent: PALETTE.accent },
            { label: "16 fontes em escada", on: vis(at(9)) > 0.5, accent: PALETTE.pool },
            { label: "129 drenos urbanos", on: vis(at(18)) > 0.5, accent: PALETTE.positive },
          ]}
        />
        <DimLine pose={pose} a={[CANAL_X, 1, SPRING[2]]} b={[CANAL_X, 1, FOUNTAINS.z0]} text="749 m reais" appear={vis(at(3), at(9))} color={PALETTE.accent} />
        {primeira.visible ? <Tag x={primeira.x} y={primeira.y} text="A 1ª: O IMPERADOR" appear={vis(at(9), at(17))} accent={PALETTE.gold} size={28} /> : null}
      </>
    );
  },
};
