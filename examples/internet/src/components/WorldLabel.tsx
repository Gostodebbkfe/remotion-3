import { FONT, PALETTE, SAFE } from "../theme";
import { clamp, type Vec3 } from "../utils/animation";
import { HEIGHT, WIDTH } from "../utils/timing";
import { projectPoint, type CameraPose } from "./CameraController";

// Rótulo 2D nítido ancorado a um ponto 3D (projetado com a mesma pose da câmera do frame).

export type WorldLabelProps = {
  pose: CameraPose;
  point: Vec3;
  text: string;
  /** 0→1 entrada. */
  appear: number;
  /** deslocamento do rótulo em relação ao ponto, em px. */
  offset?: [number, number];
  accent?: string;
  size?: number;
  viewport?: { width: number; height: number };
};

export const WorldLabel: React.FC<WorldLabelProps> = ({ pose, point, text, appear, offset = [0, -90], accent = PALETTE.oceanLight, size = 32, viewport = { width: WIDTH, height: HEIGHT } }) => {
  if (appear <= 0.001) return null;
  const p = projectPoint(pose, point, viewport.width, viewport.height);
  if (!p.visible) return null;
  const a = clamp(appear, 0, 1);
  // largura estimada do balão (a fonte é 800/900 e o texto pode ter 2 linhas): mantém o
  // rótulo inteiro dentro da área segura em vez de deixá-lo sair pela borda do quadro.
  const widest = text.split("\n").reduce((m, line) => Math.max(m, line.length), 1) * size * 0.6;
  const half = Math.min(widest / 2 + size * 0.4, viewport.width / 2 - SAFE.side);
  const lx = Math.min(Math.max(p.x + offset[0] * a, SAFE.side + half), viewport.width - SAFE.side - half);
  // A legenda ocupa uma faixa no meio-baixo do quadro: se o rótulo cair nela, ele sobe
  // (antes os dois se sobrepunham em várias cenas — ver s8, s9 e s11).
  const band = SAFE.captionCenterY - 130;
  const raw = p.y + offset[1] * a;
  const ly = raw > band && raw < SAFE.captionCenterY + 150 ? band : raw;
  const len = Math.hypot(lx - p.x, ly - p.y);
  const ang = (Math.atan2(ly - p.y, lx - p.x) * 180) / Math.PI;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: viewport.width, height: viewport.height, pointerEvents: "none", opacity: clamp(appear * 1.5, 0, 1) }}>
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
          boxShadow: "0 0 0 2px rgba(10,20,32,0.55)",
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
          boxShadow: "0 0 0 2px rgba(10,20,32,0.6)",
          scale: String(clamp(appear * 1.4, 0, 1.15)),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: lx,
          top: ly,
          translate: "-50% -50%",
          scale: String(0.7 + 0.3 * a),
          padding: `${size * 0.28}px ${size * 0.55}px`,
          borderRadius: size * 0.5,
          background: "rgba(10, 20, 32, 0.86)",
          border: `3px solid ${accent}`,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.08,
          color: "#ffffff",
          whiteSpace: "pre",
          textAlign: "center",
          boxShadow: "0 10px 22px rgba(0,0,0,0.35)",
          letterSpacing: 0.4,
        }}
      >
        {text}
      </div>
    </div>
  );
};
