import { PALETTE, SAFE } from "../theme";
import { InfoPanel, Tag, project, useSceneClock, type SceneProps } from "./common";
import { PYRAMID_HALF } from "../components/siteConstants";
import { halfAt } from "../components/Pyramid";

// Cena 3 · pedra: etiqueta na rampa de terra ("rampas, cordas e gente") e, no fechamento, a ficha das três camadas
// ("Por dentro, entulho; por fora, blocos; por cima, cal branca") acendendo linha por linha.
export const PedraScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, end, frame } = useSceneClock(scene);
    const rampMid = project([(PYRAMID_HALF + 2.5 + 16 + halfAt(9) + 0.8) / 2, 5, 0], pose);
    return (
      <>
        {rampMid.visible ? <Tag x={Math.min(Math.max(rampMid.x, 230), 850)} y={Math.min(rampMid.y - 70, 1300)} text="RAMPA DE TERRA" appear={vis(at(11), at(17))} accent={PALETTE.warning} size={32} /> : null}
        <InfoPanel
          x={SAFE.side}
          y={1000}
          width={520}
          title="COMO É FEITA"
          accent={PALETTE.warning}
          opacity={vis(at(17) - 4, end - 6)}
          rows={[
            { label: "Por dentro", value: "entulho", on: frame >= at(17) },
            { label: "Por fora", value: "blocos", on: frame >= at(19) },
            { label: "Por cima", value: "cal branca", on: frame >= at(21), accent: PALETTE.warning },
          ]}
        />
      </>
    );
  },
};
