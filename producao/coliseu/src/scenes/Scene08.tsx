import { useSceneClock, type SceneProps } from "./common";
import { WorldLabel } from "../components/WorldLabel";

// Cena 8 · hoje: o anel norte de pé com os contrafortes, o hipogeu a céu aberto, turistas; 1980, 2007, 15 milhões.

export const HojeScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    return (
      <>
        <WorldLabel pose={pose} point={[-88, 24, 7]} text="CONTRAFORTE · 1820" appear={vis(at(9), at(15))} offset={[0, -60]} accent="#e8d9a8" />
      </>
    );
  },
};
