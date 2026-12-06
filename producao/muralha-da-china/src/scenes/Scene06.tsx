import { PALETTE } from "../theme";
import { DimLine, Tag, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp, rand, type Vec3 } from "../utils/animation";
import { CUT_X, SCALE_M, WALL } from "../components/wallConstants";
import { wallBaseY } from "../components/Wall";

// Cena 6 · o segredo da argamassa: o corte transversal da muralha (pedra na base, tijolo nos paramentos, miolo)
// com as cotas reais de Badaling (≈ 7,5 m de altura · 6,5 m na base · 5,8 m no topo); a lupa 2D mostra a
// argamassa — os cristais de carbonato de cálcio encolhem e se compactam com o arroz (crystals.shrink); a chuva
// escorre sobre o corte sem rachadura (rain.amount).

const base = wallBaseY(CUT_X);
const m = (u: number) => `≈ ${(u * SCALE_M).toFixed(1).replace(".", ",")} m`;
const CRYSTALS = Array.from({ length: 26 }, (_, i) => ({ x: rand(`lx:${i}`), y: rand(`ly:${i}`), r: rand(`lr:${i}`), n: 5 + Math.floor(rand(`ln:${i}`) * 3), a: rand(`la:${i}`) * 6.28 }));
const RAIN = Array.from({ length: 70 }, (_, i) => ({ x: rand(`rx:${i}`), y: rand(`ry:${i}`), l: 40 + rand(`rl:${i}`) * 60, s: 0.6 + rand(`rs:${i}`) * 0.8 }));

export const ArrozScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const loupe = clamp(track("loupe.open", frame, 0), 0, 1);
    const shrink = clamp(track("crystals.shrink", frame, 0), 0, 1);
    const rain = clamp(track("rain.amount", frame, 0), 0, 1);
    const fx = CUT_X + 0.04;
    const aDims = Math.max(vis(at(2) + 6, at(13) - 2, 10, 8), vis(at(18) + 6, undefined, 10, 10));
    const height: [Vec3, Vec3] = [[fx, base, 1.3], [fx, base + WALL.height, 1.3]];
    const widthBase: [Vec3, Vec3] = [[fx, base + 0.05, -1.3], [fx, base + 0.05, 1.3]];
    const widthTop: [Vec3, Vec3] = [[fx, base + WALL.height + 0.1, -1.15], [fx, base + WALL.height + 0.1, 1.15]];
    const cx = 720, cy = 900, R = 230;
    const crystalR = 0.09 + 0.11 * (1 - shrink); // raio relativo: grandes → pequenos
    return (
      <>
        <DimLine pose={pose} a={height[0]} b={height[1]} text={m(WALL.height)} appear={aDims} color={PALETTE.accent} offset={[150, 0]} />
        <DimLine pose={pose} a={widthBase[0]} b={widthBase[1]} text={m(WALL.baseWidth)} appear={aDims} color={PALETTE.stone} offset={[0, 110]} />
        <DimLine pose={pose} a={widthTop[0]} b={widthTop[1]} text={m(WALL.topWidth)} appear={aDims} color={PALETTE.brickLight} offset={[0, -110]} />
        <Tag x={250} y={1230} text="PEDRA · TIJOLO · MIOLO" appear={vis(at(2) + 10, at(6) - 4)} accent={PALETTE.brickLight} size={30} />
        {/* lupa */}
        {loupe > 0.002 ? (
          <div style={{ position: "absolute", left: cx - R, top: cy - R, width: 2 * R, height: 2 * R, opacity: loupe, scale: String(0.85 + 0.15 * loupe), pointerEvents: "none" }}>
            <svg width={2 * R} height={2 * R}>
              <defs>
                <clipPath id="loupeClip">
                  <circle cx={R} cy={R} r={R - 10} />
                </clipPath>
              </defs>
              <circle cx={R} cy={R} r={R - 10} fill="#d9cdb0" />
              <g clipPath="url(#loupeClip)">
                {/* grãos de areia/cal */}
                {Array.from({ length: 160 }, (_, i) => (
                  <circle key={i} cx={rand(`sx:${i}`) * 2 * R} cy={rand(`sy:${i}`) * 2 * R} r={1.5 + rand(`sr:${i}`) * 3} fill={rand(`sc:${i}`) > 0.5 ? "#b9ab8c" : "#efe6d2"} />
                ))}
                {/* cristais de carbonato de cálcio: grandes (só cal) → pequenos e compactos (com arroz) */}
                {CRYSTALS.map((c, i) => {
                  const rr = crystalR * R * (0.6 + c.r * 0.8);
                  const pts = Array.from({ length: c.n }, (_, k) => {
                    const ang = c.a + (k / c.n) * Math.PI * 2;
                    const rad = rr * (0.75 + 0.25 * rand(`lrs:${i}:${k}`));
                    return `${(c.x * 2 * R + Math.cos(ang) * rad).toFixed(1)},${(c.y * 2 * R + Math.sin(ang) * rad).toFixed(1)}`;
                  }).join(" ");
                  return <polygon key={i} points={pts} fill={shrink > 0.5 ? "#f4f1e6" : "#e9e2cf"} stroke="#8f8570" strokeWidth={2} />;
                })}
                {/* fios de "sopa de arroz" entre os grãos */}
                {shrink > 0.02 ? Array.from({ length: 14 }, (_, i) => (
                  <line key={i} x1={rand(`gx:${i}`) * 2 * R} y1={rand(`gy:${i}`) * 2 * R} x2={rand(`gx2:${i}`) * 2 * R} y2={rand(`gy2:${i}`) * 2 * R} stroke="#ffffff" strokeWidth={2} opacity={0.6 * shrink} />
                )) : null}
              </g>
              <circle cx={R} cy={R} r={R - 10} fill="none" stroke={PALETTE.outline} strokeWidth={16} />
              <circle cx={R} cy={R} r={R - 10} fill="none" stroke="#c9d2dc" strokeWidth={8} />
              <rect x={R + R * 0.62} y={R + R * 0.62} width={R * 0.9} height={34} rx={8} fill="#3a3f47" stroke={PALETTE.outline} strokeWidth={4} transform={`rotate(45 ${R + R * 0.62} ${R + R * 0.62})`} />
            </svg>
            <div style={{ position: "absolute", left: -60, right: -60, top: -60, textAlign: "center", fontFamily: "Montserrat", fontWeight: 800, fontSize: 30, color: PALETTE.accent, whiteSpace: "pre", WebkitTextStroke: `6px ${PALETTE.outline}`, paintOrder: "stroke fill" }}>
              {shrink > 0.5 ? "COM ARROZ: CRISTAIS PEQUENOS" : "ARGAMASSA (ESQUEMÁTICO)"}
            </div>
          </div>
        ) : null}
        {/* chuva sobre o corte */}
        {rain > 0.002 ? (
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: rain * 0.7, pointerEvents: "none" }}>
            {RAIN.map((d, i) => {
              const y = ((d.y * 1920 + frame * 26 * d.s) % 1920) - 60;
              return <line key={i} x1={d.x * 1080} y1={y} x2={d.x * 1080 - 14} y2={y + d.l} stroke="#dbe9ff" strokeWidth={2.5} opacity={0.55} />;
            })}
          </svg>
        ) : null}
        {rain > 0.5 ? <Tag x={540} y={1230} text="CHUVA: ESCORRE, NÃO RACHA" appear={(rain - 0.5) * 2} accent={PALETTE.positive} size={30} /> : null}
      </>
    );
  },
};
