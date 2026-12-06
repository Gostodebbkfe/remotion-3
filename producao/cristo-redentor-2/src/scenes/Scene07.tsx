import { track } from "../data/scenes";
import { FONT, PALETTE } from "../theme";
import { useSceneClock, type SceneProps } from "./common";

// Cena 7 · noite de 12/10/1931. Mapa esquemático (2D) na terça parte inferior: Roma → Rio, três pulsos
// de rádio percorrendo o arco; na "versão 2", nuvens cruzam o mapa, o sinal se interrompe e as luzes
// reacendem a partir do Rio. Os refletores (3D) seguem a trilha lights.on.

const P0 = [110, 180];
const P1 = [450, 10];
const P2 = [790, 180];
const q = (t: number): [number, number] => {
  const u = 1 - t;
  return [u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]];
};
const ARC = `M ${P0[0]} ${P0[1]} Q ${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`;
const stroke = { style: { WebkitTextStroke: `6px ${PALETTE.outline}`, paintOrder: "stroke fill" as const } };

export const InauguracaoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { at, vis, frame, end } = useSceneClock(scene);
    const sig = Math.min(1, Math.max(0, track("signal.progress", frame)));
    const brk = Math.min(1, Math.max(0, track("signal.break", frame)));
    const on = track("lights.on", frame);
    const show = vis(at(14) - 8, end - 6);
    const pulseRio = brk > 0.5 ? 1 + 0.25 * Math.max(0, Math.sin(frame * 0.35)) * on : 1;
    return (
      <>
        <div
          style={{
            position: "absolute",
            left: 90,
            top: 1020,
            width: 900,
            height: 270,
            borderRadius: 28,
            background: "rgba(6, 12, 26, 0.82)",
            border: `3px solid ${PALETTE.accent}`,
            opacity: show,
            translate: `0px ${(1 - show) * 20}px`,
            pointerEvents: "none",
            boxShadow: "0 14px 30px rgba(0,0,0,0.4)",
          }}
        >
          <svg width={900} height={270} viewBox="0 0 900 270">
            <defs>
              <mask id="signal-mask">
                <path d={ARC} fill="none" stroke="#ffffff" strokeWidth={40} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - sig} />
              </mask>
            </defs>
            {/* oceano esquemático */}
            <ellipse cx="450" cy="150" rx="420" ry="110" fill="none" stroke="#2f7df6" strokeWidth="2" strokeDasharray="6 10" opacity="0.6" />
            <path d={ARC} fill="none" stroke={PALETTE.accent} strokeWidth={5} strokeDasharray="14 12" mask="url(#signal-mask)" />
            {/* nuvens da versão 2 cruzam o arco */}
            {brk > 0.01
              ? [
                  { x: 300, y: 70, s: 1.0 },
                  { x: 400, y: 95, s: 0.8 },
                  { x: 500, y: 75, s: 0.9 },
                ].map((c, i) => (
                  <g key={i} opacity={brk} transform={`translate(${c.x - 120 * (1 - brk)} ${c.y}) scale(${c.s})`}>
                    <ellipse cx="0" cy="0" rx="60" ry="26" fill="#8a93a6" />
                    <ellipse cx="-30" cy="8" rx="40" ry="20" fill="#6f788c" />
                    <ellipse cx="34" cy="10" rx="44" ry="18" fill="#9aa3b5" />
                  </g>
                ))
              : null}
            {brk > 0.5 ? (
              <g opacity={Math.min(1, (brk - 0.5) * 2)}>
                <line x1="430" y1="80" x2="470" y2="120" stroke={PALETTE.negative} strokeWidth="8" strokeLinecap="round" />
                <line x1="470" y1="80" x2="430" y2="120" stroke={PALETTE.negative} strokeWidth="8" strokeLinecap="round" />
              </g>
            ) : null}
            {/* pulsos do sinal (3 traços) */}
            {brk < 0.5
              ? [0, 0.12, 0.24].map((o, i) => {
                  const t = sig - o;
                  if (t <= 0 || t >= 1) return null;
                  const [x, y] = q(t);
                  return <circle key={i} cx={x} cy={y} r={10 - i * 2} fill="#ffffff" opacity={1 - i * 0.3} />;
                })
              : null}
            {/* Roma e Rio */}
            <circle cx={P0[0]} cy={P0[1]} r={13} fill={PALETTE.accent} stroke="#ffffff" strokeWidth={4} />
            <circle cx={P2[0]} cy={P2[1]} r={13 * pulseRio} fill={PALETTE.warning} stroke="#ffffff" strokeWidth={4} />
            <text x={P0[0]} y={P0[1] + 50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#ffffff" {...stroke}>ROMA</text>
            <text x={P2[0]} y={P2[1] + 50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#ffffff" {...stroke}>RIO</text>
            <text x={P0[0]} y={P0[1] + 78} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill={PALETTE.accent} {...stroke}>Marconi · 22h20</text>
            <text x={P2[0]} y={P2[1] + 78} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill={PALETTE.warning} {...stroke}>12 · 10 · 1931</text>
            <text x={450} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#ffffff" {...stroke}>≈ 10.000 km</text>
          </svg>
        </div>
      </>
    );
  },
};
