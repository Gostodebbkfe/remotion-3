import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { DimLine, Tag, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp, rand, type Vec3 } from "../utils/animation";
import { CUT_X, SCALE_M, WALL, wallBaseY } from "../components/wallConstants";

// Cena 6 · como (2): o corte transversal da muralha Ming (pedra na base · tijolo nos paramentos · miolo de terra e
// pedra) com as cotas reais de Badaling (≈ 7,5 m · 6,5 m · 5,8 m) e os rótulos das três camadas; em "argamassa"
// a lupa 2D mostra a argamassa de cal + sopa de arroz — os cristais encolhem e se compactam (crystals.shrink).

const base = wallBaseY(CUT_X);
const m = (u: number) => `≈ ${(u * SCALE_M).toFixed(1).replace(".", ",")} m`;
const CRYSTALS = Array.from({ length: 26 }, (_, i) => ({ x: rand(`lx:${i}`), y: rand(`ly:${i}`), r: rand(`lr:${i}`), n: 5 + Math.floor(rand(`ln:${i}`) * 3), a: rand(`la:${i}`) * 6.28 }));

export const MingScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const loupe = clamp(track("loupe.open", frame, 0), 0, 1);
    const shrink = clamp(track("crystals.shrink", frame, 0), 0, 1);
    const fx = CUT_X + 0.06;
    const aDims = vis(at(8) + 8, at(22) - 4, 10, 8);
    const aLayers = vis(at(8) + 6, at(22) - 4, 8, 8);
    // cotas: altura no lado de fora do corte (x = CUT_X − 1,2, para não cruzar o miolo); larguras deslocadas para z (fora da face)
    const xd = CUT_X - 1.2;
    const height: [Vec3, Vec3] = [[xd, base, 0], [xd, base + WALL.height, 0]];
    const widthBase: [Vec3, Vec3] = [[xd, base + 0.05, -1.3], [xd, base + 0.05, 1.3]];
    const widthTop: [Vec3, Vec3] = [[xd, base + WALL.height + 0.1, -1.15], [xd, base + WALL.height + 0.1, 1.15]];
    const cx = 720, cy = 900, R = 230;
    const crystalR = 0.09 + 0.11 * (1 - shrink); // raio relativo: grandes → pequenos
    return (
      <>
        <DimLine pose={pose} a={height[0]} b={height[1]} text={m(WALL.height)} appear={aDims} color={PALETTE.accent} offset={[-70, 0]} />
        <DimLine pose={pose} a={widthBase[0]} b={widthBase[1]} text={m(WALL.baseWidth)} appear={aDims} color={PALETTE.stone} offset={[0, 150]} />
        <DimLine pose={pose} a={widthTop[0]} b={widthTop[1]} text={m(WALL.topWidth)} appear={aDims} color={PALETTE.brickLight} offset={[0, -150]} />
        <WorldLabel pose={pose} point={[fx, base + 0.35, 0.6]} text="PEDRA · BASE" appear={aLayers * (frame >= at(8) + 6 ? 1 : 0)} offset={[240, -260]} accent={PALETTE.stone} size={30} />
        <WorldLabel pose={pose} point={[fx, base + 1.55, 0.0]} text="TERRA E PEDRA · MIOLO" appear={aLayers * (frame >= at(11) ? 1 : 0)} offset={[190, -20]} accent={PALETTE.earth} size={30} />
        <WorldLabel pose={pose} point={[fx, base + 2.7, 0.7]} text="TIJOLO COZIDO" appear={aLayers * (frame >= at(16) ? 1 : 0)} offset={[170, -120]} accent={PALETTE.brickLight} size={30} />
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
                {/* grãos de areia/cal da junta */}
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
        <Tag x={cx} y={cy + R + 60} text="CAL + SOPA DE ARROZ GLUTINOSO" appear={loupe * vis(at(24) - 4, undefined, 8, 8)} accent={PALETTE.warning} size={30} />
      </>
    );
  },
};
