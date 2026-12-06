import { track } from "../data/scenes";
import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { ScreenTitle, useSceneClock, type SceneProps } from "./common";
import { FEET_Y, HAND_X, HEAD_Y, SHOULDER_Y } from "../components/Statue";

// Cena 7 · a tempestade de 2014. Céu escurece, chuva, raios acertam a cabeça e a mão direita;
// a lasca cai. Depois, os para-raios (ponta das mãos + coroa na cabeça) e os alpinistas descem
// para trocar a pedra. Tudo esquemático.

export const TempestadeScene = {
  Stage: () => null,
  Overlay: ({ scene }: SceneProps) => {
    const { frame, pose, at, vis } = useSceneClock(scene);
    const storm = track("storm.cover", frame);
    const chip = track("chip.fall", frame);
    const rods = track("rods.install", frame);
    const desc = track("alpinists.descend", frame);
    const a6 = vis(at(11) - 2, at(13) + 10);
    const a2014 = vis(at(16) - 2, at(18) + 10);
    const aDireita = vis(at(23) - 2, at(27) + 6) * storm;
    const aRods = vis(at(27) - 2) * rods;
    const aAlp = vis(at(29) - 2) * desc;
    const aTroca = vis(at(30) - 2) * desc;
    return (
      <>
        <ScreenTitle appear={a6} text="≈6 RAIOS POR ANO" sub="média no monumento (INPE)" y={380} color={PALETTE.warning} />
        <WorldLabel pose={pose} point={[0, HEAD_Y + 0.5, 0]} text="2014" appear={a2014} offset={[-170, -40]} accent={PALETTE.negative} size={48} />
        <WorldLabel pose={pose} point={[HAND_X + 0.1, SHOULDER_Y - 1.1, 0]} text="quebrou 2 dedos" appear={aDireita} offset={[170, 30]} accent={PALETTE.negative} size={30} />
        <WorldLabel pose={pose} point={[HAND_X, FEET_Y + 4.55, 0]} text="lasca" appear={chip > 0.01 ? Math.min(1, chip * 6) * (1 - Math.min(1, chip * 1.1)) : 0} offset={[-150, 90]} accent={PALETTE.negative} size={28} />
        <WorldLabel pose={pose} point={[0, HEAD_Y + 0.6, 0]} text="PARA-RAIOS" appear={aRods} offset={[0, -210]} accent={PALETTE.positive} size={38} />
        <WorldLabel pose={pose} point={[HAND_X, FEET_Y + 4.6, 0]} text="nas pontas dos dedos" appear={aRods} offset={[180, 20]} accent={PALETTE.positive} size={28} />
        <WorldLabel pose={pose} point={[2.6, SHOULDER_Y - 1.0, 0.3]} text="ALPINISTAS" appear={aAlp} offset={[170, -30]} accent={PALETTE.positive} size={34} />
        <WorldLabel pose={pose} point={[2.6, SHOULDER_Y - 1.6, 0.3]} text="trocando a pedra" appear={aTroca} offset={[170, 60]} accent={PALETTE.positive} size={28} />
      </>
    );
  },
};
