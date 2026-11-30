import React from "react";
import {COLORS, FONTS, TEXT} from "../theme";
import {mix, pop} from "../utils/anim";
import {Ornament} from "./Wordmark";

/** título do topo, no mesmo espírito do layout (faixa vermelha + nome) */
export const TitleBlock: React.FC<{
  frame: number;
  fps: number;
  title: string;
  subtitle?: string;
  delay?: number;
  /** 0-1 encolhe para dar lugar às cenas */
  compact?: number;
}> = ({frame, fps, title, subtitle, delay = 0, compact = 0}) => {
  const s = pop(frame, fps, delay, {damping: 14, stiffness: 90});
  const sub = pop(frame, fps, delay + 8, {damping: 15, stiffness: 100});
  const y = mix(0, -26, compact);
  const scale = mix(1, 0.86, compact);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: TEXT.kickerY + y,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `scale(${scale})`,
        transformOrigin: "50% 30%",
        opacity: s,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          transform: `translateY(${mix(-30, 0, s)}px)`,
        }}
      >
        <span style={{fontSize: 30}}>❄</span>
        <div
          style={{
            padding: "12px 34px",
            borderRadius: 999,
            background: `linear-gradient(180deg, ${COLORS.red} 0%, ${COLORS.redDeep} 100%)`,
            boxShadow: "0 12px 30px rgba(125,10,30,0.55), inset 0 0 0 2px rgba(247,200,96,0.75)",
            fontFamily: FONTS.heavy,
            fontWeight: 800,
            fontSize: 34,
            letterSpacing: "0.16em",
            color: COLORS.cream,
            textTransform: "uppercase",
            textShadow: "0 2px 6px rgba(0,0,0,0.45)",
          }}
        >
          {title}
        </div>
        <span style={{fontSize: 30}}>❄</span>
      </div>
      {subtitle ? (
        <div
          style={{
            marginTop: 22,
            fontFamily: FONTS.script,
            fontSize: 84,
            color: COLORS.gold,
            textShadow: `0 4px 0 ${COLORS.goldDeep}, 0 14px 34px rgba(0,0,0,0.6)`,
            opacity: sub,
            transform: `translateY(${mix(20, 0, sub)}px)`,
            whiteSpace: "nowrap",
          }}
        >
          {subtitle}
        </div>
      ) : null}
      <div style={{marginTop: 22, opacity: sub * 0.9}}>
        <Ornament width={150} />
      </div>
    </div>
  );
};
