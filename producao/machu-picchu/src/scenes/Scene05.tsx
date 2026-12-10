import { PALETTE } from "../theme";
import { Tag, project, useSceneClock, type SceneProps } from "./common";
import type { SceneModule } from "./types";

// Cena 5 · encaixe: o mito "argamassa secreta" respondido no muro em close — sem cola, blocos
// polidos; no sismo, a pilula grande narra o dance-and-reset da alvenaria seca.

export const PedrasScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const muro = project([-40, 8, -55], pose);
    return (
      <>
        {muro.visible ? <Tag x={muro.x} y={muro.y - 90} text="SEM COLA" appear={vis(at(4), at(9))} accent={PALETTE.positive} size={36} /> : null}
        {muro.visible ? <Tag x={muro.x} y={muro.y + 60} text="ENCAIXE POLIDO" appear={vis(at(7), at(14))} accent={PALETTE.info} size={28} /> : null}
        <Tag x={540} y={900} text="OS MUROS DANÇAM" appear={vis(at(16), at(21))} accent={PALETTE.warning} size={44} />
        <Tag x={540} y={900} text="E REASSENTAM" appear={vis(at(21))} accent={PALETTE.positive} size={44} />
      </>
    );
  },
};
