import { PALETTE, SAFE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { InfoPanel, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";

// Cena 2 · por quê (1): do Champ de Mars, a torre como arco de entrada da Exposição de 1889 → por baixo do arco, com o
// Domo Central ao fundo. Ficha "1889 · EXPOSIÇÃO UNIVERSAL" no início; painel do concurso (107 projetos → 1 vencedor).

export const ExposicaoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const panel = clamp(track("panel.contest", frame, 0), 0, 1);
    const dome: [number, number, number] = [0, 27, 112];
    const arch: [number, number, number] = [0, 20, -14];
    return (
      <>
        <WorldLabel pose={pose} point={dome} text="DOMO CENTRAL" appear={vis(at(3) + 4, at(11) - 4, 8, 8)} offset={[150, -40]} accent={PALETTE.gold} size={28} />
        <WorldLabel pose={pose} point={arch} text="ARCO DE ENTRADA" appear={vis(at(16) + 2, undefined, 8, 8)} offset={[170, 60]} accent={PALETTE.info} size={30} />
        <InfoPanel
          x={SAFE.side}
          y={1120}
          width={900}
          title="CONCURSO · 107 PROJETOS"
          opacity={panel}
          accent={PALETTE.positive}
          rows={[
            { label: "Uma entrada para a Exposição", on: true },
            { label: "107 projetos inscritos", on: true },
            { label: "Vencedor: Gustave Eiffel", value: "300 m", on: true },
          ]}
        />
      </>
    );
  },
};
