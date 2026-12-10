import { PALETTE } from "../theme";
import { DimLine, InfoPanel, Tag, project, useSceneClock, type SceneProps } from "./common";
import { TERRACES_S } from "../components/siteConstants";
import type { SceneModule } from "./types";

// Cena 4 · terraços: a mesma pilha de camadas virada "galeria filtrante", cota do setor agrícola
// sul e a seta da água filtrando para baixo no testemunho.

export const TerracosScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const agua = project([172, -1, -20], pose);
    return (
      <>
        <InfoPanel
          x={90}
          y={860}
          width={420}
          title="TERRAÇO = GALERIA FILTRANTE"
          opacity={vis(at(4), at(28))}
          rows={[
            { label: "pedra > cascalho", on: vis(at(6), at(28)) > 0.5, accent: PALETTE.gravel },
            { label: "cascalho > areia", on: vis(at(9), at(28)) > 0.5, accent: PALETTE.sand },
            { label: "areia > solo", on: vis(at(12), at(28)) > 0.5, accent: PALETTE.soil },
            { label: "sem encharcar, sem deslizar", on: vis(at(20), at(28)) > 0.5, accent: PALETTE.positive },
          ]}
        />
        <DimLine pose={pose} a={[-70, 0.5, TERRACES_S.z0]} b={[-70, 0.5, TERRACES_S.z1]} text="setor agrícola" appear={vis(at(2), at(14))} color={PALETTE.positive} />
        {agua.visible ? <Tag x={agua.x} y={agua.y} text="ÁGUA FILTRA ↓" appear={vis(at(17), at(26))} accent={PALETTE.accent} size={28} /> : null}
      </>
    );
  },
};
