import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { InfoPanel, LocationCard, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { terrain } from "../components/wallConstants";

// Cena 4 · muitas muralhas: no plano geral, a lista de dinastias (Qin · Han · Jin · Ming) aparece linha a linha;
// a ficha "221 a.C. · Qin Shi Huang" cobre a virada para o dia e a transformação da muralha em terra socada
// (wall.era 1 → 0); no close do muro de terra, os rótulos TERRA SOCADA e TRABALHADORES.

const DYNASTIES = ["QIN · 221 a.C.", "HAN", "JIN", "MING · 1368–1644"];

export const QinScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const rows = clamp(track("dynasty.rows", frame, 0), 0, 4);
    const hide = clamp(track("dynasty.hide", frame, 1), 0, 1);
    const card = clamp(track("card.qin", frame, 0), 0, 1);
    const layers = clamp(track("earth.layers", frame, 0), 0, 1);
    const wallFace: [number, number, number] = [-2, terrain(-2, 0) + 1.9, 1.3];
    const workers: [number, number, number] = [-6, terrain(-6, 2.9) + 0.9, 2.9];
    return (
      <>
        <InfoPanel x={560} y={700} width={460} title="DINASTIAS" rows={DYNASTIES.map((d, i) => ({ label: d, on: rows >= i + 0.98, accent: i === 0 || i === 3 ? PALETTE.warning : undefined }))} opacity={hide * vis(at(6) - 2, undefined, 8, 2)} accent={PALETTE.warning} titleSize={26} />
        <LocationCard label="221 a.C. · QIN SHI HUANG" sub="Os muros do norte, ligados em terra socada" opacity={card} />
        <WorldLabel pose={pose} point={wallFace} text="TERRA SOCADA" appear={layers * vis(at(29) - 2)} offset={[150, -60]} accent={PALETTE.warning} size={34} />
        <WorldLabel pose={pose} point={workers} text="TRABALHADORES" appear={vis(at(26) + 8, at(29) - 2)} offset={[160, -90]} accent={PALETTE.accent} size={32} />
      </>
    );
  },
};
