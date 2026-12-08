import { PALETTE } from "../theme";
import { QASR, TEMENOS_X, THEATRE, THEATRE_ROWS } from "../components/siteConstants";
import { Counter, Pin } from "./petra2d";
import { Tag, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";

// Cena 5 · como (3) — a cidade construída: Qasr al-Bint bloco a bloco com as vigas de junípero (raio-x da parede), o teatro
// de 45 fileiras cortado de baixo para cima (contador), a rua de colunas se estendendo até a Porta do Temenos.

export const CidadeScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, frame, at, vis } = useSceneClock(scene);
    const rows = THEATRE_ROWS * clamp(track("theatre.carve", frame, 0), 0, 1);
    return (
      <>
        <Pin pose={pose} point={[QASR[0] + 12.4, 12.5, QASR[2]]} text="VIGAS DE JUNÍPERO" appear={vis(at(6), at(11))} dx={90} dy={-70} accent="#e8d9a8" />
        <Tag x={540} y={1210} text="REDUZEM O CISALHAMENTO" appear={vis(at(7), at(11))} accent="#e8d9a8" size={30} />
        <Counter x={540} y={1060} value={rows} appear={vis(at(24), at(37))} label="FILEIRAS CORTADAS NA ROCHA" color={PALETTE.warning} size={110} format={(n) => `${Math.round(n)}`} />
        <Pin pose={pose} point={[THEATRE[0] - 16, 30, 325.5]} text="TÚMULOS CORTADOS" appear={vis(at(31), at(37))} dx={-90} dy={-60} accent="#e8d9a8" />
        <Pin pose={pose} point={[TEMENOS_X, 18, 150]} text="PORTA DO TEMENOS" appear={vis(at(45))} dx={0} dy={-110} accent="#e8d9a8" />
      </>
    );
  },
};
