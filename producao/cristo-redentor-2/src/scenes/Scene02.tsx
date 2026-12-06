import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { GRID_POINT, PAPER_POINT, WIRE_POINT } from "../components/studioConstants";
import { LocationCard, cardIn, cardOut, useSceneClock, type SceneProps } from "./common";

// Cena 2 · oficina em tela cheia: o Cristo de gesso de 4 m fica sempre em foco — envolvido pelos arames
// (plano médio de cabeça + tronco), com a folha quadriculada na parede do fundo; em "desenho quadriculado"
// a câmera encosta na folha (o desenho em 100 quadrados, ampliado); em "ampliado quase oito vezes" a
// própria folha cresce ×7,5 e o modelo esmaece. Fichas de localização cobrem a entrada e a saída.

export const OficinaScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const local = frame - scene.startFrame;
    const dur = scene.durationInFrames;
    const cardEntry = Math.min(1, local / 7) * cardOut(local, 11, 8);
    const cardExit = cardIn(local, dur - 9, 9);
    const aArames = vis(at(9) - 2, at(13) + 4);
    const aGrade = vis(at(17) - 2, at(18) + 8); // quando a câmera já parou na folha (evita o rótulo na borda durante a pan)
    const aVezes = vis(at(18) - 2, at(18) + 34);
    return (
      <>
        <WorldLabel pose={pose} point={WIRE_POINT} text="ARAMES" appear={aArames} offset={[-170, -70]} accent={PALETTE.info} size={34} />
        <WorldLabel pose={pose} point={PAPER_POINT} text="QUADRICULADO" appear={aGrade} offset={[60, -120]} accent={PALETTE.info} size={34} />
        <WorldLabel pose={pose} point={GRID_POINT} text="×7,5" appear={aVezes} offset={[0, -300]} accent={PALETTE.warning} size={48} />
        <LocationCard label="PARIS · OFICINA DO ESCULTOR" sub="Paul Landowski nunca pisou no Rio" opacity={cardEntry} />
        <LocationCard label="CORCOVADO · ESTAÇÃO DO TOPO" sub="as peças chegam de trem" opacity={cardExit} />
      </>
    );
  },
};
