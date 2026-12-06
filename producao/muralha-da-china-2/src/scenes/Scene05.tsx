import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { Tag, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { fillTop, strataMid } from "../components/Site";

// Cena 5 · como (1): close do topo do muro de terra — formas de madeira, turma detalhada com pilões, camadas de hangtu
// expostas na face (earth.layers). Rótulos 2D apontando para cada elemento, na ordem da narração; em "dura como pedra" o selo verde.
// (revisão: sem painel lateral — a face de camadas e a turma ficam livres no quadro)

export const HangtuScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const layers = clamp(track("earth.layers", frame, 0), 0, 1);
    // a turma detalhada fica dentro das formas (que sobem com a pilha); o rótulo aponta para o pilão da fileira da frente
    const rammers: [number, number, number] = [-12.0, fillTop(-12.0, layers) + 1.0, 0.76];
    // o bloco já socado (x −15…−13,2) mostra as camadas horizontais na face sul (lado da câmera)
    const strata = strataMid(layers);
    const plank: [number, number, number] = [-11.5, fillTop(-11.5, layers) + 0.1, 1.06];
    return (
      <>
        <WorldLabel pose={pose} point={rammers} text="PILÕES" appear={vis(at(11) + 2, at(15) + 4, 8, 8)} offset={[-250, 70]} accent={PALETTE.warning} size={32} />
        <WorldLabel pose={pose} point={strata} text="CAMADAS SOCADAS" appear={layers * vis(at(12) + 4, at(17) - 2, 8, 8)} offset={[40, -250]} accent={PALETTE.earth} size={32} />
        <WorldLabel pose={pose} point={plank} text="FORMAS DE MADEIRA" appear={vis(at(17) + 2, undefined, 8, 8)} offset={[90, 200]} accent={PALETTE.wood} size={32} />
        <Tag x={540} y={1250} text="DURA COMO PEDRA" appear={vis(at(21) - 2, undefined, 6, 10)} accent={PALETTE.positive} size={32} />
      </>
    );
  },
};
