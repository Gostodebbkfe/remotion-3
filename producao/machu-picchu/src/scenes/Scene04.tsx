import { PALETTE } from "../theme";
import { InfoPanel, Tag, project, useSceneClock, type SceneProps } from "./common";
import type { SceneModule } from "./types";

// Cena 4 · terraços: o mito "só plantio" respondido com a hidráulica de encosta —
// painel do terraço-filtro enquanto a chuva atravessa as camadas, e a contagem final.

export const TerracosScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const filtro = project([0, 2, 150], pose);
    const total = project([0, 6, 200], pose);
    return (
      <>
        {filtro.visible ? <Tag x={filtro.x} y={filtro.y} text="CAMADAS-FILTRO" appear={vis(at(13), at(22))} accent={PALETTE.info} size={30} /> : null}
        <InfoPanel
          x={620}
          y={860}
          width={400}
          title="TERRAÇO = FILTRO"
          opacity={vis(at(13), at(25))}
          rows={[
            { label: "pedra > cascalho", on: vis(at(16)) > 0.5 },
            { label: "cascalho > areia", on: vis(at(17)) > 0.5 },
            { label: "areia > solo", on: vis(at(19)) > 0.5 },
            { label: "sem encharcar, sem deslizar", on: vis(at(20)) > 0.5, accent: PALETTE.positive },
          ]}
        />
        {total.visible ? <Tag x={total.x} y={total.y} text="~700 TERRAÇOS" appear={vis(at(25))} accent={PALETTE.positive} size={36} /> : null}
      </>
    );
  },
};
