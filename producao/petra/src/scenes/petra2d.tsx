import { PALETTE, SAFE } from "../theme";
import { clamp, type Vec3 } from "../utils/animation";
import { projectPoint, type CameraPose } from "../components/CameraController";
import { WIDTH, HEIGHT } from "../utils/timing";

// Peças 2D das cenas de Petra: pin (marcador projetado com etiqueta curta), contador (número que sobe), selo (✔ ano),
// corte transversal esquemático (fachada = rocha), rota pontilhada (cena 2) e o "✖ andaime" (cena 4).
// Tudo é função pura do frame (via `appear` 0–1) — nada entra sem animação.

const FONT = "Montserrat";
const stroke = (px: number) => ({ WebkitTextStroke: `${px}px ${PALETTE.outline}`, paintOrder: "stroke fill" as const });

export type PinProps = { pose: CameraPose; point: Vec3; text: string; appear: number; accent?: string; dx?: number; dy?: number; size?: number };

/** Pino: ponto no mundo → linha guia → etiqueta. `dx`/`dy` = deslocamento da etiqueta em px (padrão para a direita). */
export const Pin: React.FC<PinProps> = ({ pose, point, text, appear, accent = PALETTE.warning, dx = 70, dy = -60, size = 26 }) => {
  if (appear <= 0.002) return null;
  const p = projectPoint(pose, point, WIDTH, HEIGHT);
  if (!p.visible) return null;
  const a = clamp(appear, 0, 1);
  const lx = p.x + dx * a;
  const ly = p.y + dy * a;
  const len = Math.hypot(lx - p.x, ly - p.y);
  const ang = (Math.atan2(ly - p.y, lx - p.x) * 180) / Math.PI;
  const w = text.length * size * 0.66 + size * 0.9;
  const left = dx >= 0 ? lx : lx - w;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: Math.min(1, a * 1.6) }}>
      <div style={{ position: "absolute", left: p.x, top: p.y, width: len * a, height: 3, background: accent, transformOrigin: "0 50%", rotate: `${ang}deg`, boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
      <div style={{ position: "absolute", left: p.x - 8, top: p.y - 8, width: 16, height: 16, borderRadius: 8, background: accent, border: "3px solid #fff", boxShadow: `0 0 0 2px ${PALETTE.outline}`, scale: String(clamp(a * 1.4, 0, 1.1)) }} />
      <div style={{ position: "absolute", left: Math.min(WIDTH - SAFE.side - w, Math.max(SAFE.side, left)), top: Math.min(SAFE.bottom - size * 2, Math.max(SAFE.badgeTop + 110, ly - size * 0.9)), padding: `${size * 0.22}px ${size * 0.5}px`, borderRadius: size * 0.5, background: "rgba(10, 20, 32, 0.88)", border: `3px solid ${accent}`, fontFamily: FONT, fontWeight: 800, fontSize: size, color: "#fff", whiteSpace: "pre", lineHeight: 1.1, boxShadow: "0 8px 18px rgba(0,0,0,0.35)" }}>
        {text}
      </div>
    </div>
  );
};

export type CounterProps = { x: number; y: number; value: number; appear: number; label?: string; sub?: string; color?: string; size?: number; format?: (n: number) => string; align?: "left" | "center" | "right" };

/** Número grande que conta até `value` (com rótulo e subtítulo), com contorno para ler sobre o 3D. */
export const Counter: React.FC<CounterProps> = ({ x, y, value, appear, label, sub, color = PALETTE.warning, size = 96, format = (n) => Math.round(n).toLocaleString("pt-BR"), align = "center" }) => {
  if (appear <= 0.002) return null;
  const a = clamp(appear, 0, 1);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: `${align === "center" ? "-50%" : align === "right" ? "-100%" : "0px"} ${(1 - a) * 16}px`, opacity: a, textAlign: align, pointerEvents: "none", whiteSpace: "pre" }}>
      {label ? <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: size * 0.36, color: "#fff", ...stroke(5) }}>{label}</div> : null}
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, color, ...stroke(8), fontVariantNumeric: "tabular-nums" }}>{format(value)}</div>
      {sub ? <div style={{ marginTop: 6, fontFamily: FONT, fontWeight: 800, fontSize: size * 0.3, color: "#fff", ...stroke(5) }}>{sub}</div> : null}
    </div>
  );
};

