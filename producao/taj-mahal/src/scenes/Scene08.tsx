import { PALETTE } from "../theme";
import { ScreenTitle, useSceneClock, type SceneProps } from "./common";
import { Counter, Pin, Stamp } from "./taj2d";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { DOME, TOMB } from "../components/siteConstants";

// Cena 8 · hoje: a poluição amarela o mármore; a lama de argila (mud pack) limpa; 1983 — Patrimônio da Humanidade; sete
// milhões de visitas por ano; "AGORA VOCÊ SABE".

export const HojeScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, frame, at, vis } = useSceneClock(scene);
    const visits = clamp(track("counter.visits", frame, 0), 0, 1);
    return (
      <>
        <Pin pose={pose} point={[0, 66, TOMB.z - 12]} text="LAMA DE ARGILA · MUD PACK" appear={vis(at(8), at(14))} accent={PALETTE.positive} dx={-100} dy={-40} />
        <Pin pose={pose} point={[0, DOME.crown + 2, TOMB.z - 10]} text="MÁRMORE AMARELADO" appear={vis(at(2), at(8))} accent={PALETTE.negative} dx={-100} dy={-40} />
        <Stamp x={540} y={1020} year="1983" title="Patrimônio da Humanidade" sub="UNESCO" appear={vis(at(15))} />
        <Counter x={540} y={1235} value={7 * visits} appear={vis(at(18))} label="MILHÕES DE VISITAS" sub="por ano" color={PALETTE.warning} size={68} />
        <ScreenTitle appear={vis(at(24))} text="AGORA VOCÊ SABE" y={470} color={PALETTE.warning} />
      </>
    );
  },
};
