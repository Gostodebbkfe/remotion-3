import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";

// Configuração visual central: paleta, materiais, luz, câmera e áreas seguras.
// Fonte empacotada localmente (@fontsource) — o render não depende de rede.

export const FONT = "Montserrat";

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
  // Mundo — Corcovado ao fim de tarde
  forest: "#2f7a3e",
  forestDark: "#246233",
  forestLight: "#3f9448",
  granite: "#8f8577",
  graniteDark: "#6f665b",
  graniteCut: "#a39a8c",
  sea: "#1f6fa8",
  seaLight: "#3c8fc4",
  city: "#d9d3c7",
  cityShade: "#b9b2a4",
  cloud: "#f4f1ea",
  concrete: "#9a9a96",
  concreteDark: "#7f7f7b",
  rebar: "#6b6f73",
  soapstone: "#d9d4bf",
  plaster: "#f1ede4",
  ghost: "#4fdcff",
  metal: "#b9c2cc",
  storm: "#2a3340",
  bolt: "#fff6c8",
  alpinist: "#f26a2e",
  pedestal: "#cfcac0",
  train: "#c8402f",
  wagon: "#4d6b3a",
  crate: "#e6d9b8",
  track: "#5a4a3c",
} as const;

/** Acabamento levemente fosco para todo o diorama. */
export const MATTE = { roughness: 0.88, metalness: 0, flatShading: true } as const;
export const METAL = { roughness: 0.38, metalness: 0.55, flatShading: true } as const;

export const LIGHTING = {
  ambient: 0.5,
  hemisphere: { sky: "#ffe9c9", ground: "#4f5f45", intensity: 1.0 },
  key: { position: [14, 30, 18] as [number, number, number], intensity: 2.6, color: "#fff1dc" },
  fill: { position: [-16, 10, 10] as [number, number, number], intensity: 0.7, color: "#cfe6ff" },
  rim: { position: [-6, 14, -18] as [number, number, number], intensity: 0.55, color: "#ffffff" },
  shadowMapSize: 1024,
} as const;

/** Perspectiva suave: FOV baixo e câmera afastada preservam a leitura do esquema. */
export const CAMERA = { fov: 24, near: 0.5, far: 600 } as const;

/** Faixas seguras para Shorts/Reels (px numa tela 1080x1920). */
export const SAFE = {
  top: 250,
  bottom: 1540,
  side: 90,
  badgeTop: 262,
  captionCenterY: 1418,
} as const;

/** Fundo: céu do Rio ao fim de tarde (a câmera nunca mergulha abaixo do solo neste vídeo). */
export const SKY = {
  surface: ["#4f98d6", "#a9d3ee", "#f3d7b4"],
  underground: ["#16304f", "#1d3f63", "#0e2036"],
  storm: ["#1b2430", "#2b3646", "#3a4656"],
} as const;

/** Cores das palavras-chave nas legendas (as demais palavras ficam brancas). */
export const KEYWORD_COLOR: Record<string, string> = {
  // números -> amarelo
  "30": "#f8c815", "710": "#f8c815", "28": "#f8c815", "15": "#f8c815", "1884": "#f8c815", "1931": "#f8c815",
  "2014": "#f8c815", "6": "#f8c815", "3": "#f8c815", "12": "#f8c815",
  // trem / trilho -> ciano
  TREM: "#4fdcff", CREMALHEIRA: "#4fdcff", CORCOVADO: "#4fdcff",
  // estrutura -> verde
  CONCRETO: "#20b85a", ARMADO: "#20b85a", ESQUELETO: "#20b85a", ROCHA: "#20b85a", FINCADO: "#20b85a",
  // pedra -> creme
  "PEDRA-SABÃO": "#e8d9a8", MOSAICO: "#e8d9a8", TRIÂNGULOS: "#e8d9a8", MINAS: "#e8d9a8", GESSO: "#e8d9a8", PARIS: "#e8d9a8",
  // perigo -> vermelho
  RAIOS: "#ff5a5d", RAIO: "#ff5a5d", QUEBROU: "#ff5a5d", VÁCIO: "#ff5a5d", VAZIO: "#ff5a5d", DEDOS: "#ff5a5d",
  // solução da tempestade -> verde
  "PARA-RAIOS": "#20b85a", ALPINISTAS: "#20b85a",
  // fecho -> amarelo
  CRISTO: "#f8c815", REDENTOR: "#f8c815", MARAVILHAS: "#f8c815",
};
export const KEYWORD_DEFAULT = "#4fdcff";
