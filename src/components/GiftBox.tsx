import React from "react";
import {COLORS} from "../theme";

type GiftProps = {
  width: number;
  /** cor da caixa */
  body: string;
  /** cor da fita */
  ribbon: string;
  style?: React.CSSProperties;
  /** brilho que percorre o presente */
  shine?: number;
};

/** presente vetorial (nada de emoji: mesma cara em qualquer máquina) */
export const GiftBox: React.FC<GiftProps> = ({width, body, ribbon, style, shine = 0}) => {
  const h = width;
  const lidH = width * 0.24;
  const bowSize = width * 0.42;
  return (
    <div style={{width, height: h, position: "relative", ...style}}>
      {/* laço */}
      <div
        style={{
          position: "absolute",
          left: (width - bowSize) / 2,
          top: -bowSize * 0.42,
          width: bowSize,
          height: bowSize * 0.62,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: bowSize * 0.5,
            height: bowSize * 0.5,
            borderRadius: "60% 40% 55% 45%",
            background: `linear-gradient(140deg, ${ribbon}, rgba(0,0,0,0.35))`,
            transform: "rotate(-18deg)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            width: bowSize * 0.5,
            height: bowSize * 0.5,
            borderRadius: "40% 60% 45% 55%",
            background: `linear-gradient(220deg, ${ribbon}, rgba(0,0,0,0.35))`,
            transform: "rotate(18deg)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: bowSize * 0.33,
            top: bowSize * 0.16,
            width: bowSize * 0.34,
            height: bowSize * 0.34,
            borderRadius: "50%",
            background: `radial-gradient(circle at 35% 30%, #fff8, ${ribbon})`,
            boxShadow: "0 2px 6px rgba(0,0,0,0.4)",
          }}
        />
      </div>
      {/* tampa */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: -width * 0.04,
          width: width * 1.08,
          height: lidH,
          borderRadius: width * 0.06,
          background: `linear-gradient(180deg, ${body} 0%, rgba(0,0,0,0.18)), ${body}`,
          boxShadow: "0 6px 14px rgba(0,0,0,0.35)",
        }}
      />
      {/* corpo */}
      <div
        style={{
          position: "absolute",
          top: lidH,
          left: width * 0.05,
          width: width * 0.9,
          height: h - lidH,
          borderRadius: `0 0 ${width * 0.06}px ${width * 0.06}px`,
          background: `linear-gradient(155deg, rgba(255,255,255,0.28) 0%, transparent 42%, rgba(0,0,0,0.28) 100%), ${body}`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "42%",
            top: 0,
            width: "16%",
            height: "100%",
            background: `linear-gradient(90deg, rgba(255,255,255,0.25), ${ribbon}, rgba(0,0,0,0.25))`,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(100deg, transparent ${20 + shine * 60}%, rgba(255,255,255,${0.35 + shine * 0.35}) ${30 + shine * 60}%, transparent ${40 + shine * 60}%)`,
            mixBlendMode: "screen",
          }}
        />
      </div>
      {/* fita vertical na tampa */}
      <div
        style={{
          position: "absolute",
          left: "42%",
          top: -4,
          width: "16%",
          height: lidH + 4,
          background: `linear-gradient(90deg, rgba(255,255,255,0.3), ${ribbon}, rgba(0,0,0,0.2))`,
          borderRadius: 3,
        }}
      />
      {/* sombra de contato */}
      <div
        style={{
          position: "absolute",
          bottom: -10,
          left: "6%",
          width: "88%",
          height: 22,
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(0,0,0,0.55), transparent 70%)",
          filter: "blur(3px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: width * 0.06,
          boxShadow: `0 0 0 2px ${COLORS.goldDeep}55`,
        }}
      />
    </div>
  );
};
