import { PALETTE } from "../theme";
import { InfoPanel, Tag, useSceneClock, type SceneProps } from "./common";
import type { SceneModule } from "./types";

// Cena 7 · abandono: ficha do esquecimento (esvaziada, guerra, floresta, névoa) e a pergunta
// "ATÉ QUANDO?" abrindo para o século XX.

export const AbandonoScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { at, vis } = useSceneClock(scene);
    return (
      <>
        <InfoPanel
          x={90}
          y={860}
          width={420}
          title="O ESQUECIMENTO"
          opacity={vis(at(1))}
          rows={[
            { label: "~1550: cidade esvaziada", on: vis(at(2)) > 0.5, accent: PALETTE.warning },
            { label: "o império em guerra", on: vis(at(6)) > 0.5, accent: PALETTE.negative },
            { label: "a floresta retoma", on: vis(at(14)) > 0.5, accent: PALETTE.positive },
            { label: "a névoa esconde", on: vis(at(16)) > 0.5, accent: PALETTE.mist },
          ]}
        />
        <Tag x={540} y={980} text="ATÉ QUANDO?" appear={vis(at(21))} accent={PALETTE.info} size={54} />
      </>
    );
  },
};
