import type React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "../fonts";
import { PALETTE } from "../theme";
import { clamp, sec } from "../timeline";

export type BadgeVariant = "positive" | "negative" | "info" | "warning";
export type BadgeDef = { from: number; to: number; text: string; variant: BadgeVariant; large?: boolean };

const STYLE: Record<BadgeVariant, { bg: string; fg: string }> = {
  positive: { bg: PALETTE.positive, fg: "#ffffff" },
  negative: { bg: PALETTE.negative, fg: "#ffffff" },
  info: { bg: PALETTE.info, fg: "#ffffff" },
  warning: { bg: PALETTE.warning, fg: "#1b1b1b" },
};

function Icon({ variant, color, size }: { variant: BadgeVariant; color: string; size: number }) {
  if (variant === "positive")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path d="M4.5 12.8 L9.6 17.6 L19.5 6.8" fill="none" stroke={color} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (variant === "negative")
    return (
      <svg width={size} height={size} viewBox="0 0 24 24">
        <path d="M6 6 L18 18 M18 6 L6 18" stroke={color} strokeWidth={3.2} strokeLinecap="round" />
      </svg>
    );
  const glyph = variant === "info" ? "i" : "?";
  return (
    <span style={{ fontWeight: 800, fontSize: size * 0.9, lineHeight: 1, color, fontFamily: FONT }}>{glyph}</span>
  );
}

/** Selo em CAIXA-ALTA no topo (a partir de ~262 px), com entrada por mola e leve overshoot. */
export const Badge: React.FC<{ def: BadgeDef }> = ({ def }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = sec(def.from);
  const end = sec(def.to);
  if (frame < start || frame >= end) return null;
  const pop = spring({ frame: frame - start, fps, config: { damping: 9, stiffness: 170, mass: 0.8 } });
  const opacity = clamp((end - frame) / 6);
  const st = STYLE[def.variant];
  const size = def.large ? 78 : 52;
  return (
    <div style={{ position: "absolute", top: 262, left: 0, right: 0, display: "flex", justifyContent: "center", opacity }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          background: st.bg,
          color: st.fg,
          borderRadius: 999,
          padding: def.large ? "26px 54px" : "18px 38px",
          boxShadow: "0 9px 0 rgba(0,0,0,0.38)",
          transform: `scale(${pop})`,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: size,
          letterSpacing: 0.5,
          whiteSpace: "nowrap",
        }}
      >
        <Icon variant={def.variant} color={st.fg} size={size * 0.85} />
        {def.text}
      </div>
    </div>
  );
};
