import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";

// Configuração visual central: paleta, materiais, luz, câmera e áreas seguras (vídeo 3 — Muralha da China).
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
  // Mundo — norte da China: montanhas secas, tijolo cinza, terra ocre, fogo
  mountain: "#5f6b5a",
  mountainDark: "#47524a",
  mountainLight: "#7c8770",
  mountainNight: "#2a3346",
  earth: "#a98a5c",
  earthDark: "#8a6f47",
  earthLight: "#c4a773",
  brick: "#8c8f8c",
  brickDark: "#6f7372",
  brickLight: "#a5a8a3",
  stone: "#9b968c",
  stoneDark: "#7c776e",
  wood: "#6b4a2e",
  roof: "#4a4e55",
  sea: "#1f5f8a",
  seaLight: "#3c84ad",
  capital: "#d9cdb3",
  capitalShade: "#b8ad96",
  fire: "#ff9a2e",
  fireCore: "#ffe08a",
  ember: "#ff5a1f",
  smoke: "#6b6f78",
  torch: "#ffb347",
  tourist: "#e86f3a",
  manchu: "#2f3a4f",
  horse: "#3a2e28",
  ghost: "#4fdcff",
  metal: "#b9c2cc",
  moon: "#f3f0dc",
  grass: "#6c7a4d",
  grassNight: "#1e2a2a",
} as const;

/** Acabamento levemente fosco para todo o diorama. */
export const MATTE = { roughness: 0.88, metalness: 0, flatShading: true } as const;
export const METAL = { roughness: 0.38, metalness: 0.55, flatShading: true } as const;

export const LIGHTING = {
  ambient: 0.45,
  hemisphere: { sky: "#dfe9f5", ground: "#5a5a48", intensity: 0.8 },
  // sol da manhã vindo do sudeste (dentro da muralha), um pouco lateral para desenhar as ameias
  key: { position: [30, 40, 26] as [number, number, number], intensity: 2.0, color: "#fff3e0" },
  fill: { position: [-26, 14, -10] as [number, number, number], intensity: 0.7, color: "#cfe6ff" },
  rim: { position: [-8, 18, -30] as [number, number, number], intensity: 0.55, color: "#ffffff" },
  shadowMapSize: 1024,
} as const;

/** Perspectiva suave: FOV baixo e câmera afastada preservam a leitura do esquema. */
export const CAMERA = { fov: 24, near: 0.5, far: 700 } as const;

/** Faixas seguras para Shorts/Reels (px numa tela 1080x1920). */
export const SAFE = {
  top: 250,
  bottom: 1540,
  side: 90,
  badgeTop: 262,
  captionCenterY: 1418,
} as const;

/** Fundo: céu do norte da China — manhã clara (v2: o vídeo inteiro é de dia; a noite fica só no motor). */
export const SKY = {
  surface: ["#6fa3d6", "#b9d4ea", "#e9dcc4"],
  underground: ["#16304f", "#1d3f63", "#0e2036"],
  storm: ["#1b2430", "#2b3646", "#3a4656"],
  night: ["#05091a", "#0e1a36", "#2a2340"],
} as const;

/** Cores das palavras-chave nas legendas (as demais palavras ficam brancas). */
export const KEYWORD_COLOR: Record<string, string> = {
  // números -> amarelo
  "221": "#f8c815", "300": "#f8c815", "8850": "#f8c815", "21": "#f8c815", DOIS: "#f8c815", MIL: "#f8c815", UM: "#f8c815", ANOS: "#f8c815", VINTE: "#f8c815",
  // lugares / China -> ciano
  MURALHA: "#4fdcff", CHINA: "#4fdcff", QUILÔMETROS: "#4fdcff", MING: "#4fdcff", DINASTIAS: "#4fdcff", OBRA: "#4fdcff",
  // ameaça (estepe) -> vermelho
  ESTEPE: "#ff5a5d", CAVALEIROS: "#ff5a5d", NÔMADES: "#ff5a5d", MONGÓIS: "#ff5a5d", ATACAVAM: "#ff5a5d",
  // fronteira / comércio -> azul
  DEFESA: "#7fb3ff", PORTÕES: "#7fb3ff", ROTA: "#7fb3ff", SEDA: "#7fb3ff", IMPOSTOS: "#7fb3ff", ENTRAVA: "#7fb3ff", SAÍA: "#7fb3ff", FRONTEIRA: "#20b85a",
  // terra / pedra / tijolo / argamassa -> creme
  QIN: "#e8d9a8", TERRA: "#e8d9a8", SOCADA: "#e8d9a8", BRITA: "#e8d9a8", PILÕES: "#e8d9a8", CAMADA: "#e8d9a8", FORMAS: "#e8d9a8", MADEIRA: "#e8d9a8", DURA: "#e8d9a8",
  PEDRA: "#e8d9a8", TIJOLO: "#e8d9a8", ARGAMASSA: "#e8d9a8", CAL: "#e8d9a8", ARROZ: "#e8d9a8", GLUTINOSO: "#e8d9a8", CRISTO: "#e8d9a8",
  // obra nas montanhas -> laranja
  CRISTAS: "#ff9a2e", MONTANHAS: "#ff9a2e", COSTAS: "#ff9a2e", CESTAS: "#ff9a2e", MÃO: "#ff9a2e", BURROS: "#ff9a2e", TORRES: "#ff9a2e", VIGIA: "#ff9a2e", FOGUEIRAS: "#ff9a2e",
  // solução / resposta -> verde
  DEFENDER: "#20b85a", CONTROLAR: "#20b85a", UNIFICOU: "#20b85a", PARAR: "#20b85a",
  // fecho -> amarelo
  AGORA: "#f8c815", "SABE": "#f8c815",
};
export const KEYWORD_DEFAULT = "#4fdcff";
