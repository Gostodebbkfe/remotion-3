import { PALETTE } from "../theme";
import { ScreenTitle, project, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { FLAG_Y, LEVEL1_Y, LEVEL2_Y } from "../components/towerConstants";

// Cena 1 · gancho: a torre completa em 1889 vista do Trocadéro; em "300 metros" a régua vertical desenha a altura ao
// lado da torre (com os andares marcados), em "20 anos" a etiqueta do prazo e em "Como... por que" as duas perguntas.

const stroke = { WebkitTextStroke: `6px ${PALETTE.outline}`, paintOrder: "stroke fill" as const };

/** Régua vertical projetada ao lado da torre (x lateral): altura total + marcas dos andares. Reutilizada na cena 7. */
export const HeightRuler: React.FC<{ pose: Parameters<typeof project>[1]; reveal: number; side: [number, number]; title: string; sub?: string; levels?: boolean }> = ({ pose, reveal, side, title, sub, levels = true }) => {
  if (reveal <= 0.002) return null;
  const k = clamp(reveal, 0, 1);
  const P = (y: number): [number, number, number] => [side[0], y, side[1]];
  const base = project(P(0), pose);
  const top = project(P(FLAG_Y * k), pose);
  if (!base.visible || !top.visible) return null;
  const full = project(P(FLAG_Y), pose);
  const right = full.x > 540; // régua à direita da torre → textos das marcas voltados para a torre (esquerda)
  const color = PALETTE.warning;
  const mark = (y: number, label: string, dy = 0) => {
    const p = project(P(y), pose);
    if (y > FLAG_Y * k + 0.5) return null;
    return (
      <div key={label} style={{ position: "absolute", left: p.x - 16, top: p.y - 2 + dy, fontFamily: "Montserrat", fontWeight: 800, fontSize: 26, color, whiteSpace: "pre", ...stroke }}>
        <div style={{ position: "absolute", left: 0, top: 2, width: 32, height: 4, background: color, boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
        <div style={{ position: "absolute", left: right ? undefined : 44, right: right ? 44 : undefined, top: -14, textAlign: right ? "right" : "left" }}>{label}</div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: base.x - 2, top: Math.min(base.y, top.y), width: 4, height: Math.abs(base.y - top.y), background: color, boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
      {[base, top].map((p, i) => (
        <div key={i} style={{ position: "absolute", left: p.x - 9, top: p.y - 9, width: 18, height: 18, borderRadius: 9, background: color, border: `3px solid #fff`, boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
      ))}
      {levels ? mark(LEVEL1_Y, "57 m · 1º ANDAR", -36) : null}
      {levels ? mark(LEVEL2_Y, "115 m · 2º ANDAR", -36) : null}
      {k > 0.97 ? (
        <div style={{ position: "absolute", left: full.x < 540 ? full.x + 56 : undefined, right: full.x < 540 ? undefined : 1080 - full.x + 56, top: Math.max(380, full.y - 36), opacity: Math.min(1, (k - 0.97) * 40), textAlign: full.x < 540 ? "left" : "right" }}>
          <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 58, lineHeight: 1, color, ...stroke }}>{title}</div>
          {sub ? <div style={{ marginTop: 6, fontFamily: "Montserrat", fontWeight: 800, fontSize: 28, color: "#ffffff", whiteSpace: "pre", ...stroke }}>{sub}</div> : null}
        </div>
      ) : null}
    </div>
  );
};

export const GanchoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const ruler = clamp(track("ruler.reveal", frame, 0), 0, 1);
    // a régua fica do lado da torre mais livre da tela (câmera do norte: +x fica à esquerda)
    // lado direito da tela: perpendicular horizontal à direção da câmera (cross(dir, up))
    const dx = pose.target[0] - pose.position[0], dz = pose.target[2] - pose.position[2], L = Math.hypot(dx, dz) || 1;
    const side: [number, number] = [(-dz / L) * 21, (dx / L) * 21];
    const prazo = project([0, 70, 0], pose);
    return (
      <>
        <HeightRuler pose={pose} reveal={ruler} side={side} title="300 m" sub="A TORRE MAIS ALTA DO MUNDO" />
        {prazo.visible && vis(at(9) + 2, at(14) - 4, 8, 8) > 0.002 ? (
          <div style={{ position: "absolute", left: prazo.x - 170, top: prazo.y + 120, translate: "-50% 0px", opacity: vis(at(9) + 2, at(14) - 4, 8, 8), padding: "8px 20px", borderRadius: 22, background: "rgba(10, 20, 32, 0.86)", border: `3px solid ${PALETTE.negative}`, fontFamily: "Montserrat", fontWeight: 800, fontSize: 32, color: "#ffffff", whiteSpace: "pre", boxShadow: "0 10px 22px rgba(0,0,0,0.35)" }}>
            PRAZO: 20 ANOS
          </div>
        ) : null}
        <ScreenTitle appear={vis(at(15) + 2, undefined, 8, 10)} text="COMO?  E POR QUE" sub="ela ainda está lá?" y={1110} color={PALETTE.warning} />
      </>
    );
  },
};
