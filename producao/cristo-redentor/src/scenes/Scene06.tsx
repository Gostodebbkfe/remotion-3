import { track } from "../data/scenes";
import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { DimLine, useSceneClock, type SceneProps } from "./common";
import { FEET_Y } from "../components/Statue";

// Cena 6 · a pele: mosaico de triângulos de pedra-sabão. A câmera chega perto da superfície; a
// casca cinza vira pedra clareira subindo dos pés à cabeça (shader). Cota "3 cm".

export const MosaicoScene = {
  Stage: () => null,
  Overlay: ({ scene }: SceneProps) => {
    const { frame, pose, at, vis } = useSceneClock(scene);
    const cover = track("mosaic.cover", frame);
    const glow = track("mosaic.glow", frame);
    const aPele = vis(at(2) - 2, at(6) + 14);
    const aCinza = vis(at(6) - 2, at(17) + 10);
    const aPedra = vis(at(17) - 2);
    const aTri = vis(at(23) - 2) * cover;
    const a3 = vis(at(25) - 2) * cover;
    const aMosaico = vis(at(28) - 2) * cover;
    return (
      <>
        <WorldLabel pose={pose} point={[0, FEET_Y + 4.5, 0]} text="a pele" appear={aPele} offset={[170, -20]} accent={PALETTE.warning} size={34} />
        <WorldLabel pose={pose} point={[0, FEET_Y + 3.0, 0]} text="concreto cinza" appear={aCinza} offset={[-190, 20]} accent={PALETTE.negative} size={30} />
        <WorldLabel pose={pose} point={[0, FEET_Y + 6.0, 0]} text="PEDRA-SABÃO" appear={aPedra} offset={[0, -190]} accent={PALETTE.positive} size={40} />
        <WorldLabel pose={pose} point={[0, FEET_Y + 2.0, 0]} text="triângulos" appear={aTri} offset={[-170, 40]} accent={PALETTE.warning} size={32} />
        <DimLine pose={pose} a={[-0.5, FEET_Y + 5.6, 0.6]} b={[0.5, FEET_Y + 5.6, 0.6]} text="≈3 cm" appear={a3} color={PALETTE.warning} offset={[0, -80]} />
        <WorldLabel pose={pose} point={[0, FEET_Y + 7.5, 0]} text="mosaico" appear={aMosaico * (0.6 + 0.4 * glow)} offset={[180, -60]} accent={PALETTE.positive} size={34} />
      </>
    );
  },
};
