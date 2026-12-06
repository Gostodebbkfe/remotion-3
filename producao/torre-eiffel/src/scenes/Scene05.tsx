import { PALETTE, SAFE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { InfoPanel, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";

// Cena 5 · como (2): o ferro veio pronto da fábrica — pátio de peças ao sul da torre (vigas, chapas, barris de rebite,
// mesa dos desenhos). Painel 2D da fábrica (18.038 peças · 5.300 desenhos · 2,5 milhões de rebites · furos 0,1 mm) com as
// linhas acendendo na ordem da narração; rótulo na planta dos furos.

export const PecasScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const open = clamp(track("blueprint.open", frame, 0), 0, 1);
    const table: [number, number, number] = [-6, 0.7, 86];
    const stack: [number, number, number] = [-4, 2.0, 77];
    return (
      <>
        <WorldLabel pose={pose} point={stack} text="PEÇAS PRONTAS" appear={vis(at(6) + 4, at(14) + 4, 8, 8)} offset={[190, -60]} accent={PALETTE.warning} size={30} />
        <WorldLabel pose={pose} point={table} text="PLANTA DOS FUROS" appear={open * vis(at(15) + 2, undefined, 8, 8)} offset={[200, -40]} accent="#7fb3ff" size={28} />
        <InfoPanel
          x={SAFE.side}
          y={1070}
          width={900}
          title="FÁBRICA · LEVALLOIS-PERRET"
          opacity={open}
          accent={PALETTE.warning}
          rows={[
            { label: "18.038 peças de ferro", on: true },
            { label: "5.300 desenhos", on: at(16) < frame },
            { label: "2,5 milhões de rebites", on: at(16) < frame },
            { label: "Furos feitos na fábrica", value: "0,1 mm", on: at(21) < frame },
          ]}
        />
      </>
    );
  },
};
