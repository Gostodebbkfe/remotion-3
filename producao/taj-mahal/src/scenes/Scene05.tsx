import { PALETTE } from "../theme";
import { useSceneClock, type SceneProps } from "./common";
import { Counter, Pin } from "./taj2d";
import { MINARET_H, PLINTH, TOMB } from "../components/siteConstants";

// Cena 5 · como (3): a decoração — flores de pietra dura (43 pedras diferentes), a caligrafia do Alcorão ao redor do portal
// e os quatro minaretes de 40 m emoldurando o domo.

export const DetalheScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    return (
      <>
        <Pin pose={pose} point={[20, 16, TOMB.z + TOMB.half + 1]} text="PIETRA DURA" appear={vis(at(2), at(8))} accent={PALETTE.warning} dx={60} dy={-60} />
        <Counter x={540} y={1040} value={43} appear={vis(at(2), at(8))} label="PEDRAS DIFERENTES" sub="lápis-lazúli, jade, turquesa, cornalina" color={PALETTE.warning} />
        <Pin pose={pose} point={[0, 37, TOMB.z + TOMB.half + 1]} text="CALIGRAFIA DO ALCORÃO" appear={vis(at(9), at(15))} accent={PALETTE.info} dx={0} dy={-50} />
        <Pin pose={pose} point={[40, PLINTH.top + MINARET_H * 0.75, -100]} text="MINARETES · 40 m" appear={vis(at(17))} accent={PALETTE.positive} dx={70} dy={-40} />
        <Pin pose={pose} point={[0, 66, TOMB.z - 10]} text="DOMO" appear={vis(at(19))} accent={PALETTE.accent} dx={-90} dy={-40} />
      </>
    );
  },
};
