import { QASR, STREET_Z, THEATRE } from "../components/siteConstants";
import { SectionPanel } from "./petra2d";
import { WorldLabel } from "../components/WorldLabel";
import { useSceneClock, type SceneProps } from "./common";
import { PALETTE } from "../theme";

// Cena 7 · por que ainda está de pé (1) — 363: a tarde cai, a terra treme, e A CÂMERA FOCALIZA cada coisa destruída:
// close do Qasr al-Bint esmagando (f112 → W9/W10, "quase metade rui" e "Templo" dito em cima dele), corte para o frons
// scaenae do teatro caindo exatamente no "teatro" (W10+1 → W11), corte para a rua com as colunas tombando em onda no "rua:"
// (W11+1 → 268, "o que foi construído vai ao chão") — cada close com o seu rótulo 2D ancorado no objeto. Depois a câmera sobe ao paredão dos Túmulos Reais intacto
// sob a lua; o corte transversal mostra a fachada como face do próprio penhasco; a cidade esvazia pelo Siq.

export const TerremotoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, start } = useSceneClock(scene);
    // os três rótulos entram com os closes e saem no corte seguinte (cena 7: 112→W10, W10+1→W11, W11+1→268 — cams em
    // gen-plan-petra.py). W(índice) é 0-based: W9 = "Templo," (153), W10 = "teatro," (174), W11 = "rua:" (199) — as janelas
    // abaixo usam esses números (174/199) para os cortes.
    const local = (f: number) => start + f;
    return (
      <>
        <WorldLabel pose={pose} point={[QASR[0], QASR[1] + 13, QASR[2]]} text="TEMPLO DESABA" appear={vis(local(114), local(174))} offset={[0, -80]} accent={PALETTE.negative} size={30} />
        <WorldLabel pose={pose} point={[THEATRE[0], 11, THEATRE[2] - 58]} text="TEATRO DESABA" appear={vis(local(175), local(198))} offset={[0, -80]} accent={PALETTE.negative} size={30} />
        <WorldLabel pose={pose} point={[-300, 4, STREET_Z]} text="RUA DESABA" appear={vis(local(200), local(268))} offset={[0, -80]} accent={PALETTE.negative} size={30} />
        <SectionPanel appear={vis(at(21), at(25))} />
        <WorldLabel pose={pose} point={[-235, 30, 40]} text="INTACTAS HÁ 2 MIL ANOS" appear={vis(at(22), at(28))} offset={[0, -70]} accent={PALETTE.positive} size={28} />
      </>
    );
  },
};
