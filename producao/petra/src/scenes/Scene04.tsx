import { PALETTE } from "../theme";
import { TREASURY } from "../components/siteConstants";
import { Counter, NoScaffoldTag, Pin } from "./petra2d";
import { useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";

// Cena 4 · como (2) — o Tesouro: a fachada é revelada de cima para baixo (a laje de rocha bruta desce), os operários em pé
// na banqueta; pins nos detalhes (capitel, frontão, tholos, frontões partidos, urna); "3 ANOS" e a saída pela banqueta.
// Coordenadas: fachada em x = 60 de frente para +x; local x da fachada → −z no mundo (ver Facade.tsx).

const FX = TREASURY.x + 1.2;
const lz = (localX: number) => TREASURY.z - localX;

export const EntalheScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, frame, at, vis } = useSceneClock(scene);
    const years = 3 * clamp(track("counter.years", frame, 0), 0, 1);
    return (
      <>
        <NoScaffoldTag x={820} y={1140} appear={vis(at(8), at(12))} />
        <Pin pose={pose} point={[FX, 13.6, lz(-6.18)]} text="CAPITÉL CORÍNTIO" appear={vis(at(10), at(14))} dx={90} dy={-60} accent="#f2b7a2" />
        <Pin pose={pose} point={[FX, 17.2, lz(4)]} text="FRONTÃO" appear={vis(at(11), at(14))} dx={90} dy={-30} accent="#f2b7a2" />
        <Pin pose={pose} point={[FX + 0.6, 24, lz(0)]} text="THOLOS · TEMPLO CIRCULAR" appear={vis(at(14), at(19))} dx={90} dy={-40} accent="#f2b7a2" />
        <Pin pose={pose} point={[FX, 28.4, lz(8.7)]} text="FRONTÕES PARTIDOS" appear={vis(at(17), at(19))} dx={90} dy={-70} accent="#f2b7a2" />
        <Pin pose={pose} point={[FX, 37.6, lz(0)]} text="URNA · ARENITO MACIÇO" appear={vis(at(20), at(23))} dx={90} dy={-50} accent="#f2b7a2" />
        <Counter x={540} y={1060} value={years} appear={vis(at(23))} label="DE OBRA · ~200 OPERÁRIOS" color={PALETTE.warning} size={112} format={(n) => `${Math.round(n)} ANOS`} />
      </>
    );
  },
};
