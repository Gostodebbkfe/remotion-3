import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { SENTRY_INDEX, TOWERS, WALL, wallTopY } from "../components/wallConstants";
import { trailPoint } from "../components/Site";

// Cena 7 · como (3): a encosta sul vista de baixo — a trilha com os carregadores e os burros subindo, a muralha no
// alto e a torre de vigia; em "fogueiras" a fogueira acende na torre (beacon.on). Rótulos: CRISTAS · COSTAS ·
// CESTAS · BURROS · TORRE DE VIGIA · FOGUEIRA.

const tp = (u: number, lift = 0.9): [number, number, number] => {
  const p = trailPoint(u);
  return [p.x, p.y + lift, p.z];
};

export const SerraScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const walk = clamp(track("carriers.walk", frame, 0), 0, 1);
    const beacon = clamp(track("beacon.on", frame, 0), 0, 1);
    const tx = TOWERS[SENTRY_INDEX].x, ty = TOWERS[SENTRY_INDEX].y - 0.2 + WALL.towerHeight + 0.3;
    const crest: [number, number, number] = [-12, wallTopY(-12) + 0.8, 0.4];
    const donkey = tp((0.5 + walk * 0.45) % 1, 1.05);
    return (
      <>
        <WorldLabel pose={pose} point={crest} text="CRISTAS" appear={vis(at(3) + 2, at(6) + 2, 8, 8)} offset={[-150, -40]} accent={PALETTE.warning} size={34} />
        <WorldLabel pose={pose} point={tp(0.62)} text="NAS COSTAS" appear={vis(at(12) + 2, at(17) + 2, 8, 8)} offset={[170, -30]} accent={PALETTE.fire} size={30} />
        <WorldLabel pose={pose} point={tp(0.38)} text="CESTAS" appear={vis(at(15) + 2, at(19) + 4, 8, 8)} offset={[-170, 50]} accent={PALETTE.fire} size={30} />
        <WorldLabel pose={pose} point={donkey} text="BURROS" appear={vis(at(20) + 2, at(22) + 4, 8, 8)} offset={[170, -20]} accent={PALETTE.warning} size={30} />
        <WorldLabel pose={pose} point={[tx, ty + 1.4, 0]} text="TORRE DE VIGIA" appear={vis(at(22) + 2, at(26) - 2, 8, 8)} offset={[160, -20]} accent={PALETTE.accent} size={30} />
        <WorldLabel pose={pose} point={[tx - 1.4, ty + 0.9, 1.6]} text={beacon > 0.5 ? "FOGUEIRA" : "BRASEIRO"} appear={vis(at(26) - 2, undefined, 6, 8)} offset={[-200, 70]} accent={PALETTE.fire} size={32} />
      </>
    );
  },
};
