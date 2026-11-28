// Configuração visual central do vídeo da Lua: paleta, materiais, luz, câmera, áreas seguras.
// Mantém os papéis semânticos do motor (positive/negative/info/warning) e troca o "mundo"
// pelo tema espacial low-poly.

export const FONT_STACK =
  '"Open Sans", "Montserrat", "DejaVu Sans", "Liberation Sans", system-ui, -apple-system, "Segoe UI", sans-serif';

export const PALETTE = {
  // Estados didáticos (sempre com ícone + texto, nunca só cor)
  positive: "#20b85a",
  negative: "#e5383b",
  info: "#2f7df6",
  warning: "#f8c815",
  // Interface
  text: "#ffffff",
  outline: "#05070f",
  accent: "#53d6ff",
  // Mundo — tema Lua
  earth: "#1c7ed6",
  earthDeep: "#124f8f",
  earthLand: "#3fae6a",
  atmosphere: "#7fd4ff",
  moon: "#c9ced6",
  moonDark: "#8f97a3",
  moonMark: "#ffffff",
  sun: "#ffd257",
  sunGlow: "#ff9f4a",
  orbit: "#7f93b5",
  spaceTop: "#0a1433",
  spaceBottom: "#05070f",
} as const;

/** Acabamento fosco para todo o diorama low-poly. */
export const MATTE = { roughness: 0.9, metalness: 0, flatShading: true } as const;
export const LIGHT_METAL = { roughness: 0.45, metalness: 0.35, flatShading: true } as const;

export const LIGHTING = {
  ambient: 0.62,
  hemisphere: { sky: "#d6ebff", ground: "#1b2440", intensity: 1.0 },
  key: { position: [3.4, 2.2, 3.2] as [number, number, number], intensity: 2.4, color: "#fff4e0" },
  fill: { position: [-3.5, 1.2, 2.8] as [number, number, number], intensity: 0.6, color: "#9fc7ff" },
  rim: { position: [-1.2, 2.4, -3.4] as [number, number, number], intensity: 0.55, color: "#bfe3ff" },
} as const;

/** Perspectiva suave (FOV baixo, câmera afastada) preserva a leitura do esquema vertical. */
export const CAMERA = { fov: 24, near: 0.3, far: 200 } as const;

/** Faixas seguras para Shorts/Reels (px em 1080×1920). */
export const SAFE = {
  top: 250,
  bottom: 1540,
  side: 90,
  badgeTop: 262,
  captionCenterY: 1418,
} as const;

/** Fundo do espaço: degradê azul-noite com estrelas (Background.tsx). */
export const SKY = {
  top: PALETTE.spaceTop,
  bottom: PALETTE.spaceBottom,
} as const;

/** Cores das palavras-chave nas legendas (as demais ficam brancas). */
export const KEYWORD_COLOR: Record<string, string> = {
  GRAVIDADE: PALETTE.info,
  TRAVOU: PALETTE.positive,
  AFASTA: PALETTE.warning,
  "3,8": PALETTE.warning,
  ANO: PALETTE.warning,
  MESMA: PALETTE.accent,
  CARA: PALETTE.accent,
  FACE: PALETTE.accent,
  LUA: PALETTE.moon,
  GIRA: PALETTE.accent,
  VOLTA: PALETTE.accent,
  RELÓGIO: PALETTE.info,
  OCULTO: PALETTE.info,
  PARADA: PALETTE.negative,
};
export const KEYWORD_DEFAULT = "#4fdcff";
