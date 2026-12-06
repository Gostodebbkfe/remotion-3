import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { InfoPanel, Tag, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { brazierX, SENTRY_INDEX } from "../components/wallConstants";

// Cena 2 · o código de fogo: close do topo da torre da sentinela — a fogueira acende (fire.count), o canhão
// dispara (cannon.recoil/flash) e o painel com a regra Ming (1466) preenche as 5 linhas (code.rows).

const ROWS = [
  { label: "1 fogo + 1 tiro", value: "100" },
  { label: "2 fogos", value: "500" },
  { label: "3 fogos", value: "1.000" },
  { label: "4 fogos", value: "5.000" },
  { label: "5 fogos", value: "10.000" },
];

export const CodigoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const rows = clamp(track("code.rows", frame, 0), 0, 5);
    const aPanel = vis(at(14) - 2, undefined, 10, 12);
    const firstBrazier: [number, number, number] = [brazierX(SENTRY_INDEX, 0), 22.0, 1.6];
    return (
      <>
        <WorldLabel pose={pose} point={firstBrazier} text="FOGUEIRA" appear={vis(at(0) + 8, at(8) + 10)} offset={[120, -120]} accent={PALETTE.fire} size={34} />
        <WorldLabel pose={pose} point={[-2.0, 21.9, 1.25]} text="CANHÃO" appear={vis(at(16) - 6, at(19) + 12)} offset={[130, -80]} accent={PALETTE.info} size={34} />
        <Tag x={540} y={1210} text="DE NOITE: CHAMA · DE DIA: FUMAÇA" appear={vis(at(2), at(8) + 6)} accent={PALETTE.fire} size={32} />
        <InfoPanel x={560} y={720} width={460} title="REGRA MING · 1466" rows={ROWS.map((r, i) => ({ ...r, on: rows >= i + 0.98, accent: i === 4 ? PALETTE.warning : PALETTE.positive }))} opacity={aPanel} accent={PALETTE.info} />
      </>
    );
  },
};
