import { PALETTE } from "../theme";
import { ScreenTitle, Tag, cardIn, cardOut } from "../scenes/common";
import { Set08 } from "./Set08";
import { project6, useSceneClock6 } from "./common6";
import type { SceneModule6, SceneProps6 } from "./types6";

// Cena 8 · verdade (v6): guias e turistas etiquetados na chegada (at5="guias"), o cartão
// PATRIMÔNIO · 1983 (at8) e o fecho "não foi magia · foi engenharia" sobre o fantasma da cidade.

const Set = Set08;

const Overlay: React.FC<SceneProps6> = ({ scene }) => {
  const { pose, at, vis, local } = useSceneClock6(scene);
  const grupo = project6(pose, [-2, 2.2, 8]);
  const cartao = cardIn(local, at(8) - scene.startFrame, 10) * cardOut(local, scene.durationInFrames - 26, 10);
  return (
    <>
      {grupo.visible ? <Tag x={grupo.x} y={grupo.y - 60} text="1911 · GUIAS LOCAIS" appear={vis(at(5), at(11))} accent={PALETTE.info} size={30} /> : null}
      <Tag x={540} y={700} text="PATRIMÔNIO · 1983" appear={cartao} accent={PALETTE.positive} size={36} />
      <ScreenTitle appear={vis(at(13), scene.startFrame + scene.durationInFrames - 4)} text="MACHU PICCHU" sub="nunca foi magia · foi engenharia" y={1080} />
    </>
  );
};

export const Hoje6: SceneModule6 = { Set, Overlay };
