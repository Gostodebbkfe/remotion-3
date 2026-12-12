import { clamp, type Vec3 } from "../utils/animation";
import type { ScenePlan } from "../data/scenes";
import { wordLocal, type VoKey } from "../utils/timing";
import { useCurrentFrame } from "remotion";
import { cameraPoseAt } from "../components/CameraController";
import { PALETTE, SAFE } from "../theme";
import { WIDTH, HEIGHT } from "../utils/timing";
import { projectPoint, type CameraPose } from "../components/CameraController";

// Peças 2D compartilhadas pelas camadas de cena: rótulos de mundo, linhas de cota, régua e título.

export type SceneProps = { scene: ScenePlan };

/** 0→1 dentro da janela [from, to), com fades curtos nas bordas. */
export const window01 = (frame: number, from: number, to: number, fadeIn = 8, fadeOut = 8) =>
  Math.min(1, Math.max(0, (frame - from) / fadeIn)) * Math.min(1, Math.max(0, (to - frame) / fadeOut));

export const project = (p: Vec3, pose: CameraPose) => projectPoint(pose, p, WIDTH, HEIGHT);

const pill = (color: string, fontSize = 32) => ({
  padding: "8px 20px",
  borderRadius: 22,
  background: "rgba(10, 20, 32, 0.86)",
  border: `3px solid ${color}`,
  fontFamily: "Montserrat",
  fontWeight: 800,
  fontSize,
  color: "#ffffff",
  whiteSpace: "pre" as const,
  boxShadow: "0 10px 22px rgba(0,0,0,0.35)",
});

/** Linha de cota entre dois pontos do mundo com o texto no meio (esquemática). */
export const DimLine: React.FC<{ pose: CameraPose; a: Vec3; b: Vec3; text: string; appear: number; color?: string; offset?: [number, number] }> = ({ pose, a, b, text, appear, color = PALETTE.accent, offset = [0, 0] }) => {
  if (appear <= 0.002) return null;
  const pa = project(a, pose);
  const pb = project(b, pose);
  if (!pa.visible || !pb.visible) return null;
  const mx = (pa.x + pb.x) / 2 + offset[0];
  const my = (pa.y + pb.y) / 2 + offset[1];
  const len = Math.hypot(pb.x - pa.x, pb.y - pa.y);
  const ang = (Math.atan2(pb.y - pa.y, pb.x - pa.x) * 180) / Math.PI;
  const t = Math.min(1, appear);
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: t }}>
      <div style={{ position: "absolute", left: pa.x, top: pa.y, width: len * t, height: 4, background: color, transformOrigin: "0 50%", rotate: `${ang}deg`, boxShadow: "0 0 0 2px rgba(10,20,32,0.55)" }} />
      {[pa, pb].map((p, i) => (
        <div key={i} style={{ position: "absolute", left: p.x - 7, top: p.y - 7, width: 14, height: 14, borderRadius: 7, background: color, border: "3px solid #fff", boxShadow: "0 0 0 2px rgba(10,20,32,0.6)" }} />
      ))}
      <div style={{ position: "absolute", left: mx, top: my, translate: "-50% -50%", ...pill(color) }}>{text}</div>
    </div>
  );
};

/** Régua vertical na lateral da tela (escala esquemática). */
export const ScaleBar: React.FC<{ appear: number; topLabel: string; bottomLabel: string; color?: string; x?: number; height?: number; top?: number }> = ({ appear, topLabel, bottomLabel, color = PALETTE.accent, x = SAFE.side + 26, height = 520, top = 420 }) => {
  if (appear <= 0.002) return null;
  const stroke = { WebkitTextStroke: `6px ${PALETTE.outline}`, paintOrder: "stroke fill" as const };
  return (
    <div style={{ position: "absolute", left: x, top, width: 60, height, opacity: appear, translate: `${(1 - appear) * -30}px 0px`, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 28, top: 0, bottom: 0, width: 4, background: color, boxShadow: "0 0 0 2px rgba(10,20,32,0.55)" }} />
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <div key={t} style={{ position: "absolute", left: 14, top: t * height - 2, width: 32, height: 4, background: color, boxShadow: "0 0 0 2px rgba(10,20,32,0.55)" }} />
      ))}
      <div style={{ position: "absolute", left: 54, top: -18, fontFamily: "Montserrat", fontWeight: 800, fontSize: 34, color, whiteSpace: "pre", ...stroke }}>{topLabel}</div>
      <div style={{ position: "absolute", left: 54, top: height - 18, fontFamily: "Montserrat", fontWeight: 800, fontSize: 34, color, whiteSpace: "pre", ...stroke }}>{bottomLabel}</div>
    </div>
  );
};

