import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { BadgeVariant, SceneBadge } from "../data/scenes";
import { FONT_STACK, PALETTE, SAFE } from "../theme";
import { clamp } from "../utils/animation";

// Badges técnicos: entrada com spring (leve overshoot), empilhados a partir de SAFE.badgeTop.
// "problem = vermelho + ✖", "solução = verde + ✔", "termo = azul + i", "pergunta = amarelo + ?".

const VARIANT: Record<BadgeVariant, { bg: string; fg: string; edge: string }> = {
  positive: { bg: PALETTE.positive, fg: "#ffffff", edge: "#138a41" },
  negative: { bg: PALETTE.negative, fg: "#ffffff", edge: "#a91f22" },
  info: { bg: PALETTE.info, fg: "#ffffff", edge: "#1f56b8" },
  warning: { bg: PALETTE.warning, fg: "#1d1a0c", edge: "#c99c00" },
};

const Glyph: React.FC<{ variant: BadgeVariant; icon?: "?"; color: string; size: number }> = ({ variant, icon, color, size }) => {
  const common = { fill: "none", stroke: color, strokeWidth: 9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  let path: React.ReactNode;
  if (icon === "?") {
    path = (
      <>
        <path d="M35 36c0-9 7-15 15-15s15 6 15 14c0 10-15 11-15 22" {...common} />
        <circle cx="50" cy="75" r="5.5" fill={color} />
      </>
    );
  } else if (variant === "positive") {
    path = <path d="M28 52 L44 67 L73 35" {...common} />;
  } else if (variant === "negative") {
    path = <path d="M33 33 L67 67 M67 33 L33 67" {...common} />;
  } else if (variant === "info") {
    path = (
      <>
        <circle cx="50" cy="30" r="6" fill={color} />
        <path d="M50 46 L50 72" {...common} />
      </>
    );
  } else {
    path = (
      <>
        <path d="M50 26 L50 58" {...common} />
        <circle cx="50" cy="73" r="6" fill={color} />
      </>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {path}
    </svg>
  );
};

export const TechnicalBadge: React.FC<{ badge: SceneBadge; enter: number; exit: number }> = ({ badge, enter, exit }) => {
  const v = VARIANT[badge.variant];
  const large = badge.size === "large";
  const fontSize = large ? 54 : 44;
  const scale = 0.85 + 0.15 * enter - 0.06 * exit;
  const opacity = clamp(enter * 2, 0, 1) * (1 - exit);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: large ? 18 : 14,
        padding: large ? "18px 30px 20px" : "12px 26px 14px 18px",
        borderRadius: 999,
        background: v.bg,
        border: `4px solid ${v.edge}`,
        boxShadow: "0 14px 32px rgba(0,0,0,0.45), inset 0 2px 0 rgba(255,255,255,0.22)",
        transform: `scale(${scale})`,
        transformOrigin: "50% 0%",
        opacity,
        maxWidth: 940,
      }}
    >
      <Glyph variant={badge.variant} icon={badge.icon} color={v.fg} size={large ? 46 : 40} />
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <div
          style={{
            fontFamily: FONT_STACK,
            fontWeight: 900,
            fontSize,
            lineHeight: 1.05,
            letterSpacing: 0.6,
            color: v.fg,
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {badge.text}
        </div>
        {badge.subtitle ? (
          <div style={{ fontFamily: FONT_STACK, fontWeight: 700, fontSize: 28, lineHeight: 1.1, color: v.fg, opacity: 0.9 }}>{badge.subtitle}</div>
        ) : null}
      </div>
    </div>
  );
};

/** Camada que empilha os badges de UMA cena (frames locais). */
export const BadgeLayer: React.FC<{ badges: SceneBadge[]; sceneDuration: number }> = ({ badges, sceneDuration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        top: SAFE.badgeTop,
        left: SAFE.side,
        right: SAFE.side,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        pointerEvents: "none",
      }}
    >
      {badges.map((b, i) => {
        const disappearAt = b.disappearAt ?? sceneDuration;
        if (frame < b.appearAt || frame >= disappearAt) return null;
        const enter = spring({ frame: frame - b.appearAt, fps, config: { damping: 12, stiffness: 150, mass: 0.7 } });
        const exit = interpolate(frame, [disappearAt - 8, disappearAt - 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const prevVisible = badges.slice(0, i).filter((p) => frame >= p.appearAt && frame < (p.disappearAt ?? sceneDuration)).length;
        return (
          <div key={`${b.text}-${i}`} style={{ transform: `translateY(${prevVisible * 4}px)` }}>
            <TechnicalBadge badge={b} enter={enter} exit={exit} />
          </div>
        );
      })}
    </div>
  );
};
