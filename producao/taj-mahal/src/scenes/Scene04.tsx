import { PALETTE } from "../theme";
import { useSceneClock, type SceneProps } from "./common";
import { Counter, Pin, RouteLine } from "./taj2d";
import { QUARRY_LABEL } from "../components/Quarry";
import { ROUTE, TOMB } from "../components/siteConstants";

// Cena 4 · como (2): o mármore de Makrana (rota esquemática a oeste, com a fila de elefantes), a rampa de terra e o
// edifício: primeiro o núcleo de tijolo, depois o revestimento de mármore por fiadas.

export const MarmoreScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    return (
      <>
        <RouteLine pose={pose} points={ROUTE} appear={vis(at(3), at(13))} label="MAKRANA → AGRA" sub="400 km · rota esquemática" color={PALETTE.warning} />
        <Pin pose={pose} point={QUARRY_LABEL} text="MAKRANA" appear={vis(at(4), at(13))} accent={PALETTE.warning} dx={0} dy={-40} />
        <Counter x={540} y={1040} value={16} appear={vis(at(13), at(18))} label="RAMPA DE TERRA" sub="quilômetros · para subir os blocos" color={PALETTE.warning} />
        <Pin pose={pose} point={[TOMB.x, 22, TOMB.z + 36]} text="RAMPA" appear={vis(at(13), at(18))} accent={PALETTE.warning} dx={80} dy={-30} />
        <Pin pose={pose} point={[TOMB.x - TOMB.half - 1, 18, TOMB.z]} text="NÚCLEO DE TIJOLO" appear={vis(at(18), at(24))} accent={PALETTE.negative} dx={-70} dy={-40} />
        <Pin pose={pose} point={[TOMB.x, 34, TOMB.z + TOMB.half + 1]} text="MÁRMORE · REVESTIMENTO" appear={vis(at(24))} accent={PALETTE.positive} dx={70} dy={-50} />
      </>
    );
  },
};
