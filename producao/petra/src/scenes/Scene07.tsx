import { QASR, STREET_Z, THEATRE } from "../components/siteConstants";
import { SectionPanel } from "./petra2d";
import { WorldLabel } from "../components/WorldLabel";
import { useSceneClock, type SceneProps } from "./common";
import { PALETTE } from "../theme";

// Cena 7 · por que ainda está de pé (1) — 363: a tarde cai, a terra treme, o que foi construído vai ao chão (templo,
// teatro, rua); a câmera sobe ao paredão dos Túmulos Reais intacto sob a lua; o corte transversal mostra a fachada como
// face do próprio penhasco; a cidade esvazia pelo Siq e a noite passa para a manhã.

export const TerremotoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    return (
      <>
        <WorldLabel pose={pose} point={[QASR[0], QASR[1] + 6, QASR[2]]} text="TEMPLO" appear={vis(at(9), at(12))} offset={[0, -70]} accent={PALETTE.negative} size={30} />
        <WorldLabel pose={pose} point={[THEATRE[0], 12, THEATRE[2] - 58]} text="TEATRO" appear={vis(at(10), at(13))} offset={[0, -90]} accent={PALETTE.negative} size={30} />
        <WorldLabel pose={pose} point={[-300, 2, STREET_Z]} text="RUA" appear={vis(at(11), at(14))} offset={[0, -70]} accent={PALETTE.negative} size={30} />
        <SectionPanel appear={vis(at(21), at(25))} />
        <WorldLabel pose={pose} point={[-235, 30, 40]} text="INTACTAS HÁ 2 MIL ANOS" appear={vis(at(22), at(28))} offset={[0, -70]} accent={PALETTE.positive} size={28} />
      </>
    );
  },
};
