import { PALETTE } from "../theme";
import { InfoPanel, Tag, project, useSceneClock, type SceneProps } from "./common";
import type { SceneModule } from "./types";

// Cena 3 · subsolo: o mito "magia segurando os muros" respondido com o testemunho do corte —
// painel das camadas-filtro no momento em que a narração abre o subsolo, e a contagem de drenos.

export const SubsoloScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const corte = project([80, 0, -20], pose);
    const dreno = project([-40, -4, -20], pose);
    return (
      <>
        {corte.visible ? <Tag x={corte.x} y={corte.y} text="60% DA OBRA" appear={vis(at(10), at(20))} accent={PALETTE.positive} size={36} /> : null}
        <InfoPanel
          x={60}
          y={860}
          width={430}
          title="O QUE NINGUÉM VÊ"
          opacity={vis(at(9), at(26))}
          rows={[
            { label: "solo fértil · 1,4 m", on: vis(at(16)) > 0.5, accent: PALETTE.soil },
            { label: "areia · 2,0 m", on: vis(at(18)) > 0.5, accent: PALETTE.sand },
            { label: "cascalho · 2,6 m", on: vis(at(19)) > 0.5, accent: PALETTE.gravel },
            { label: "lascas de granito · 4 m", on: vis(at(20)) > 0.5, accent: PALETTE.chips },
          ]}
        />
        {dreno.visible ? <Tag x={dreno.x} y={dreno.y} text="129 DRENOS" appear={vis(at(23))} accent={PALETTE.info} size={32} /> : null}
      </>
    );
  },
};
