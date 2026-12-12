import { PALETTE } from "../theme";
import { Birds, DimLine, ScaleBar, ScreenTitle, Tag } from "../scenes/common";
import { Set01 } from "./Set01";
import { project6, useSceneClock6 } from "./common6";
import type { SceneModule6, SceneProps6 } from "./types6";

// Cena 1 · mitos (v6): maquete da cidade no set fechado; título, régua de altitude, os três mitos
// e as duas falhas geológicas cotadas no chão do platô.

const Set = Set01;

const Overlay: React.FC<SceneProps6> = ({ scene }) => {
  const { pose, at, vis } = useSceneClock6(scene);
  const f1 = project6(pose, [-7, 0.4, 10]);
  const f2 = project6(pose, [9, 0.4, -10]);
  return (
    <>
      <Birds appear={vis(at(3), at(20))} y={240} />
      <ScreenTitle appear={vis(at(0), at(6))} text="MACHU PICCHU" sub="2.430 m · Andes do Peru" y={300} />
      <ScaleBar appear={vis(at(2), at(12))} topLabel="2.430 M" bottomLabel="RIO −450 M" color={PALETTE.warning} top={620} height={460} />
      <Tag x={300} y={700} text="DEUSES?" appear={vis(at(4), at(7))} accent={PALETTE.negative} size={36} />
      <Tag x={560} y={620} text="GIGANTES?" appear={vis(at(6), at(9))} accent={PALETTE.negative} size={36} />
      <Tag x={790} y={700} text="ALIENS?" appear={vis(at(8), at(11))} accent={PALETTE.negative} size={36} />
      {f1.visible && f2.visible ? (
        <DimLine pose={pose} a={[-7, 0.4, 10]} b={[9, 0.4, -10]} text="2 FALHAS ATIVAS" appear={vis(at(10), at(16))} color={PALETTE.negative} />
      ) : null}
      <Tag x={540} y={980} text="E NENHUM MURO CAIU" appear={vis(at(18))} accent={PALETTE.positive} size={44} />
    </>
  );
};

export const Gancho6: SceneModule6 = { Set, Overlay };
