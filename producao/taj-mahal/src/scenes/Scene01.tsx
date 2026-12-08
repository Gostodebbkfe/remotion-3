import { PALETTE } from "../theme";
import { project, ScreenTitle, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import type { CameraPose } from "../components/CameraController";
import { WorldLabel } from "../components/WorldLabel";
import { DOME, TERRACE, TOMB } from "../components/siteConstants";

// Cena 1 · gancho: o Taj refletido no Yamuna; a régua 73 M sobe do jardim ao pináculo em "setenta e três metros"; a câmera
// câmera sobe em grua no "Quatro séculos" e mostra o conjunto inteiro (jardim, rio, cidade); "COMO?" na pergunta final.

const stroke = { WebkitTextStroke: `6px ${PALETTE.outline}`, paintOrder: "stroke fill" as const };

/** Régua vertical projetada ao lado do domo: do nível do jardim (73 m) ao pináculo, com a marca da linha do telhado. */
export const HeightRuler: React.FC<{ pose: CameraPose; reveal: number; title: string; sub?: string }> = ({ pose, reveal, title, sub }) => {
  if (reveal <= 0.002) return null;
  const k = clamp(reveal, 0, 1);
  const P = (y: number): [number, number, number] => [TOMB.x + DOME.radius + 6, y, TOMB.z];
  const b = project(P(TERRACE.top), pose);
  const t = project(P(TERRACE.top + (DOME.finialTop - TERRACE.top) * k), pose);
  if (!b.visible || !t.visible) return null;
  const full = project(P(DOME.finialTop), pose);
  const right = full.x > 540;
  const color = PALETTE.warning;
  const mark = project(P(TOMB.roof), pose);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: b.x - 2, top: Math.min(b.y, t.y), width: 4, height: Math.abs(b.y - t.y), background: color, boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
      {[b, t].map((p, i) => (
        <div key={i} style={{ position: "absolute", left: p.x - 9, top: p.y - 9, width: 18, height: 18, borderRadius: 9, background: color, border: `3px solid ${PALETTE.outline}` }} />
      ))}
      {TOMB.roof <= TERRACE.top + (DOME.finialTop - TERRACE.top) * k ? (
        <div style={{ position: "absolute", left: mark.x - 16, top: mark.y - 2 }}>
          <div style={{ position: "absolute", left: 0, top: 2, width: 32, height: 4, background: color, boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
          <div style={{ position: "absolute", left: right ? undefined : 44, right: right ? 44 : undefined, top: -14, fontFamily: "Montserrat", fontWeight: 800, fontSize: 26, color, whiteSpace: "nowrap", textAlign: right ? "right" : "left", ...stroke }}>TELHADO</div>
        </div>
      ) : null}
      {k > 0.97 ? (
        <div style={{ position: "absolute", left: right ? undefined : full.x + 40, right: right ? 1080 - full.x + 40 : undefined, top: Math.max(380, full.y - 36), padding: "10px 18px", borderRadius: 16, background: "rgba(8, 12, 20, 0.55)", textAlign: right ? "right" : "left" }}>
          <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 58, lineHeight: 1, color, ...stroke }}>{title}</div>
          {sub ? <div style={{ marginTop: 6, fontFamily: "Montserrat", fontWeight: 800, fontSize: 28, color: "#ffffff", whiteSpace: "pre", ...stroke }}>{sub}</div> : null}
        </div>
      ) : null}
    </div>
  );
};



export const GanchoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, frame, at, vis } = useSceneClock(scene);
    const ruler = clamp(track("ruler.reveal", frame, 0), 0, 1);
    return (
      <>
        <HeightRuler pose={pose} reveal={ruler} title="73 m" sub="Do jardim ao topo do pináculo" />
        <WorldLabel pose={pose} point={[0, 1, 450]} text="AGRA" appear={vis(at(18))} offset={[0, -30]} accent={PALETTE.accent} size={32} />
        <WorldLabel pose={pose} point={[0, 0, -200]} text="RIO YAMUNA" appear={vis(at(18))} offset={[0, -36]} accent={PALETTE.accent} size={30} />
        <ScreenTitle appear={vis(at(29))} text="COMO?" y={470} color={PALETTE.warning} />
      </>
    );
  },
};
