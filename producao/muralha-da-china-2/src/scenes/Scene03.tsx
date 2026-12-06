import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { InfoPanel, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { GATE_SIZE } from "../components/wallConstants";

// Cena 3 · por quê (2): o portão-fortaleza de dia; as portas abrem em "portões" (gate.open) e a caravana
// esquemática atravessa. Painel 2D "FRONTEIRA VIVA" com as 4 funções, acesas conforme a narração.

export const FronteiraScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const open = clamp(track("gate.open", frame, 0), 0, 1);
    const doors: [number, number, number] = [40, 3.1, GATE_SIZE.z1 + 0.4];
    const caravan: [number, number, number] = [41.2, 1.6, 8.0];
    const aPanel = vis(at(3) + 4, undefined, 10, 10);
    const rows = [
      { label: "DEFESA", on: frame >= at(4), accent: PALETTE.negative },
      { label: "COMÉRCIO · ROTA DA SEDA", on: frame >= at(9), accent: PALETTE.info },
      { label: "IMPOSTOS", on: frame >= at(14), accent: PALETTE.warning },
      { label: "QUEM ENTRA E SAI", on: frame >= at(17), accent: PALETTE.positive },
    ];
    return (
      <>
        <WorldLabel pose={pose} point={doors} text={open > 0.5 ? "PORTÕES" : "PORTÃO FECHADO"} appear={vis(at(6) + 4, at(14) + 6, 8, 8)} offset={[-170, -30]} accent={PALETTE.info} size={34} />
        <WorldLabel pose={pose} point={caravan} text="CARAVANA · ESQUEMÁTICO" appear={vis(at(9) + 2, at(16), 8, 8)} offset={[170, -60]} accent={PALETTE.earth} size={28} />
        <InfoPanel x={90} y={560} width={440} title="FRONTEIRA VIVA" rows={rows} opacity={aPanel} accent={PALETTE.info} titleSize={28} />
      </>
    );
  },
};
