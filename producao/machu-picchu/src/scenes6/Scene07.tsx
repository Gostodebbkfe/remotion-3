import { PALETTE } from "../theme";
import { Tag } from "../scenes/common";
import { Set07 } from "./Set07";
import { project6, useSceneClock6 } from "./common6";
import type { SceneModule6, SceneProps6 } from "./types6";

// Cena 7 · floresta (v6): "~1550: ADEUS" ancora na coluna que sai pelo caminho norte,
// "A FLORESTA COBRE" na mata que brota e "MUROS DE PÉ" nas ruínas do miolo (at17="floresta").

const Set = Set07;

const Overlay: React.FC<SceneProps6> = ({ scene }) => {
  const { pose, at, vis } = useSceneClock6(scene);
  const saida = project6(pose, [-9, 1.6, -13]);
  const mata = project6(pose, [-16, 4, 10]);
  const muros = project6(pose, [0, 3, -8]);
  return (
    <>
      {saida.visible ? <Tag x={saida.x} y={saida.y} text="~1550: ADEUS" appear={vis(at(7), at(15))} accent={PALETTE.warning} size={34} /> : null}
      {mata.visible ? <Tag x={mata.x} y={mata.y} text="A FLORESTA COBRE" appear={vis(at(17), at(24))} accent={PALETTE.info} size={30} /> : null}
      {muros.visible ? <Tag x={muros.x} y={muros.y} text="MUROS DE PÉ" appear={vis(at(24))} accent={PALETTE.positive} size={38} /> : null}
    </>
  );
};

export const Abandono6: SceneModule6 = { Set, Overlay };
