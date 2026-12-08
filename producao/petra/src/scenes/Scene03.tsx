import { PALETTE } from "../theme";
import { DAM, TUNNEL } from "../components/siteConstants";
import { Counter, Pin } from "./petra2d";
import { useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";

// Cena 3 · como (1) — domar a enchente: a enxurrada no wadi, a represa de 13 m bloco a bloco, o túnel de desvio em raio-x,
// o canal coberto e os tubos de cerâmica dentro do Siq, as cisternas sob a cidade.

export const AguaScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, frame, at, vis } = useSceneClock(scene);
    const damH = 13 * Math.min(1, Math.max(0, track("dam.build", frame, 0))); // contador acompanha a trilha
    return (
      <>
        <Counter x={540} y={1060} value={damH} appear={vis(at(22), at(33))} label="REPRESA" sub="metros · pedra seca" color={PALETTE.warning} size={104} format={(n) => `${Math.round(n)} M`} />
        <Pin pose={pose} point={[DAM.x, DAM.h + 1.5, 0]} text="REPRESA · 13 M" appear={vis(at(22), at(33))} dx={80} dy={-70} />
        <Pin pose={pose} point={[(TUNNEL[0][0] + TUNNEL[1][0]) / 2, 3, (TUNNEL[0][2] + TUNNEL[1][2]) / 2]} text="TÚNEL AL-MUDHLIM · 88 M" appear={vis(at(34), at(48))} dx={90} dy={-50} accent="#7fd0e8" />
        <Pin pose={pose} point={[600, 1.6, 4.6]} text="CANAL COBERTO" appear={vis(at(51), at(56))} dx={-90} dy={-90} accent="#7fd0e8" />
        <Pin pose={pose} point={[600, 0.6, -4.6]} text="TUBOS DE CERÂMICA" appear={vis(at(53), at(56))} dx={90} dy={-60} accent="#7fd0e8" />
        <Pin pose={pose} point={[-400, -3, 220]} text="CISTERNAS REBOCADAS" appear={vis(at(57))} dx={80} dy={-70} accent="#7fd0e8" />
      </>
    );
  },
};
