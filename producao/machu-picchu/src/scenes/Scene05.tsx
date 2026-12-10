import { PALETTE } from "../theme";
import { DimLine, InfoPanel, Tag, project, useSceneClock, type SceneProps } from "./common";
import type { SceneModule } from "./types";

// Cena 5 · pedras: ficha anti-sismo (trapezoidais, sem argamassa, inclinação, dança), cota do
// bloco trapezoidal no muro-demo e o tag "SEM ARGAMASSA" sobre o muro em close.

export const PedrasScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const muro = project([-40, 4, -55], pose);
    return (
      <>
        <InfoPanel
          x={90}
          y={860}
          width={420}
          title="PEDRA SOBRE PEDRA"
          opacity={vis(at(4))}
          rows={[
            { label: "trapezoidais, p/ dentro", on: vis(at(6)) > 0.5, accent: PALETTE.info },
            { label: "sem argamassa", on: vis(at(13)) > 0.5, accent: PALETTE.warning },
            { label: "a terra treme…", on: vis(at(22), at(28)) > 0.5, accent: PALETTE.negative },
            { label: "…dançam e reassentam", on: vis(at(25)) > 0.5, accent: PALETTE.positive },
          ]}
        />
        <DimLine pose={pose} a={[-46, 1, -55]} b={[-34, 1, -55]} text="trapézio" appear={vis(at(13), at(21))} color={PALETTE.warning} />
        {muro.visible ? <Tag x={muro.x} y={muro.y} text="SEM ARGAMASSA" appear={vis(at(13), at(21))} accent={PALETTE.warning} size={28} /> : null}
      </>
    );
  },
};
