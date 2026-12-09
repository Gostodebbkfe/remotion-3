import { PALETTE } from "../theme";
import { ScreenTitle, useSceneClock, type SceneProps } from "./common";
import { Pin } from "./taj2d";
import { MINARETS, MINARET_H, PLINTH, TOMB } from "../components/siteConstants";

// Cena 7 · por que ainda está de pé: o domo em raio-x (duas cascas), os minaretes inclinados para fora, o terremoto — e o
// túmulo fica. O tremor está na câmera (trilha quake.on); os minaretes acentuam a inclinação (minarets.fall).

export const PeScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    return (
      <>
        <Pin pose={pose} point={[0, 58, TOMB.z + 9]} text="CASCA EXTERNA" appear={vis(at(3), at(16))} accent={PALETTE.accent} dx={-100} dy={-50} />
        <Pin pose={pose} point={[0, 33, TOMB.z - 7]} text="CASCA INTERNA · 24 m" appear={vis(at(6), at(16))} accent={PALETTE.positive} dx={-100} dy={40} />
        <Pin pose={pose} point={[MINARETS[3][0], PLINTH.top + MINARET_H * 0.8, MINARETS[3][1]]} text="INCLINAÇÃO PARA FORA" appear={vis(at(17), at(24))} accent={PALETTE.positive} dx={70} dy={-40} />
        <ScreenTitle appear={vis(at(25))} text="O TÚMULO FICA" y={470} color={PALETTE.positive} />
      </>
    );
  },
};
