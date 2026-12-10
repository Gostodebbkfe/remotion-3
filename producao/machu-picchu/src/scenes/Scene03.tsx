import { PALETTE } from "../theme";
import { DimLine, InfoPanel, Tag, project, useSceneClock, type SceneProps } from "./common";
import type { SceneModule } from "./types";

// Cena 3 · subsolo: ficha com as quatro camadas do testemunho (acendem junto com cut.layers),
// cota vertical de 10 m ao lado do corte e o dreno de cascalho nomeado.

const X = 150;
const Z = -20;

export const SubsoloScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const dreno = project([X + 22, -4.6, Z + 40], pose);
    return (
      <>
        <InfoPanel
          x={90}
          y={860}
          width={420}
          title="O QUE NINGUÉM VÊ"
          opacity={vis(at(8))}
          rows={[
            { label: "solo fértil · 1,4 m", on: vis(at(16)) > 0.5, accent: PALETTE.soil },
            { label: "areia · 2,0 m", on: vis(at(17)) > 0.5, accent: PALETTE.sand },
            { label: "cascalho · 2,6 m", on: vis(at(18)) > 0.5, accent: PALETTE.gravel },
            { label: "lascas de granito · 4 m", on: vis(at(19)) > 0.5, accent: PALETTE.chips },
          ]}
        />
        <DimLine pose={pose} a={[X + 22, 0, Z]} b={[X + 22, -10, Z]} text="10 m" appear={vis(at(10), at(24))} color={PALETTE.warning} />
        {dreno.visible ? <Tag x={dreno.x} y={dreno.y} text="DRENO DE CASCALHO" appear={vis(at(10), at(22))} accent={PALETTE.accent} size={26} /> : null}
      </>
    );
  },
};
