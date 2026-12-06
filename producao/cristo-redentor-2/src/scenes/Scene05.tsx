import { track } from "../data/scenes";
import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { BEAM_Y, floorY } from "../components/Interior";
import { LocationCard, cardOut, DimLine, useSceneClock, type SceneProps } from "./common";

// Cena 5 · corte transversal: 13 lajes como um prédio por dentro (acendem andar a andar) e as duas
// vigas dos braços em balanço — balançam sem apoio, depois travam com setas de força na raiz.

export const BalancoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const local = frame - scene.startFrame;
    const cardEntry = cardOut(local, 12, 6);
    const lit = Math.floor(track("floors.light", frame) + 1e-6);
    const a28 = vis(at(3) - 2, at(12) + 6);
    const aSemApoio = vis(at(6) - 2, at(12) + 4);
    const aAndar = vis(at(12) + 4, at(23) - 2);
    const aBalanço = vis(at(23) - 2);
    return (
      <>
        <DimLine pose={pose} a={[-3.7, BEAM_Y + 0.35, 0]} b={[3.7, BEAM_Y + 0.35, 0]} text="28 m" appear={a28} color={PALETTE.warning} offset={[0, -60]} />
        <WorldLabel pose={pose} point={[3.4, 27.3, 0]} text="SEM APOIO" appear={aSemApoio} offset={[60, 70]} accent={PALETTE.negative} size={32} />
        {lit > 0 ? <WorldLabel pose={pose} point={[-1.1, floorY(Math.min(12, lit - 1)), 0]} text={`ANDAR ${lit}`} appear={aAndar} offset={[-170, -20]} accent={PALETTE.warning} size={30} /> : null}
        <WorldLabel pose={pose} point={[1.0, BEAM_Y + 0.5, 0]} text="BALANÇO" appear={aBalanço} offset={[140, -50]} accent={PALETTE.positive} size={36} />
        <LocationCard label="CORCOVADO · 710 m" sub="corte do monumento" opacity={cardEntry} />
      </>
    );
  },
};
