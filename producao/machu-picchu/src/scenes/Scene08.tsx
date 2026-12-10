import { PALETTE } from "../theme";
import { DimLine, InfoPanel, ScreenTitle, useSceneClock, type SceneProps } from "./common";
import type { SceneModule } from "./types";

// Cena 8 · hoje: ficha 1911/1983/segredo, cota vertical ao lado da vista explodida do testemunho
// e o cartão final "MACHU PICCHU · ainda de pé" sobre o fecho "agora você sabe".

export const HojeScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    return (
      <>
        <InfoPanel
          x={90}
          y={860}
          width={420}
          title="HOJE"
          opacity={vis(at(1), at(24))}
          rows={[
            { label: "1911: revelada ao mundo", on: vis(at(3), at(24)) > 0.5, accent: PALETTE.info },
            { label: "1983: UNESCO", on: vis(at(9), at(24)) > 0.5, accent: PALETTE.positive },
            { label: "o segredo: debaixo delas", on: vis(at(16), at(24)) > 0.5, accent: PALETTE.gold },
          ]}
        />
        <DimLine pose={pose} a={[172, 26, -20]} b={[172, 2, -20]} text="60% da obra" appear={vis(at(16), at(23))} color={PALETTE.gold} offset={[-170, 0]} />
        <ScreenTitle appear={vis(at(22))} text="MACHU PICCHU" sub="ainda de pé — por baixo e por cima" y={860} />
      </>
    );
  },
};
