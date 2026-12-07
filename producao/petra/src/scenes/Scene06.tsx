import { PALETTE } from "../theme";
import { DimLine, useSceneClock, type SceneProps } from "./common";
import { MONASTERY, ROYAL, ROYAL_Z } from "../components/siteConstants";
import { Counter, Pin } from "./petra2d";
import { track } from "../data/scenes";

// Cena 6 · como (4) — a escala: as fachadas acendem em onda pelas paredes (contador até 800), pins nos Túmulos Reais e o
// voo até o Mosteiro (47 m em régua, 800 degraus, o vale lá embaixo).

export const EscalaScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, frame, at, vis } = useSceneClock(scene);
    const n = 800 * Math.min(1, Math.max(0, track("facades.highlight", frame, 0)));
    return (
      <>
        <Counter x={540} y={430} value={n} appear={vis(at(4), at(12))} label="FACHADAS RUPESTRES" sub="túmulos, biclínios e casas na rocha" color={PALETTE.gold} size={112} />
        {ROYAL.map((r, i) => (
          <Pin key={r.name} pose={pose} point={[r.x, r.h - 1, ROYAL_Z + 1.5]} text={`TÚMULO ${r.name === "Urna" ? "DA URNA" : r.name === "Seda" ? "DA SEDA" : r.name === "Coríntio" ? "CORÍNTIO" : "DO PALÁCIO"}`} appear={vis(at(7 + i), at(12))} dx={i % 2 ? -90 : 90} dy={-50 - (i % 2) * 50} accent="#f2b7a2" size={24} />
        ))}
        <DimLine pose={pose} a={[MONASTERY.x + 1, MONASTERY.y, MONASTERY.z - 27]} b={[MONASTERY.x + 1, MONASTERY.y + MONASTERY.h, MONASTERY.z - 27]} text="47 m" appear={vis(at(14), at(19))} offset={[70, 0]} />
        <Pin pose={pose} point={[-518, 36, -40]} text="800 DEGRAUS" appear={vis(at(19))} dx={90} dy={-60} accent="#f2b7a2" />
      </>
    );
  },
};