/** Texto grande no terço superior (título de cena / pergunta). */
export const ScreenTitle: React.FC<{ appear: number; text: string; sub?: string; y?: number; color?: string }> = ({ appear, text, sub, y = 420, color = "#ffffff" }) => {
  if (appear <= 0.002) return null;
  const stroke = { WebkitTextStroke: `10px ${PALETTE.outline}`, paintOrder: "stroke fill" as const };
  return (
    <div style={{ position: "absolute", left: SAFE.side, right: SAFE.side, top: y, textAlign: "center", opacity: appear, translate: `0px ${(1 - appear) * 20}px`, pointerEvents: "none" }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 72, lineHeight: 1.05, color, ...stroke, textShadow: "0 8px 18px rgba(0,0,0,0.4)" }}>{text}</div>
      {sub ? <div style={{ marginTop: 10, fontFamily: "Montserrat", fontWeight: 700, fontSize: 36, color: "#ffffff", WebkitTextStroke: `7px ${PALETTE.outline}`, paintOrder: "stroke fill" }}>{sub}</div> : null}
    </div>
  );
};

// ------------------------------------------------------------------ painel de informações 2D
export type PanelRow = { label: string; value?: string; on: boolean; accent?: string };

/** Painel escuro semitransparente com título e linhas (as apagadas ficam com 35 % de opacidade). */
export const InfoPanel: React.FC<{ x: number; y: number; width: number; title: string; rows: PanelRow[]; opacity: number; accent?: string; titleSize?: number }> = ({ x, y, width, title, rows, opacity, accent = PALETTE.accent, titleSize = 30 }) => {
  if (opacity <= 0.002) return null;
  // clamp p/ painel nunca vazar da tela (review v5: painel do s4 cortado na borda direita)
  const cx = Math.min(Math.max(x, 24), 1080 - width - 24);
  const cy = Math.min(Math.max(y, 130), 1920 - 460);
  const stroke = { WebkitTextStroke: `6px ${PALETTE.outline}`, paintOrder: "stroke fill" as const };
  return (
    <div style={{ position: "absolute", left: cx, top: cy, width, opacity: Math.min(1, opacity), translate: `${(1 - Math.min(1, opacity)) * 24}px 0px`, padding: "18px 22px 16px", borderRadius: 22, background: "rgba(10, 20, 32, 0.84)", border: `3px solid ${accent}`, boxShadow: "0 10px 22px rgba(0,0,0,0.35)", pointerEvents: "none" }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: titleSize, color: accent, letterSpacing: 0.5, marginBottom: 10, whiteSpace: "pre" }}>{title}</div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16, padding: "7px 0", borderTop: i ? "2px solid rgba(255,255,255,0.10)" : "none", opacity: r.on ? 1 : 0.32, fontFamily: "Montserrat", fontWeight: 800, fontSize: 34, color: "#ffffff", whiteSpace: "pre", ...stroke }}>
          <span>{r.label}</span>
          {r.value ? <span style={{ color: r.accent ?? PALETTE.warning }}>{r.value}</span> : null}
        </div>
      ))}
    </div>
  );
};

/** Pílula 2D (etiqueta solta na tela). */
export const Tag: React.FC<{ x: number; y: number; text: string; appear: number; accent?: string; size?: number }> = ({ x, y, text, appear, accent = PALETTE.accent, size = 34 }) => {
  if (appear <= 0.002) return null;
  // pins ancorados no mundo: some quando o anchor sai da área segura (review v5: pins cortados na borda)
  if (x < 90 || x > 990 || y < 120 || y > 1830) return null;
  // clamp horizontal pela largura estimada do texto (review v6.1: chip meio fora da tela)
  const half = (text.length * size * 0.62) / 2 + size * 0.6;
  x = Math.min(Math.max(x, half + 12), 1080 - half - 12);
  const a = Math.min(1, appear);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(0.8 + 0.2 * a), opacity: a, padding: `${size * 0.3}px ${size * 0.6}px`, borderRadius: size * 0.5, background: "rgba(10, 20, 32, 0.86)", border: `3px solid ${accent}`, fontFamily: "Montserrat", fontWeight: 800, fontSize: size, color: "#ffffff", whiteSpace: "pre", boxShadow: "0 10px 22px rgba(0,0,0,0.35)", pointerEvents: "none" }}>
      {text}
    </div>
  );
};

/** Pássaros distantes cruzando o céu (asas batendo) — vida extra no hook e no fecho (review v6.4). */
export const Birds: React.FC<{ appear: number; y?: number; speed?: number }> = ({ appear, y = 260, speed = 1.6 }) => {
  const frame = useCurrentFrame();
  if (appear <= 0.02) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const x = ((frame * (speed + i * 0.3) + i * 420) % 1400) - 140;
        const yy = y + i * 64 + Math.sin((frame + i * 40) * 0.045) * 16;
        const fl = Math.sin((frame + i * 13) * 0.32) * 16;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: yy, opacity: appear * 0.75, pointerEvents: "none" }}>
            <div style={{ width: 24, height: 4, background: "#26303e", borderRadius: 2, rotate: `${-16 - fl}deg` }} />
            <div style={{ width: 24, height: 4, background: "#26303e", borderRadius: 2, rotate: `${16 + fl}deg`, translate: "10px -3px" }} />
          </div>
        );
      })}
    </>
  );
};

