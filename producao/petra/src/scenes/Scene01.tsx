import { PALETTE } from "../theme";
import { project, ScreenTitle, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import type { CameraPose } from "../components/CameraController";
import { WorldLabel } from "../components/WorldLabel";
import { TREASURY } from "../components/siteConstants";

// Cena 1 · gancho: dentro do Siq, o Tesouro surge na saída da fenda; régua 39 M sobe pela fachada em "quase quarenta
// metros"; a câmera sobe e mostra o paredão coberto de fachadas; "COMO?" na pergunta final.

const stroke = { WebkitTextStroke: `6px ${PALETTE.outline}`, paintOrder: "stroke fill" as const };

/** Régua vertical projetada ao lado da fachada do Tesouro: 39 m no total, com a marca do 2º pavimento (tholos). */
export const FacadeRuler: React.FC<{ pose: CameraPose; reveal: number; title: string; sub?: string; height?: number; markY?: number; markLabel?: string }> = ({ pose, reveal, title, sub, height = TREASURY.h, markY = TREASURY.lowerH, markLabel = "2º andar · tholos" }) => {
  if (reveal <= 0.002) return null;
  const k = clamp(reveal, 0, 1);
  const P = (y: number): [number, number, number] => [TREASURY.x + 1.8, y, TREASURY.z - TREASURY.w / 2 - 2.2];
  const base = project(P(0), pose);
  const top = project(P(height * k), pose);
  if (!base.visible || !top.visible) return null;
  const full = project(P(height), pose);
  const right = full.x > 540;
  const color = PALETTE.warning;
  const mark = (y: number, label: string) => {
    if (y > height * k + 0.5) return null;
    const p = project(P(y), pose);
    return (
      <div key={label} style={{ position: "absolute", left: p.x - 16, top: p.y - 2, fontFamily: "Montserrat", fontWeight: 800, fontSize: 26, color, whiteSpace: "nowrap", ...stroke }}>
        <div style={{ position: "absolute", left: 0, top: 2, width: 32, height: 4, background: color, boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
        <div style={{ position: "absolute", left: right ? undefined : 44, right: right ? 44 : undefined, top: -14, textAlign: right ? "right" : "left" }}>{label}</div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: base.x - 2, top: Math.min(base.y, top.y), width: 4, height: Math.abs(base.y - top.y), background: color, boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
      {[base, top].map((p, i) => (
        <div key={i} style={{ position: "absolute", left: p.x - 9, top: p.y - 9, width: 18, height: 18, borderRadius: 9, background: color, border: `3px solid ${PALETTE.outline}` }} />
      ))}
      {mark(markY, markLabel)}
      {k > 0.97 ? (
        <div style={{ position: "absolute", left: right ? undefined : full.x + 56, right: right ? 1080 - full.x + 56 : undefined, top: Math.max(380, full.y - 36), textAlign: right ? "right" : "left" }}>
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
        <FacadeRuler pose={pose} reveal={ruler} title="39 m" sub="Al-Khazneh · séc. I d.C." />
        <WorldLabel pose={pose} point={[520, 40, 0]} text="SIQ · 1,2 KM" appear={vis(at(4), at(7))} offset={[0, -60]} accent={PALETTE.warning} size={30} />
        <ScreenTitle appear={vis(at(27))} text="COMO?" y={470} color={PALETTE.warning} />
      </>
    );
  },
};
