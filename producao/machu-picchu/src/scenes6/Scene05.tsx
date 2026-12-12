import { PALETTE } from "../theme";
import { Tag } from "../scenes/common";
import { Set05 } from "./Set05";
import { project6, useSceneClock6 } from "./common6";
import type { SceneModule6, SceneProps6 } from "./types6";

// Cena 5 · encaixe (v6): o painel poligonal fecha o quadro; etiquetas ancoradas no próprio muro e
// as duas pílulas do sismo centralizadas (at16="dançam", at21 é o reassentamento).

const Set = Set05;

const Overlay: React.FC<SceneProps6> = ({ scene }) => {
  const { pose, at, vis } = useSceneClock6(scene);
  const topo = project6(pose, [0, 7.9, 0]);
  const junta = project6(pose, [-4, 3.4, 1.4]);
  return (
    <>
      {topo.visible ? <Tag x={topo.x} y={topo.y - 70} text="SEM COLA" appear={vis(at(4), at(9))} accent={PALETTE.positive} size={36} /> : null}
      {junta.visible ? <Tag x={junta.x} y={junta.y + 40} text="ENCAIXE POLIDO" appear={vis(at(7), at(14))} accent={PALETTE.info} size={28} /> : null}
      <Tag x={540} y={1000} text="OS MUROS DANÇAM" appear={vis(at(16), at(21))} accent={PALETTE.warning} size={44} />
      <Tag x={540} y={1000} text="E REASSENTAM" appear={vis(at(21))} accent={PALETTE.positive} size={44} />
    </>
  );
};

export const Pedras6: SceneModule6 = { Set, Overlay };
