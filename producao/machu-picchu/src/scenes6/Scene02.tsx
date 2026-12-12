import { PALETTE } from "../theme";
import { Tag } from "../scenes/common";
import { Set02 } from "./Set02";
import { project6, useSceneClock6 } from "./common6";
import type { SceneModule6, SceneProps6 } from "./types6";

// Cena 2 · mãos humanas (v6): quatro zonas do set, cada etiqueta nasce com a palavra da etapa.
// at(26)="trilha", at(34)="cem passos", at(40)="rampas", at(49)="terraços".

const Set = Set02;

const Overlay: React.FC<SceneProps6> = ({ scene }) => {
  const { pose, at, vis } = useSceneClock6(scene);
  const trilha = project6(pose, [-13, 3, 2]);
  const pedreira = project6(pose, [1, 5, -6]);
  const rampas = project6(pose, [13, 5, 0]);
  const topo = project6(pose, [19, 6, -2]);
  return (
    <>
      {trilha.visible ? <Tag x={trilha.x} y={trilha.y} text="1 · TRILHA DO RIO" appear={vis(at(25), at(32))} accent={PALETTE.info} size={26} /> : null}
      {pedreira.visible ? <Tag x={pedreira.x} y={pedreira.y} text="2 · PEDREIRA" appear={vis(at(34), at(40))} accent={PALETTE.info} size={26} /> : null}
      {rampas.visible ? <Tag x={rampas.x} y={rampas.y} text="3 · RAMPAS" appear={vis(at(41), at(46))} accent={PALETTE.info} size={26} /> : null}
      {topo.visible ? <Tag x={topo.x} y={topo.y} text="4 · TERRAÇOS" appear={vis(at(47))} accent={PALETTE.positive} size={28} /> : null}
    </>
  );
};

export const Pachacuti6: SceneModule6 = { Set, Overlay };
