import { AbsoluteFill } from "remotion";
import { PALETTE } from "../theme";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { Tag, useSceneClock, type SceneProps } from "./common";
import type { SceneModule } from "./types";

// Cena 2 · a subida: sobre o wide da crista, um CORTE TRANSVERSAL esquemático da montanha
// (rio -> topo, com estratos do subsolo) em que a obra sobe em 5 etapas — a trilha desenhada
// leva um ponto-operário de etapa a etapa, sincronizado com a narração (trilha climb.draw).

const PERFIL: [number, number][] = [
  [110, 1560],
  [200, 1500],
  [380, 1120],
  [520, 830],
  [680, 560],
  [860, 400],
  [1010, 400],
];
const ETAPAS: { p: [number, number]; tag: string; w: number; accent: string }[] = [
  { p: [200, 1500], tag: "1 · TRILHA DO RIO", w: 17, accent: PALETTE.info },
  { p: [380, 1120], tag: "2 · PEDREIRA", w: 20, accent: PALETTE.info },
  { p: [520, 830], tag: "3 · RAMPAS", w: 21, accent: PALETTE.info },
  { p: [680, 560], tag: "4 · TERRAÇOS-PLATAFORMA", w: 23, accent: PALETTE.info },
  { p: [860, 400], tag: "5 · CIDADE NO TOPO", w: 24, accent: PALETTE.positive },
];

const segs: number[] = [0];
let TOTAL = 0;
for (let i = 1; i < PERFIL.length; i++) {
  TOTAL += Math.hypot(PERFIL[i][0] - PERFIL[i - 1][0], PERFIL[i][1] - PERFIL[i - 1][1]);
  segs.push(TOTAL);
}
const pontoNaTrilha = (pr: number): [number, number] => {
  const d = TOTAL * clamp(pr, 0, 1);
  for (let i = 1; i < PERFIL.length; i++) {
    if (d <= segs[i] || i === PERFIL.length - 1) {
      const t = (d - segs[i - 1]) / (segs[i] - segs[i - 1] || 1);
      return [
        PERFIL[i - 1][0] + (PERFIL[i][0] - PERFIL[i - 1][0]) * clamp(t, 0, 1),
        PERFIL[i - 1][1] + (PERFIL[i][1] - PERFIL[i - 1][1]) * clamp(t, 0, 1),
      ];
    }
  }
  return PERFIL[PERFIL.length - 1];
};

export const PachacutiScene: SceneModule = {
  Overlay: ({ scene }: SceneProps) => {
    const { frame, at, vis } = useSceneClock(scene);
    const pr = clamp(track("climb.draw", frame), 0, 1);
    const d = PERFIL.map((q, i) => `${i ? "L" : "M"}${q[0]},${q[1]}`).join(" ");
    const [wx, wy] = pontoNaTrilha(pr);
    const diagrama = vis(at(4), at(26), 10, 12);
    return (
      <>
        <AbsoluteFill style={{ background: "rgba(6,12,20,0.42)", opacity: diagrama * 0.9 }} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: diagrama }}>
          {/* maciço da montanha em corte */}
          <path d={`${d} L1010,1920 L110,1920 Z`} fill="rgba(38,58,40,0.88)" stroke="none" />
          {/* estratos do subsolo */}
          <path d="M110,1660 L380,1240 L680,680 L1010,520" fill="none" stroke={PALETTE.sand} strokeWidth={4} strokeDasharray="14 12" opacity={0.4} />
          <path d="M110,1760 L380,1360 L680,800 L1010,640" fill="none" stroke={PALETTE.gravel} strokeWidth={4} strokeDasharray="14 12" opacity={0.4} />
          <path d="M110,1860 L380,1480 L680,920 L1010,760" fill="none" stroke={PALETTE.chips} strokeWidth={4} strokeDasharray="14 12" opacity={0.35} />
          {/* rio no vale */}
          <path d="M60,1580 Q115,1560 170,1580 Q225,1600 280,1580" fill="none" stroke={PALETTE.accent} strokeWidth={10} opacity={0.9} />
          {/* linha do perfil */}
          <path d={d} fill="none" stroke={PALETTE.outline} strokeWidth={14} strokeLinecap="round" opacity={0.6} />
          <path d={d} fill="none" stroke={PALETTE.sand} strokeWidth={7} strokeLinecap="round" />
          {/* trilha desenhada + operário */}
          <path d={d} fill="none" stroke={PALETTE.warning} strokeWidth={9} strokeLinecap="round" strokeDasharray={`${TOTAL * pr} ${TOTAL + 20}`} />
          {pr > 0.002 && pr < 0.999 ? <circle cx={wx} cy={wy} r={16} fill={PALETTE.warning} stroke={PALETTE.outline} strokeWidth={5} /> : null}
          {/* marcos das etapas */}
          {ETAPAS.map((e, i) =>
            segs[i + 1] <= TOTAL * pr || pr >= 0.999 ? (
              <circle key={i} cx={e.p[0]} cy={e.p[1]} r={12} fill={e.accent} stroke={PALETTE.outline} strokeWidth={5} />
            ) : null,
          )}
          {/* cidade no topo */}
          {pr >= 0.999 ? (
            <g stroke={PALETTE.outline} strokeWidth={4}>
              <rect x={872} y={352} width={40} height={48} fill={PALETTE.sand} />
              <rect x={922} y={336} width={34} height={64} fill={PALETTE.sand} />
              <rect x={966} y={356} width={38} height={44} fill={PALETTE.sand} />
            </g>
          ) : null}
          {/* cotas */}
          <text x={120} y={1660} fill="#ffffff" fontSize={34} fontWeight={800} fontFamily="Montserrat" stroke={PALETTE.outline} strokeWidth={6} paintOrder="stroke">RIO · ~2.000 M</text>
          <text x={824} y={486} fill="#ffffff" fontSize={34} fontWeight={800} fontFamily="Montserrat" stroke={PALETTE.outline} strokeWidth={6} paintOrder="stroke">TOPO · 2.430 M</text>
        </svg>
        {ETAPAS.map((e, i) => (
          <Tag key={i} x={e.p[0]} y={e.p[1] - 70} text={e.tag} appear={vis(at(e.w))} accent={e.accent} size={26} />
        ))}
      </>
    );
  },
};
