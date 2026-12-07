import { DimLine, useSceneClock, type SceneProps } from "./common";
import { COLOSSEUM_A } from "../components/siteConstants";

// Cena 4 · o segredo está no vazio: 80 arcos por andar; o peso desce pelos pilares. Cota "189 m" no eixo maior durante o
// plano geral; a plateia enche a arquibancada pelo vomitoria no fim.

export const ArcosScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    return (
      <>
        <DimLine pose={pose} a={[-COLOSSEUM_A, 0, 0]} b={[COLOSSEUM_A, 0, 0]} text="189 m" appear={vis(at(9), at(19))} offset={[0, 60]} />
      </>
    );
  },
};