export type StampProps = { x: number; y: number; year: string; title: string; sub?: string; appear: number };

/** Selo "✔ 1985" — cartão verde com o ano em grande. */
export const Stamp: React.FC<StampProps> = ({ x, y, year, title, sub, appear }) => {
  if (appear <= 0.002) return null;
  const a = clamp(appear, 0, 1);
  const s = 0.8 + 0.2 * Math.min(1, a * 1.3);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(s), opacity: Math.min(1, a * 1.5), pointerEvents: "none", display: "flex", alignItems: "center", gap: 18, padding: "16px 28px", borderRadius: 26, background: "rgba(10, 20, 32, 0.88)", border: `4px solid ${PALETTE.positive}`, boxShadow: "0 12px 26px rgba(0,0,0,0.4)", whiteSpace: "pre" }}>
      <svg width={64} height={64} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="44" fill={PALETTE.positive} />
        <path d="M28 52 L44 67 L73 35" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1, color: PALETTE.positive, ...stroke(6) }}>{year}</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#fff", ...stroke(4), marginTop: 4 }}>{title}</div>
        {sub ? <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: "#fff", opacity: 0.9, ...stroke(4), marginTop: 2 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

/** Corte transversal esquemático (cena 7): a fachada rupestre é a face do próprio maciço — nada "preso" a desabar. */
export const SectionPanel: React.FC<{ appear: number; x?: number; y?: number }> = ({ appear, x = SAFE.side, y = 1010 }) => {
  if (appear <= 0.002) return null;
  const a = clamp(appear, 0, 1);
  const W = 900;
  const H = 300;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: W, opacity: a, translate: `0px ${(1 - a) * 20}px`, pointerEvents: "none" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="rockGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c47a5a" />
            <stop offset="0.55" stopColor="#a8613f" />
            <stop offset="1" stopColor="#8f4f36" />
          </linearGradient>
        </defs>
        {/* maciço: um bloco só; a fachada é só um relevo na face esquerda */}
        <path d={`M120 60 L${W - 40} 60 L${W - 40} ${H - 30} L120 ${H - 30} L120 212 L100 212 L100 196 L120 196 L120 150 L100 150 L100 134 L120 134 L120 92 L104 92 L104 78 L120 78 Z`} fill="url(#rockGrad)" stroke={PALETTE.outline} strokeWidth="4" strokeLinejoin="round" />
        {/* faixas de estratificação */}
        {[100, 140, 180, 220, 260].map((yy) => (
          <line key={yy} x1={140} y1={yy} x2={W - 60} y2={yy} stroke="rgba(255,255,255,0.18)" strokeWidth="3" />
        ))}
        {/* chão */}
        <line x1={40} y1={H - 30} x2={W - 20} y2={H - 30} stroke="#d8bd93" strokeWidth="6" strokeLinecap="round" />
        {/* seta "fachada" */}
        <path d="M60 150 L92 150" stroke={PALETTE.warning} strokeWidth="5" strokeLinecap="round" />
        <path d="M84 140 L96 150 L84 160 Z" fill={PALETTE.warning} />
        <text x={52} y={120} textAnchor="start" fontFamily={FONT} fontWeight={800} fontSize="26" fill="#fff" stroke={PALETTE.outline} strokeWidth="5" paintOrder="stroke fill">
          FACHADA
        </text>
        <text x={W - 70} y={200} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize="40" fill="#fff" stroke={PALETTE.outline} strokeWidth="6" paintOrder="stroke fill">
          = ROCHA
        </text>
        <text x={W - 70} y={236} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize="24" fill={PALETTE.warning} stroke={PALETTE.outline} strokeWidth="5" paintOrder="stroke fill">
          maciço de arenito · nada pendurado
        </text>
      </svg>
    </div>
  );
};

