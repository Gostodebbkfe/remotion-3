import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { Tag, project, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { CAPITAL, TOWERS, towerTop } from "../components/wallConstants";
import type { Vec3 } from "../utils/animation";

// Cena 3 · o aviso corre de torre em torre: a linha pontilhada do aviso (2D, projetada nas torres) avança com
// relay.progress — para oeste no plano ao longo da muralha (T2 → T1 → T0) e, no plano geral, para leste até a
// capital (T2 → T3 → capital). Etiqueta de velocidade em "mais rápido que qualquer mensageiro".

const top = (i: number): Vec3 => [towerTop(i)[0], towerTop(i)[1] + 1.6, 0];
const SEGS: { a: Vec3; b: Vec3; from: number; to: number; wide: "west" | "east" }[] = [
  { a: top(2), b: top(1), from: 0.02, to: 0.3, wide: "west" },
  { a: top(1), b: top(0), from: 0.32, to: 0.66, wide: "west" },
  { a: top(2), b: top(3), from: 0.02, to: 0.3, wide: "east" },
  { a: top(3), b: [CAPITAL[0], 4.5, CAPITAL[2]], from: 0.68, to: 1, wide: "east" },
];

export const RevezamentoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const relay = clamp(track("relay.progress", frame, 0), 0, 1);
    const local = frame - scene.startFrame;
    const far = frame >= at(14) - 2; // no plano geral, a linha vai para leste/capital
    const speed = clamp(track("speedTag.reveal", frame, 0), 0, 1);
    const alert = clamp(track("capital.alert", frame, 0), 0, 1);
    return (
      <>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
          {SEGS.filter((s) => (far ? s.wide === "east" : s.wide === "west")).map((s, i) => {
            const k = clamp((relay - s.from) / (s.to - s.from), 0, 1);
            if (k <= 0.001) return null;
            const pa = project(s.a, pose);
            const pb = project(s.b, pose);
            if (!pa.visible || !pb.visible) return null;
            const dx = pb.x - pa.x, dy = pb.y - pa.y;
            return (
              <g key={i}>
                <line x1={pa.x} y1={pa.y} x2={pa.x + dx * k} y2={pa.y + dy * k} stroke={PALETTE.outline} strokeWidth={12} strokeLinecap="round" strokeDasharray="26 18" />
                <line x1={pa.x} y1={pa.y} x2={pa.x + dx * k} y2={pa.y + dy * k} stroke={PALETTE.warning} strokeWidth={6} strokeLinecap="round" strokeDasharray="26 18" strokeDashoffset={-local * 1.6} />
                {/* ponta avançando */}
                <circle cx={pa.x + dx * k} cy={pa.y + dy * k} r={13} fill={PALETTE.warning} stroke="#ffffff" strokeWidth={4} />
                <circle cx={pa.x + dx * k} cy={pa.y + dy * k} r={26 + 10 * Math.sin(local / 3)} fill="none" stroke={PALETTE.warning} strokeWidth={3} opacity={0.6} />
                <circle cx={pa.x} cy={pa.y} r={9} fill="#ffffff" stroke={PALETTE.outline} strokeWidth={3} />
              </g>
            );
          })}
        </svg>
        <WorldLabel pose={pose} point={top(1)} text="PRÓXIMA TORRE" appear={vis(at(4) - 2, at(9) + 4)} offset={[120, -120]} accent={PALETTE.warning} size={32} />
        <WorldLabel pose={pose} point={[TOWERS[0].x, towerTop(0)[1] + 1.6, 0]} text="E A PRÓXIMA…" appear={vis(at(8) - 2, at(13) + 2)} offset={[120, -150]} accent={PALETTE.warning} size={32} />
        <Tag x={540} y={1180} text="MAIS RÁPIDO QUE UM CAVALO" appear={speed * (far ? 0 : 1)} accent={PALETTE.positive} size={32} />
        <WorldLabel pose={pose} point={[CAPITAL[0], 6.0, CAPITAL[2]]} text={alert > 0.5 ? "CAPITAL ALERTADA" : "CAPITAL"} appear={vis(at(14) - 2)} offset={[150, -120]} accent={alert > 0.5 ? PALETTE.positive : PALETTE.accent} size={34} />
      </>
    );
  },
};
