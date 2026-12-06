import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { LocationCard, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { terrain, wallBaseY, wallTopY } from "../components/wallConstants";

// Cena 4 · quem: a ficha "221 a.C. · Qin Shi Huang" cobre a viagem do portão para a cordilheira e a troca do tijolo
// pela terra socada (wall.era 1 → 0); em "muros antigos" o rótulo no paramento, em "Quem fez" os trabalhadores
// surgem na crista (workers.count) e o rótulo TRABALHADORES.

export const QinScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const card = clamp(track("card.qin", frame, 0), 0, 1);
    const wallFace: [number, number, number] = [-4, wallBaseY(-4) + 1.6, 1.3];
    const crew: [number, number, number] = [-8, wallTopY(-8) + 0.9, 0.4];
    const foot: [number, number, number] = [-14, terrain(-14, 3.2) + 0.8, 3.2];
    return (
      <>
        <LocationCard label="221 a.C. · QIN SHI HUANG" sub="Unificou a China e mandou ligar os muros do norte" opacity={card} />
        <WorldLabel pose={pose} point={wallFace} text="MUROS ANTIGOS · TERRA SOCADA" appear={vis(at(15) + 4, at(22) - 6, 8, 8)} offset={[170, -40]} accent={PALETTE.earth} size={30} />
        <WorldLabel pose={pose} point={crew} text="TRABALHADORES" appear={vis(at(19) + 10, undefined, 8, 8)} offset={[-40, 150]} accent={PALETTE.accent} size={32} />
        <WorldLabel pose={pose} point={foot} text="CESTAS" appear={vis(at(24) + 6, undefined, 8, 8)} offset={[120, 120]} accent={PALETTE.warning} size={28} />
      </>
    );
  },
};
