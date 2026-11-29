// Configuração visual do vídeo do motor BOXER: paleta industrial, materiais, luz, câmera e
// faixas seguras. Mantém os papéis semânticos do motor (positive/negative/info/warning).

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
  outline: "#0b0d12",
  accent: "#53d6ff",
  // Mundo — tema motor
  steel: "#9aa7b8",
  steelDark: "#5b6675",
  graphite: "#2b3038",
  alloy: "#c7d0dc",
  cobalt: "#1e4f8f",
  amber: "#ff9f1c",
  flame: "#ffd166",
  gold: "#f2b134",
  crank: "#b5502a",
  rod: "#d9e2ee",
  piston: "#e4eaf2",
  pistonRing: "#6c7a8d",
  cylinder: "#3b4350",
  coolant: "#2f7df6",
  floorTop: "#12161d",
  floorBottom: "#05070b",
} as const;

/** Acabamento metálico fosco: tudo é low-poly com flatShading. */
export const MATTE = { roughness: 0.85, metalness: 0.05, flatShading: true } as const;
export const METAL = { roughness: 0.42, metalness: 0.55, flatShading: true } as const;
export const SHINY = { roughness: 0.22, metalness: 0.75, flatShading: true } as const;

export const LIGHTING = {
  ambient: 0.55,
  hemisphere: { sky: "#dfeaff", ground: "#141a22", intensity: 0.85 },
  key: { position: [3.2, 3.4, 3.6] as [number, number, number], intensity: 2.6, color: "#fff3e2" },
  fill: { position: [-3.6, 1.4, 2.6] as [number, number, number], intensity: 0.75, color: "#8fbaff" },
  rim: { position: [-1.0, 2.8, -3.8] as [number, number, number], intensity: 0.8, color: "#9fe0ff" },
} as const;

export const CAMERA = { fov: 24, near: 0.1, far: 200 } as const;

/** Faixas seguras para Shorts/Reels (px em 1080×1920). */
export const SAFE = {
  top: 250,
  bottom: 1540,
  side: 90,
  badgeTop: 262,
  captionCenterY: 1418,
} as const;

/** Fundo: estúdio escuro com brilho frio no alto e piso sutil. */
export const SKY = {
  top: "#12203a",
  bottom: "#05070b",
} as const;

/** Cores das palavras-chave nas legendas (as demais ficam brancas). */
export const KEYWORD_COLOR: Record<string, string> = {
  BOXER: PALETTE.amber,
  PISTÕES: PALETTE.accent,
  DEITAM: PALETTE.accent,
  DOIS: PALETTE.accent,
  OPOSTOS: PALETTE.amber,
  FRENTE: PALETTE.accent,
  CADA: PALETTE.accent,
  PAR: PALETTE.amber,
  PINO: PALETTE.amber,
  SOBE: PALETTE.positive,
  DESCE: PALETTE.negative,
  BAIXO: PALETTE.positive,
  CURTO: PALETTE.positive,
  VIBRAÇÃO: PALETTE.positive,
};
export const KEYWORD_DEFAULT = "#ffd166";
