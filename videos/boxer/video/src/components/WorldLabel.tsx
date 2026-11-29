import { useMemo } from "react";
import { FONT_STACK } from "../theme";
import { clamp, type Vec3 } from "../utils/animation";
import { HEIGHT, WIDTH } from "../utils/timing";
import { cameraPoseAt, projectPoint } from "./CameraController";

// Rótulo 2D nítido ancorado a um ponto 3D, projetado com a MESMA pose de câmera do frame.
// O ponto precisa estar no espaço LOCAL do motor (antes da rotação de leitura): o World aplica
// uma rotação em Z e o rótulo recebe o ponto já transformado no mundo por quem o declara.

export const WorldLabel: React.FC<{
  point: Vec3;
  text: string;
  appear: number;
  frame: number;
  offset?: [number, number];
  accent?: string;
  size?: number;
}> = ({ point, text, appear, frame, offset = [0, -90], accent = "#53d6ff", size = 30 }) => {
  const p = useMemo(() => {
    if (appear <= 0.001) return null;
    const pose = cameraPoseAt(frame);
    return projectPoint(pose, point, WIDTH, HEIGHT);
  }, [frame, point, appear]);

  if (!p || !p.visible || appear <= 0.001) return null;
  const a = clamp(appear, 0, 1);
  const lx = p.x + offset[0] * a;
  const ly = p.y + offset[1] * a;
  const len = Math.hypot(lx - p.x, ly - p.y);
  const ang = (Math.atan2(ly - p.y, lx - p.x) * 180) / Math.PI;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: WIDTH, height: HEIGHT, pointerEvents: "none", opacity: clamp(a * 1.6, 0, 1) }}>
      <div
        style={{
          position: "absolute",
          left: p.x,
          top: p.y,
          width: len,
          height: 4,
          background: "rgba(255,255,255,0.92)",
          transformOrigin: "0 50%",
          rotate: `${ang}deg`,
          translate: "0px -2px",
          boxShadow: "0 0 0 2px rgba(11,13,18,0.6)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: p.x - 9,
          top: p.y - 9,
          width: 18,
          height: 18,
          borderRadius: 9,
          background: accent,
          border: "3px solid #ffffff",
          boxShadow: "0 0 0 2px rgba(11,13,18,0.65)",
          scale: String(clamp(a * 1.5, 0, 1.15)),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: lx,
          top: ly,
          translate: "-50% -50%",
          scale: String(0.72 + 0.28 * a),
          padding: `${size * 0.3}px ${size * 0.58}px`,
          borderRadius: size * 0.55,
          background: "rgba(11, 13, 18, 0.9)",
          border: `3px solid ${accent}`,
          fontFamily: FONT_STACK,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.08,
          color: "#ffffff",
          whiteSpace: "pre",
          textAlign: "center",
          letterSpacing: 0.4,
          boxShadow: "0 12px 26px rgba(0,0,0,0.45)",
        }}
      >
        {text}
      </div>
    </div>
  );
};
