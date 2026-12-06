import { PALETTE, SAFE } from "../theme";
import { InfoPanel, useSceneClock, type SceneProps } from "./common";
import { WorldLabel } from "../components/WorldLabel";

// Cena 6 · embaixo da arena: o quarto sudeste do piso some, o hipogeu de 2 andares aparece e a jaula do leão sobe pelo
// alçapão. Painel "HIPOGEU" à esquerda (a arena fica à direita no plano do corte).

export const HipogeuScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, end } = useSceneClock(scene);
    const panel = vis(at(5), end - 6);
    const rows = [
      { label: "Andares", value: "2", on: true, accent: PALETTE.warning },
      { label: "Túneis e jaulas", on: at(6) > 0 },
      { label: "Guinchos (cabrestantes)", value: "~60", on: at(11) > 0, accent: PALETTE.warning },
      { label: "Alçapões", value: "~60", on: at(17) > 0, accent: PALETTE.warning },
    ];
    return (
      <>
        <InfoPanel x={SAFE.side} y={1010} width={520} title="HIPOGEU" rows={rows} opacity={panel} />
        <WorldLabel pose={pose} point={[6, 0.6, 6.5]} text="ALÇAPÃO" appear={vis(at(12), at(19))} offset={[0, -70]} accent={PALETTE.warning} />
      </>
    );
  },
};
