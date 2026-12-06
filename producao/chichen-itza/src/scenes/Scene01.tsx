import { PALETTE } from "../theme";
import { project, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import type { CameraPose } from "../components/CameraController";
import { PLATFORM_Y, TEMPLE_Y } from "../components/siteConstants";

// Cena 1 · gancho: El Castillo visto do norte; em "30 metros" a régua vertical desenha a altura ao lado da pirâmide
// (24 m de terraços + 6 m de templo). Sem título de perguntas na tela: a narração já faz "Como? E por que?".

const stroke = { WebkitTextStroke: `6px ${PALETTE.outline}`, paintOrder: "stroke fill" as const };

/** Régua vertical projetada ao lado da pirâmide: 30 m no total, com a marca da plataforma (24 m). */
export const HeightRuler: React.FC<{ pose: CameraPose; reveal: number; side: [number, number]; title: string; sub?: string }> = ({ pose, reveal, side, title, sub }) => {
  if (reveal <= 0.002) return null;
  const k = clamp(reveal, 0, 1);
  const P = (y: number): [number, number, number] => [side[0], y, side[1]];
  const base = project(P(0), pose);
  const top = project(P(TEMPLE_Y * k), pose);
  if (!base.visible || !top.visible) return null;
  const full = project(P(TEMPLE_Y), pose);
  const right = full.x > 540; // régua à direita da pirâmide → textos das marcas voltados para a pirâmide (esquerda)
  const color = PALETTE.warning;
  const mark = (y: number, label: string) => {
    if (y > TEMPLE_Y * k + 0.5) return null;
    const p = project(P(y), pose);
    return (
      <div key={label} style={{ position: "absolute", left: p.x - 16, top: p.y - 2, fontFamily: "Montserrat", fontWeight: 800, fontSize: 26, color, whiteSpace: "pre", ...stroke }}>
        <div style={{ position: "absolute", left: 0, top: 2, width: 32, height: 4, background: color, boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
        <div style={{ position: "absolute", left: right ? undefined : 44, right: right ? 44 : undefined, top: -14, textAlign: right ? "right" : "left" }}>{label}</div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: base.x - 2, top: Math.min(base.y, top.y), width: 4, height: Math.abs(base.y - top.y), background: color, boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
      {[base, top].map((p, i) => (
        <div key={i} style={{ position: "absolute", left: p.x - 9, top: p.y - 9, width: 18, height: 18, borderRadius: 9, background: color, border: "3px solid #fff", boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
      ))}
      {mark(PLATFORM_Y, "24 m")}
      {k > 0.97 ? (
        <div style={{ position: "absolute", left: right ? undefined : full.x + 56, right: right ? 1080 - full.x + 56 : undefined, top: Math.max(380, full.y - 36), opacity: Math.min(1, (k - 0.97) * 40), textAlign: right ? "right" : "left" }}>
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
    // pé da régua: em frente à ponta LESTE da face norte (lado livre da tela no enquadramento do gancho — a base da
    // pirâmide ocupa mais que a largura do quadro; sondado em scripts/ruler-probe.ts: linha em x≈110 px).
    const side: [number, number] = [24, -31];
    return (
      <>
        <HeightRuler pose={pose} reveal={ruler} side={side} title="30 m" />
      </>
    );
  },
};