/** Trilha de subida desenhada sobre o corte transversal (cena 2): polilinha projetada pelos
    pontos 3D da encosta, revelada pela trilha "climb.draw" (0→1), com um marco por etapa. */
export const ClimbPath: React.FC<{ pose: CameraPose; pts: Vec3[]; progress: number; color?: string }> = ({ pose, pts, progress, color = PALETTE.warning }) => {
  const pr = clamp(progress, 0, 1);
  const pp = pts.map((p) => project(p, pose));
  if (pp.length < 2 || pr <= 0.002 || !pp.every((q) => q.visible)) return null;
  const segs = [0];
  let total = 0;
  for (let i = 1; i < pp.length; i++) {
    total += Math.hypot(pp[i].x - pp[i - 1].x, pp[i].y - pp[i - 1].y);
    segs.push(total);
  }
  const drawn = total * pr;
  const d = pp.map((q, i) => `${i ? "L" : "M"}${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" ");
  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <path d={d} fill="none" stroke={PALETTE.outline} strokeWidth={12} strokeDasharray={`${drawn} ${total + 20}`} strokeLinecap="round" opacity={0.55} />
      <path d={d} fill="none" stroke={color} strokeWidth={6} strokeDasharray={`${drawn} ${total + 20}`} strokeLinecap="round" opacity={0.95} />
      {pp.map((q, i) =>
        segs[i] <= drawn ? <circle key={i} cx={q.x} cy={q.y} r={10} fill={color} stroke={PALETTE.outline} strokeWidth={4} /> : null,
      )}
    </svg>
  );
};

// ------------------------------------------------------------------ relógio da cena
/** Tudo que uma camada de cena precisa: frame global, limites, pose da câmera e frame global de cada palavra. */
export const useSceneClock = (scene: ScenePlan) => {
  // dentro de <Sequence> o useCurrentFrame() é LOCAL; tudo aqui trabalha em frames GLOBAIS
  const frame = scene.startFrame + useCurrentFrame();
  const pose = cameraPoseAt(frame);
  const start = scene.startFrame;
  const end = scene.startFrame + scene.durationInFrames;
  const key = scene.voKey as VoKey;
  /** Frame GLOBAL em que a palavra `i` da fala desta cena começa. */
  const at = (i: number) => start + wordLocal(key, i);
  /** 0→1 entrando em `from` (frame global), saindo no fim da cena. */
  const vis = (from: number, to = end, fadeIn = 8, fadeOut = 10) => window01(frame, from, to, fadeIn, fadeOut);
  return { frame, pose, start, end, at, vis };
};

/** 0→1 com fade de entrada/saída de 8 frames. */
export const ramp = (frame: number, from: number, to: number) => window01(frame, from, to);

// ------------------------------------------------------------------ ficha de localização
/** 0→1 entrando em `start` (frames locais) ao longo de `len` frames. */
export const cardIn = (local: number, start: number, len: number) => clamp((local - start) / len, 0, 1);
/** 1→0 saindo em `start` ao longo de `len` frames. */
export const cardOut = (local: number, start: number, len: number) => 1 - clamp((local - start) / len, 0, 1);

/** Ficha de localização em tela cheia: cobre a viagem da câmera entre o diorama e a oficina. */
/** Ficha compacta (v2): um cartão escuro no meio da tela, SEM cobrir o diorama — a v1 usava um intertítulo de tela
 *  cheia; aqui a torre precisa continuar visível por trás. `y` = topo do cartão. */
export const LocationCard: React.FC<{ label: string; sub?: string; opacity: number; y?: number }> = ({ label, sub, opacity, y = 380 }) => {
  if (opacity <= 0.002) return null;
  const k = Math.min(1, opacity);
  const stroke = { WebkitTextStroke: `6px ${PALETTE.outline}`, paintOrder: "stroke fill" as const };
  return (
    <div style={{ position: "absolute", left: SAFE.side, right: SAFE.side, top: y, opacity: k, translate: `0px ${(1 - k) * 18}px`, pointerEvents: "none" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "20px 28px 18px", borderRadius: 22, background: "rgba(10, 20, 32, 0.84)", border: `3px solid ${PALETTE.accent}`, boxShadow: "0 10px 22px rgba(0,0,0,0.35)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <svg width="40" height="40" viewBox="0 0 64 64">
            <circle cx="32" cy="24" r="14" fill="none" stroke={PALETTE.accent} strokeWidth="6" />
            <circle cx="32" cy="24" r="5" fill={PALETTE.accent} />
            <path d="M32 38 L32 60" stroke={PALETTE.accent} strokeWidth="6" strokeLinecap="round" />
          </svg>
          <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 44, lineHeight: 1.1, color: "#ffffff", textAlign: "center", letterSpacing: 1, ...stroke }}>{label}</div>
        </div>
        <div style={{ width: 160, height: 4, background: PALETTE.accent, borderRadius: 2 }} />
        {sub ? <div style={{ fontFamily: "Montserrat", fontWeight: 700, fontSize: 28, lineHeight: 1.2, color: PALETTE.accent, textAlign: "center", ...stroke }}>{sub}</div> : null}
      </div>
    </div>
  );
};
