import { PALETTE } from "../theme";
import { project, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import type { CameraPose } from "../components/CameraController";
import { COLOSSEUM_H, LEVEL_Y } from "../components/siteConstants";

// Cena 1 · gancho: o Coliseu como está hoje — o anel norte de pé (48 m), o sul sem o anel externo. Em "quarenta e oito
// metros" a régua vertical desenha a altura do muro externo ao lado do toco leste. Sem título: a narração faz "Como?".

const stroke = { WebkitTextStroke: `6px ${PALETTE.outline}`, paintOrder: "stroke fill" as const };

/** Régua vertical projetada ao lado do anel norte: 48 m no total, com a marca do ático. */
export const HeightRuler: React.FC<{ pose: CameraPose; reveal: number; side: [number, number]; title: string; sub?: string }> = ({ pose, reveal, side, title, sub }) => {
  if (reveal <= 0.002) return null;
  const k = clamp(reveal, 0, 1);
  const P = (y: number): [number, number, number] => [side[0], y, side[1]];
  const base = project(P(0), pose);
  const top = project(P(COLOSSEUM_H * k), pose);
  if (!base.visible || !top.visible) return null;
  const full = project(P(COLOSSEUM_H), pose);
  const right = full.x > 540;
  const color = PALETTE.warning;
  const mark = (y: number, label: string) => {
    if (y > COLOSSEUM_H * k + 0.5) return null;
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
      {mark(LEVEL_Y[3], "34 m · ático")}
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
    const { pose, frame } = useSceneClock(scene);
    const ruler = clamp(track("ruler.reveal", frame, 0), 0, 1);
    // pé da régua: logo atrás do toco LESTE do anel norte (onde hoje está o contraforte de Valadier)
    const side: [number, number] = [97.5, -4];
    return (
      <>
        <HeightRuler pose={pose} reveal={ruler} side={side} title="48 m" sub="muro externo · ano 80 d.C." />
      </>
    );
  },
};
