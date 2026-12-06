import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { useSceneClock, type SceneProps } from "./common";
import { HeightRuler } from "./Scene01";

/** Vetor unitário horizontal perpendicular à direção da câmera (lado direito da tela). */
const sideOf = (pose: Parameters<typeof project>[1]): [number, number] => {
  const dx = pose.target[0] - pose.position[0], dz = pose.target[2] - pose.position[2], L = Math.hypot(dx, dz) || 1;
  return [-dz / L, dx / L];
};
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { project } from "./common";
import { TOP_Y, halfWidth } from "../components/towerConstants";

// Cena 7 · como (4): o topo em março de 1889 (bandeira sobe; névoa de altitude) → a torre inteira de lado com o vento:
// régua 300 m, rótulo das curvas que seguem o vento e a chamada do balanço (6–9 cm, exagerado ×20 — declarado).

export const TopoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const dims = clamp(track("dims.height", frame, 0), 0, 1);
    const sway = clamp(track("callout.sway", frame, 0), 0, 1);
    const top = project([0, TOP_Y + 3, 0], pose);
    const curve: [number, number, number] = [halfWidth(16) + 1, 16, 0];
    return (
      <>
        <HeightRuler pose={pose} reveal={dims} side={[sideOf(pose)[0] * 21, sideOf(pose)[1] * 21]} title="300 m" sub="A ESTRUTURA MAIS ALTA DO MUNDO" levels={false} />
        <WorldLabel pose={pose} point={curve} text="A CURVA SEGUE O VENTO" appear={vis(at(18) + 4, at(25) - 2, 8, 8)} offset={[200, 0]} accent={PALETTE.positive} size={28} />
        {sway > 0.002 && top.visible ? (
          <div style={{ position: "absolute", left: Math.min(1080 - 330, Math.max(90, top.x - 160)), top: Math.max(330, top.y - 20), opacity: Math.min(1, sway), translate: `0px ${(1 - sway) * 14}px`, padding: "10px 22px", borderRadius: 22, background: "rgba(10, 20, 32, 0.86)", border: `3px solid ${PALETTE.warning}`, fontFamily: "Montserrat", fontWeight: 800, fontSize: 30, color: "#ffffff", whiteSpace: "pre", boxShadow: "0 10px 22px rgba(0,0,0,0.35)", pointerEvents: "none" }}>
            BALANÇO NO TOPO: 6–9 cm
            <div style={{ fontSize: 22, color: PALETTE.warning, marginTop: 2 }}>no vídeo, exagerado ×20</div>
          </div>
        ) : null}
      </>
    );
  },
};
