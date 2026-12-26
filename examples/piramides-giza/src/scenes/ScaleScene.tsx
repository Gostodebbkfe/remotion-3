import { interpolate, useCurrentFrame } from "remotion";
import { cameraPoseAt, projectPoint } from "../components/CameraController";
import { FONT, PALETTE } from "../theme";
import type { SceneProps } from "./types";
import { WIDTH, HEIGHT, wordLocal } from "../utils/timing";
import { KHUFU } from "../utils/world";
import { clamp } from "../utils/animation";

// Cena 2: as duas medidas que dão a escala — altura e lado da base — desenhadas como
// cotas 2D ancoradas nos vértices da pirâmide (projetados com a mesma câmera do frame).

const Cota: React.FC<{
  x1: number; y1: number; x2: number; y2: number; label: string; appear: number; accent: string; side?: "left" | "bottom";
}> = ({ x1, y1, x2, y2, label, appear, accent, side = "left" }) => {
  if (appear <= 0.001) return null;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const vertical = Math.abs(y2 - y1) > Math.abs(x2 - x1);
  return (
    <g opacity={clamp(appear, 0, 1)}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={accent} strokeWidth={5} strokeLinecap="round" strokeDasharray="22 14" opacity={0.95} />
      {[[x1, y1], [x2, y2]].map(([cx, cy], i) => (
        <g key={i}>
          <line x1={cx} y1={cy} x2={cx + (vertical ? 26 : 0)} y2={cy + (vertical ? 0 : 26)} stroke={accent} strokeWidth={5} strokeLinecap="round" />
          <line x1={cx} y1={cy} x2={cx - (vertical ? 26 : 0)} y2={cy - (vertical ? 0 : 26)} stroke={accent} strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
      <g transform={`translate(${mx + (vertical ? -16 : 0)} ${my + (vertical ? 0 : 16)})`}>
        <rect
          x={vertical ? -118 : -120}
          y={vertical ? -46 : -40}
          width={236}
          height={72}
          rx={18}
          fill="rgba(12, 22, 34, 0.86)"
          stroke={accent}
          strokeWidth={4}
        />
        <text x={vertical ? -100 : -102} y={vertical ? 4 : 8} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#ffffff">
          {label}
        </text>
      </g>
      {side === "left" ? null : null}
    </g>
  );
};

export const ScaleScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const pose = cameraPoseAt(frame);
  const half = KHUFU.side / 2;
  const corners = [
    [KHUFU.x - half, 0, KHUFU.z + half],
    [KHUFU.x + half, 0, KHUFU.z + half],
    [KHUFU.x - half, 0, KHUFU.z - half],
    [KHUFU.x + half, 0, KHUFU.z - half],
  ].map((p) => projectPoint(pose, p as [number, number, number], WIDTH, HEIGHT));
  const apex = projectPoint(pose, [KHUFU.x, KHUFU.height, KHUFU.z], WIDTH, HEIGHT);
  const minX = Math.min(apex.x, ...corners.map((c) => c.x));
  const baseY = Math.max(...corners.map((c) => c.y));
  const bracketX = clamp(minX - 70, 150, 420);
  const frontLeft = corners[0];
  const frontRight = corners[1];
  const hStart = wordLocal("s2", 10) - 6;
  const bStart = wordLocal("s2", 17) - 6;
  const heightAppear = interpolate(frame, [hStart, hStart + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const baseAppear = interpolate(frame, [bStart, bStart + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <Cota x1={bracketX} y1={apex.y + 40} x2={bracketX} y2={baseY} label="147 m" appear={heightAppear} accent={PALETTE.warning} />
      <Cota
        x1={frontLeft.x - 30}
        y1={Math.min(frontLeft.y, frontRight.y) + 120}
        x2={frontRight.x}
        y2={Math.min(frontLeft.y, frontRight.y) + 120}
        label="230 m"
        appear={baseAppear}
        accent={PALETTE.teal}
        side="bottom"
      />
    </svg>
  );
};
