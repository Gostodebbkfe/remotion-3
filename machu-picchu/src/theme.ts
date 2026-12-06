// Fonte local (pacote npm @fontsource/montserrat): nenhum download em runtime —
// o bundle do Remotion embute os woff2. (O loadFont do Google Fonts buscaria
// fonts.googleapis.com na hora do render.)
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";

// Configuração visual central: paleta, materiais, luz, câmera e áreas seguras.
// Adapte a paleta ao tema; mantenha os papéis semânticos (positive/negative/info/warning).

export const FONT = "Montserrat, sans-serif";

export const PALETTE = {
  // Estados didáticos (sempre com ícone + texto, nunca só cor)
  positive: "#20b85a",
  negative: "#e5383b",
  info: "#2f7df6",
  warning: "#f8c815",
  // Interface
  text: "#ffffff",
  outline: "#0a1420",
  accent: "#53d6ff",
  // Mundo Machu Picchu: terraços verdes, granito claro, base verde-escura
  ground: "#6fa34f",
  groundSide: "#8a7a5c",
  subject: "#d9c9a8",
  metal: "#a2abb5",
  pedestal: "#26362b",
} as const;

/** Acabamento levemente fosco para todo o diorama. */
export const MATTE = { roughness: 0.88, metalness: 0, flatShading: true } as const;
export const METAL = { roughness: 0.38, metalness: 0.55, flatShading: true } as const;

export const LIGHTING = {
  ambient: 0.55,
  hemisphere: { sky: "#dff2ff", ground: "#6b5a48", intensity: 1.05 },
  key: { position: [9, 16, 12] as [number, number, number], intensity: 2.5, color: "#fff4e2" },
  fill: { position: [-12, 6, 8] as [number, number, number], intensity: 0.75, color: "#cfe6ff" },
  rim: { position: [-4, 8, -12] as [number, number, number], intensity: 0.6, color: "#ffffff" },
  shadowMapSize: 1024,
} as const;

/** Perspectiva suave: FOV baixo e câmera afastada preservam a leitura do esquema. */
export const CAMERA = { fov: 24, near: 0.5, far: 400 } as const;

/** Faixas seguras para Shorts/Reels (px numa tela 1080x1920). */
export const SAFE = {
  top: 250,
  bottom: 1540,
  side: 90,
  badgeTop: 262,
  captionCenterY: 1418,
} as const;

/** Fundo: céu com a câmera acima do "chão", azul profundo quando ela desce (ver Background.tsx). */
export const SKY = {
  surface: ["#86c9ef", "#c5e7f6", "#eef3ea"],
  underground: ["#16304f", "#1d3f63", "#0e2036"],
} as const;

/** Cores das palavras-chave nas legendas (as demais palavras ficam brancas). */
export const KEYWORD_COLOR: Record<string, string> = {
  // problema / obstáculo (vermelho)
  ESTRADA: "#ff6b6b",
  FERRO: "#ff6b6b",
  RODA: "#ff6b6b",
  ANIMAIS: "#ff6b6b",
  CARGA: "#ff6b6b",
  PROBLEMA: "#ff6b6b",
  CHUVA: "#ff6b6b",
  SOLO: "#ff6b6b",
  DESMORONAR: "#ff6b6b",
  TREMORES: "#ff6b6b",
  // solução (verde)
  CAMINHO: "#2fe07a",
  INCA: "#2fe07a",
  ESCADAS: "#2fe07a",
  ENCAIXAR: "#2fe07a",
  ARGAMASSA: "#2fe07a",
  TERRAÇOS: "#2fe07a",
  CONTENÇÃO: "#2fe07a",
  DRENAGEM: "#2fe07a",
  REFÚGIO: "#2fe07a",
  REAL: "#2fe07a",
  ENGENHARIA: "#2fe07a",
  EQUILÍBRIO: "#2fe07a",
  // atenção / patrimônio (amarelo)
  ALTITUDE: "#ffd23f",
  UNESCO: "#ffd23f",
  LIMITADAS: "#ffd23f",
  PATRIMÔNIO: "#ffd23f",
};
export const KEYWORD_DEFAULT = "#4fdcff";
