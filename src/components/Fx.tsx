import React from "react";
import {AbsoluteFill, Img, interpolate, random, staticFile} from "remotion";
import {COLORS} from "../theme";

/** partículas de brilho (determinísticas, geradas pela semente do Remotion) */
export const Sparkles: React.FC<{
  frame: number;
  fps: number;
  count?: number;
  scale?: number;
  opacity?: number;
  seed?: string;
  /** tamanho do campo ao redor do centro */
  spread?: number;
  center?: {x: number; y: number};
  color?: string;
}> = ({
  frame,
  fps,
  count = 22,
  scale = 1,
  opacity = 1,
  seed = "spark",
  spread = 420,
  center = {x: 540, y: 950},
  color = COLORS.goldSoft,
}) => {
  const t = frame / fps;
  return (
    <AbsoluteFill style={{pointerEvents: "none"}}>
      {new Array(count).fill(0).map((_, i) => {
        const a = random(`${seed}-a-${i}`) * Math.PI * 2;
        const r = (0.25 + random(`${seed}-r-${i}`) * 0.75) * spread;
        const speed = 0.35 + random(`${seed}-s-${i}`) * 0.5;
        const cycle = 1.4 + random(`${seed}-c-${i}`) * 1.6;
        const life = ((t * speed + random(`${seed}-o-${i}`)) % cycle) / cycle;
        const size = (6 + random(`${seed}-z-${i}`) * 16) * scale;
        const twinkle = Math.sin(Math.PI * life) ** 1.4;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: center.x + Math.cos(a) * r * (0.6 + life * 0.6) - size / 2,
              top: center.y + Math.sin(a) * r * 0.55 * (0.6 + life * 0.6) - life * 90 * scale - size / 2,
              width: size,
              height: size,
              opacity: twinkle * opacity,
              transform: `rotate(${life * 220 + i * 37}deg) scale(${0.6 + twinkle * 0.6})`,
              background: `radial-gradient(circle, #fff 0%, ${color} 42%, transparent 70%)`,
              borderRadius: "50%",
              boxShadow: `0 0 ${size}px ${color}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** brilho radial que pulsa */
export const Glow: React.FC<{
  frame: number;
  fps: number;
  size: number;
  x: number;
  y: number;
  color?: string;
  intensity?: number;
  speed?: number;
}> = ({frame, fps, size, x, y, color = "rgba(247,200,96,", intensity = 0.5, speed = 1}) => {
  const pulse = 0.7 + 0.3 * Math.sin((frame / fps) * speed * Math.PI);
  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${color}${0.5 * intensity * pulse}) 0%, ${color}${0.18 * intensity * pulse}) 38%, transparent 70%)`,
        filter: "blur(10px)",
        pointerEvents: "none",
      }}
    />
  );
};

/** estrela grande (para o letreiro final) */
export const Star: React.FC<{frame: number; fps: number; size: number; x: number; y: number}> = ({
  frame,
  fps,
  size,
  x,
  y,
}) => {
  const pulse = 0.85 + 0.15 * Math.sin((frame / fps) * 2.2);
  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        transform: `scale(${pulse}) rotate(${(frame / fps) * 8}deg)`,
        opacity: 0.9,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `conic-gradient(from 0deg, transparent 0deg, rgba(255,236,180,0.9) 8deg, transparent 16deg, transparent 40deg, rgba(255,236,180,0.7) 48deg, transparent 56deg, transparent 80deg, rgba(255,236,180,0.8) 88deg, transparent 96deg, transparent 130deg, rgba(255,236,180,0.75) 138deg, transparent 146deg, transparent 190deg, rgba(255,236,180,0.8) 198deg, transparent 206deg, transparent 250deg, rgba(255,236,180,0.7) 258deg, transparent 266deg, transparent 310deg, rgba(255,236,180,0.8) 318deg, transparent 326deg)`,
          filter: "blur(1px)",
          borderRadius: "50%",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: "38%",
          borderRadius: "50%",
          background: "radial-gradient(circle, #fff 0%, #FFE6AE 55%, transparent 75%)",
          boxShadow: "0 0 26px rgba(255,230,174,0.9)",
        }}
      />
    </div>
  );
};

/** floco de neve vetorial grande para enfeitar cantos */
export const BigFlake: React.FC<{size: number; style?: React.CSSProperties; opacity?: number; spin?: number}> = ({
  size,
  style,
  opacity = 0.5,
  spin = 0,
}) => (
  <div
    style={{
      position: "absolute",
      width: size,
      height: size,
      opacity,
      transform: `rotate(${spin}deg)`,
      ...style,
    }}
  >
    <Img
      src={staticFile("sprites/flake.svg")}
      style={{width: "100%", height: "100%", objectFit: "contain"}}
    />
  </div>
);

/** letras miúdas / assinatura */
export const Signature: React.FC<{text: string; opacity: number}> = ({text, opacity}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 1290,
      textAlign: "center",
      fontFamily: "Montserrat, sans-serif",
      fontWeight: 500,
      fontSize: 24,
      letterSpacing: "0.42em",
      color: COLORS.ice,
      opacity: opacity * 0.8,
      textTransform: "uppercase",
    }}
  >
    {text}
  </div>
);

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const easeInOut = (v: number) =>
  interpolate(v, [0, 1], [0, 1], {
    easing: (n) => (n < 0.5 ? 2 * n * n : 1 - Math.pow(-2 * n + 2, 2) / 2),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
