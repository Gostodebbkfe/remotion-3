import { PALETTE } from "../theme";
import { DimLine, InfoPanel, Tag, project, useSceneClock, type SceneProps } from "./common";
import { CITY, WALL_H } from "../components/siteConstants";
import type { SceneModule } from "./types";

// Cena 2 · Pachacuti: ficha da ordem real, a rota Cusco–selva nomeada sobre o tracejado 3D e a
// cota da largura da crista urbana quando a cidade "nasce".

export const PachacutiScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const rota = project([-120, 6, -84], pose);
    return (
      <>
        <InfoPanel
          x={90}
          y={860}
          width={400}
          title="ORDEM DE PACHACUTI"
          opacity={vis(at(1), at(29))}
          rows={[
            { label: "~1450 · nono inca", on: vis(at(1), at(29)) > 0.5 },
            { label: "crista entre dois picos", on: vis(at(5), at(29)) > 0.5 },
            { label: "retiro real + santuário", on: vis(at(13), at(29)) > 0.5, accent: PALETTE.positive },
          ]}
        />
        {rota.visible ? <Tag x={rota.x} y={rota.y} text="ROTA CUSCO–SELVA" appear={vis(at(7), at(16))} accent={PALETTE.warning} size={28} /> : null}
        <DimLine pose={pose} a={[CITY.x0, WALL_H, -20]} b={[CITY.x1, WALL_H, -20]} text="~180 m de crista" appear={vis(at(20), at(29))} color={PALETTE.accent} />
      </>
    );
  },
};
