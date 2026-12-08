import { PALETTE } from "../theme";
import { TRENCH } from "../components/siteConstants";
import { Counter, Pin } from "./petra2d";
import { useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";

// Cena 8 · por que ainda está de pé (2) — hoje: turistas na praça do Tesouro, a poeira da erosão (≈ 1 cm por milênio),
// selos 1985 e 2007, e no "quase seiscentas mil visitas" (W19) CORTE para a trincheira de escavação em close (plano médio
// de ENE → arco e push-in até 38 m de SSE, na altura dos arqueólogos no fundo do corte), com a contagem de visitas e o
// pin "só 15% escavado"; depois o recuo sobre a boca do Siq e o plano final com Wadi Musa.

export const HojeScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, frame, at, vis } = useSceneClock(scene);
    const cm = clamp(track("counter.erosion", frame, 0), 0, 1);
    const visits = 582550 * clamp(track("counter.visits", frame, 0), 0, 1);
    return (
      <>
        <Counter x={540} y={1060} value={cm} appear={vis(at(6), at(12))} label="TAXA DE EROSÃO" sub="10–20 mm por milênio na face vertical" color={PALETTE.warning} size={84} format={(n) => `≈ ${n.toFixed(1).replace(".", ",")} CM / MILÊNIO`} />
        {/* o contador sobe para o terço superior: o close da trincheira ocupa o centro e a base do quadro */}
        <Counter x={540} y={470} value={visits} appear={vis(at(19), at(25))} label="VISITAS EM 2025" sub="+27% sobre 2024 · recorde" color={PALETTE.warning} size={104} />
        <Pin pose={pose} point={[TRENCH[0] - 7, 0.6, TRENCH[2] - 1]} text="SÓ 15% ESCAVADO" appear={vis(at(20), at(25))} dx={-70} dy={-70} accent={PALETTE.warning} />
      </>
    );
  },
};