/** Rota pontilhada (cena 2): polilinha projetada dos pontos do mundo, com seta no fim e rótulo no meio. */
export const RouteLine: React.FC<{ pose: CameraPose; points: Vec3[]; appear: number; label: string; sub?: string; color?: string }> = ({ pose, points, appear, label, sub, color = PALETTE.warning }) => {
  if (appear <= 0.002) return null;
  const a = clamp(appear, 0, 1);
  // subdivide para a linha acompanhar a curvatura da projeção
  const dense: Vec3[] = [];
  for (let i = 1; i < points.length; i++) {
    const p0 = points[i - 1];
    const p1 = points[i];
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      dense.push([p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, p0[2] + (p1[2] - p0[2]) * t]);
    }
  }
  dense.push(points[points.length - 1]);
  const proj = dense.map((p) => projectPoint(pose, [p[0], p[1] + 2.5, p[2]], WIDTH, HEIGHT));
  const total = proj.length;
  const n = Math.max(2, Math.floor(total * a));
  const d = proj.slice(0, n).map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const head = proj[Math.min(n - 1, total - 1)];
  const prev = proj[Math.max(0, n - 4)];
  const ang = (Math.atan2(head.y - prev.y, head.x - prev.x) * 180) / Math.PI;
  const mid = proj[Math.floor(total * 0.45)];
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: Math.min(1, a * 2) }}>
      <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={d} fill="none" stroke={PALETTE.outline} strokeWidth="12" strokeLinecap="round" strokeDasharray="26 18" opacity="0.6" />
        <path d={d} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeDasharray="26 18" />
        <g transform={`translate(${head.x} ${head.y}) rotate(${ang})`}>
          <path d="M-6 -16 L22 0 L-6 16 Z" fill={color} stroke={PALETTE.outline} strokeWidth="3" strokeLinejoin="round" />
        </g>
      </svg>
      <div style={{ position: "absolute", left: Math.min(WIDTH - 90 - 560, Math.max(90, mid.x - 280)), top: Math.max(SAFE.badgeTop + 100, mid.y - 150), width: 560, textAlign: "center" }}>
        <div style={{ display: "inline-block", padding: "10px 24px", borderRadius: 22, background: "rgba(10, 20, 32, 0.86)", border: `3px solid ${color}`, fontFamily: FONT, fontWeight: 900, fontSize: 32, color: "#fff", whiteSpace: "pre", lineHeight: 1.1 }}>{label}</div>
        {sub ? <div style={{ marginTop: 8, fontFamily: FONT, fontWeight: 800, fontSize: 26, color, ...stroke(5), whiteSpace: "pre" }}>{sub}</div> : null}
      </div>
    </div>
  );
};

/** "✖ SEM ANDAIMES": um andaime riscado + a etiqueta (cena 4). */
export const NoScaffoldTag: React.FC<{ x: number; y: number; appear: number }> = ({ x, y, appear }) => {
  if (appear <= 0.002) return null;
  const a = clamp(appear, 0, 1);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(0.85 + 0.15 * a), opacity: Math.min(1, a * 1.5), pointerEvents: "none", display: "flex", alignItems: "center", gap: 16, padding: "12px 24px 12px 14px", borderRadius: 24, background: "rgba(10, 20, 32, 0.88)", border: `3px solid ${PALETTE.negative}`, whiteSpace: "pre" }}>
      <svg width={78} height={78} viewBox="0 0 100 100">
        <g stroke="#d9cdb4" strokeWidth="6" strokeLinecap="round">
          <line x1="22" y1="90" x2="22" y2="16" />
          <line x1="78" y1="90" x2="78" y2="16" />
          <line x1="18" y1="34" x2="82" y2="34" />
          <line x1="18" y1="62" x2="82" y2="62" />
          <line x1="22" y1="34" x2="78" y2="62" />
        </g>
        <line x1="12" y1="10" x2="90" y2="92" stroke={PALETTE.negative} strokeWidth="9" strokeLinecap="round" />
        <line x1="90" y1="10" x2="12" y2="92" stroke={PALETTE.negative} strokeWidth="9" strokeLinecap="round" />
      </svg>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#fff", lineHeight: 1.05 }}>
        SEM
        <br />
        ANDAIMES
      </div>
    </div>
  );
};
