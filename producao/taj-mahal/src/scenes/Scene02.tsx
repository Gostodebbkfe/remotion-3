import { PALETTE } from "../theme";
import { LocationCard, useSceneClock, type SceneProps } from "./common";
import { WorldLabel } from "../components/WorldLabel";
import { Stamp } from "./taj2d";
import { TERRACE } from "../components/siteConstants";

// Cena 2 · por quê (ali): 1631 — Mumtaz Mahal morre; Shah Jahan escolhe a margem do Yamuna, em Agra. Ficha de localização
// e selo do ano no começo; o terreno da obra acende no "margem do Yamuna".

export const LocalScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const cardIn = Math.min(1, vis(at(0), at(9)) * 1.6);
    return (
      <>
        <LocationCard label="AGRA · 1631" sub="Império Mogol · margem do Yamuna" opacity={cardIn} y={440} />
        <Stamp x={540} y={1000} year="1631" title="Mumtaz Mahal morre" sub="no nascimento do 14º filho" appear={vis(at(2), at(11))} />
        <WorldLabel pose={pose} point={[0, TERRACE.top, -60]} text="O LOCAL DA OBRA" appear={vis(at(20))} offset={[0, -70]} accent={PALETTE.warning} size={32} />
        <WorldLabel pose={pose} point={[0, 0, -200]} text="YAMUNA" appear={vis(at(25))} offset={[0, -40]} accent={PALETTE.accent} size={30} />
      </>
    );
  },
};
