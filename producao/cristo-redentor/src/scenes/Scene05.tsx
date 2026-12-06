import { track } from "../data/scenes";
import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { ScaleBar, useSceneClock, type SceneProps } from "./common";
import { FEET_Y, HEAD_Y } from "../components/Statue";

// Cena 5 · os moldes de gesso de Landowski (Paris) chegam de navio e sobem de trem; o guindaste os
// ergue até a cabeça e as mãos; o concreto é despejado dentro dos moldes (a casca cresce).

export const MoldesScene = {
  Stage: () => null,
  Overlay: ({ scene }: SceneProps) => {
    const { frame, pose, at, vis } = useSceneClock(scene);
    const lift = track("molds.lift", frame);
    const build = track("shell.build", frame);
    const aParis = vis(at(12) - 2, at(14) + 30);
    const aMoldes = vis(at(13) - 2) * (1 - Math.min(1, Math.max(0, (build - 0.5) / 0.3)));
    const aSobem = vis(at(19) - 2, at(22) + 10);
    const aCabeça = vis(at(23) - 2) * lift * (1 - Math.min(1, Math.max(0, (build - 0.5) / 0.3)));
    const aConcreto = vis(at(28) - 2) * build;
    return (
      <>
        <WorldLabel pose={pose} point={[2.2, 21.0, 2.6]} text="Paul Landowski · PARIS" appear={aParis} offset={[120, -90]} accent={PALETTE.info} size={30} />
        <WorldLabel pose={pose} point={[1.3, 21.4, 2.4]} text="moldes de gesso" appear={aMoldes} offset={[-150, 170]} accent={PALETTE.warning} size={30} />
        <WorldLabel pose={pose} point={[0, HEAD_Y + 1.4, 0]} text="sobem até a cabeça" appear={aSobem} offset={[150, -40]} accent={PALETTE.accent} size={30} />
        <WorldLabel pose={pose} point={[0, HEAD_Y, 0]} text="cabeça" appear={aCabeça} offset={[170, 40]} accent={PALETTE.warning} size={30} />
        <WorldLabel pose={pose} point={[0, FEET_Y + 4.5, 0]} text="concreto por dentro" appear={aConcreto} offset={[0, 170]} accent={PALETTE.positive} size={32} />
        <ScaleBar appear={aParis * 0.9} topLabel="Paris" bottomLabel="Rio" color={PALETTE.info} x={1000} height={360} top={760} />
      </>
    );
  },
};
