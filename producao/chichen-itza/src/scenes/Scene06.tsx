import { PALETTE, SAFE } from "../theme";
import { InfoPanel, useSceneClock, type SceneProps } from "./common";

// Cena 6 · pirâmides encaixadas: ficha com as camadas que a câmera revela — a de fora, o templo anterior por baixo,
// o trono do jaguar ("Lá dentro") e o cenote ("Embaixo") — cada linha acendendo com a narração.
export const EncaixadaScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { at, vis, end, frame } = useSceneClock(scene);
    return (
      <InfoPanel
        x={SAFE.side}
        y={1000}
        width={620}
        title="PIRÂMIDES ENCAIXADAS"
        accent={PALETTE.accent}
        opacity={vis(at(1), end - 6)}
        rows={[
          { label: "De fora", value: "El Castillo · ~900 d.C.", on: true },
          { label: "Por baixo", value: "templo anterior", on: frame >= at(4) },
          { label: "Lá dentro", value: "trono do jaguar", on: frame >= at(17), accent: PALETTE.negative },
          { label: "Embaixo", value: "cenote · 2015", on: frame >= at(21), accent: PALETTE.accent },
        ]}
      />
    );
  },
};
