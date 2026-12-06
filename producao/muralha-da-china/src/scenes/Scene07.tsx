import { PALETTE } from "../theme";
import { Tag, project, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp, type Vec3 } from "../utils/animation";
import { SCALE_M, WALL } from "../components/wallConstants";

// Cena 7 · mito: a câmera sobe até a "órbita" — a moldura de visor 2D (cantos + ESQUEMÁTICO · VISTA DE ÓRBITA)
// aparece com orbit.frame; depois do "não vi a Muralha", a chamada 5,8 m (callout.width) circula o fio fino da
// muralha para mostrar a largura real que some de longe. A névoa (haze.amount) está em components/Atmosphere.

const W = 1080, H = 1920, IN = 70, L = 120;
const WALL_POINT: Vec3 = [-4, 17.6, 0]; // passeio da muralha junto à torre da sentinela

export const EspacoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const orbit = clamp(track("orbit.frame", frame, 0), 0, 1);
    const callout = clamp(track("callout.width", frame, 0), 0, 1);
    const p = project(WALL_POINT, pose);
    const r = 70 * callout;
    return (
      <>
        {orbit > 0.002 ? (
          <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, opacity: orbit, pointerEvents: "none" }}>
            {[[IN, IN, 1, 1], [W - IN, IN, -1, 1], [IN, H - IN, 1, -1], [W - IN, H - IN, -1, -1]].map(([x, y, sx, sy], i) => (
              <path key={i} d={`M ${x} ${y + sy * L} L ${x} ${y} L ${x + sx * L} ${y}`} fill="none" stroke="#ffffff" strokeWidth={8} opacity={0.9} />
            ))}
            <circle cx={IN + 24} cy={IN + 160} r={12} fill={PALETTE.negative} opacity={0.5 + 0.5 * Math.sin(frame / 6)} />
            <text x={IN + 50} y={IN + 172} fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#ffffff" stroke={PALETTE.outline} strokeWidth={6} paintOrder="stroke" letterSpacing={2}>ESQUEMÁTICO · VISTA DE ÓRBITA</text>
          </svg>
        ) : null}
        {callout > 0.002 && p.visible ? (
          <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
            <circle cx={p.x} cy={p.y} r={r} fill="none" stroke={PALETTE.outline} strokeWidth={14} opacity={callout} />
            <circle cx={p.x} cy={p.y} r={r} fill="none" stroke={PALETTE.warning} strokeWidth={7} opacity={callout} />
            <circle cx={p.x} cy={p.y} r={r * 1.5 + 6 * Math.sin(frame / 4)} fill="none" stroke={PALETTE.warning} strokeWidth={3} opacity={0.5 * callout} />
            <line x1={p.x + r * 0.7} y1={p.y - r * 0.7} x2={p.x + 230} y2={p.y - 150} stroke="#ffffff" strokeWidth={5} opacity={callout} />
          </svg>
        ) : null}
        <Tag x={p.x + 230} y={p.y - 190} text={`${(WALL.topWidth * SCALE_M).toFixed(1).replace(".", ",")} m DE LARGURA`} appear={callout * vis(at(20) - 2)} accent={PALETTE.warning} size={32} />
        <Tag x={540} y={1230} text="VISTA DE LONGE, UM FIO FINO" appear={callout * vis(at(20) + 4)} accent={PALETTE.accent} size={30} />
      </>
    );
  },
};
