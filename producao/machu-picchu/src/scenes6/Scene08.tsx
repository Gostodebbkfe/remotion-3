import { Birds, ScreenTitle } from "../scenes/common";
import { Set08 } from "./Set08";
import { useSceneClock6 } from "./common6";
import type { SceneModule6, SceneProps6 } from "./types6";

// Cena 8 · verdade (v6): guias e turistas etiquetados na chegada (at5="guias"), o cartão
// PATRIMÔNIO · 1983 (at8) e o fecho "não foi magia · foi engenharia" sobre o fantasma da cidade.

const Set = Set08;

const Overlay: React.FC<SceneProps6> = ({ scene }) => {
  const { at, vis } = useSceneClock6(scene);
  return (
    <>
      <Birds appear={vis(at(2), at(16))} y={230} />
      <ScreenTitle appear={vis(at(13), scene.startFrame + scene.durationInFrames - 4)} text="MACHU PICCHU" sub="nunca foi magia · foi engenharia" y={1080} />
    </>
  );
};

export const Hoje6: SceneModule6 = { Set, Overlay };
