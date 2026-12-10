import { PALETTE } from "../theme";
import { Tag, project, useSceneClock, type SceneProps } from "./common";
import { QUARRY } from "../components/siteConstants";
import type { SceneModule } from "./types";

// Cena 2 · a subida: cada etapa é MOSTRADA em 3D (câmera close por etapa: trilha com carregadores,
// pedreira, rampas, terraços-plataforma, cidade no topo). A camada 2D só etiqueta a etapa visível.

export const PachacutiScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const trilha = project([225, -60, 10], pose);
    const pedreira = project([QUARRY[0], 12, QUARRY[1]], pose);
    const rampas = project([180, -38, 20], pose);
    const plataformas = project([0, 0, 150], pose);
    const topo = project([45, 6, -70], pose);
    return (
      <>
        {trilha.visible ? <Tag x={trilha.x} y={trilha.y} text="1 · TRILHA DO RIO" appear={vis(at(2.4), at(7.4))} accent={PALETTE.info} size={26} /> : null}
        {pedreira.visible ? <Tag x={pedreira.x} y={pedreira.y} text="2 · PEDREIRA" appear={vis(at(7.5), at(8.45))} accent={PALETTE.info} size={26} /> : null}
        {rampas.visible ? <Tag x={rampas.x} y={rampas.y} text="3 · RAMPAS" appear={vis(at(8.5), at(8.98))} accent={PALETTE.info} size={26} /> : null}
        {plataformas.visible ? <Tag x={plataformas.x} y={plataformas.y} text="4 · TERRAÇOS-PLATAFORMA" appear={vis(at(9.0), at(10.25))} accent={PALETTE.info} size={26} /> : null}
        {topo.visible ? <Tag x={topo.x} y={topo.y} text="5 · CIDADE NO TOPO" appear={vis(at(10.3))} accent={PALETTE.positive} size={28} /> : null}
      </>
    );
  },
};
