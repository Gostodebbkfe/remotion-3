import { PALETTE } from "../theme";
import { DimLine, Tag } from "../scenes/common";
import { Set06 } from "./Set06";
import { project6, useSceneClock6 } from "./common6";
import type { SceneModule6, SceneProps6 } from "./types6";

// Cena 6 · água (v6): nascente etiquetada na casa do norte, DimLine com a cota do canal
// (749 m · 3%) acompanhando o desenho e "16 FONTES" no pé da escadaria (at23="dezesseis").

const Set = Set06;

const Overlay: React.FC<SceneProps6> = ({ scene }) => {
  const { pose, at, vis } = useSceneClock6(scene);
  const nascente = project6(pose, [-6, 3.4, -20]);
  const pe = project6(pose, [0, 0.4, -14]);
  return (
    <>
      {nascente.visible ? <Tag x={nascente.x} y={nascente.y} text="NASCENTE" appear={vis(at(8), at(14))} accent={PALETTE.info} size={30} /> : null}
      <DimLine pose={pose} a={[-6, 0.6, -18]} b={[0, 0.5, 15]} text="749 M · 3%" appear={vis(at(12), at(26))} color={PALETTE.accent} />
      {pe.visible ? <Tag x={pe.x} y={pe.y} text="16 FONTES" appear={vis(at(23))} accent={PALETTE.positive} size={34} /> : null}
    </>
  );
};

export const Agua6: SceneModule6 = { Set, Overlay };
