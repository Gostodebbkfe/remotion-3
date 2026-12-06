import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";

// Configuração visual central: paleta, materiais, luz, câmera e áreas seguras (vídeo 5 — Chichén Itzá).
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
  // Mundo — Yucatán: céu tropical de dia claro, calcário cinza-creme (a pirâmide como hoje), cal branca (como foi
  // construída), mata verde-escura ao redor, água verde-azulada do cenote, saibro branco da praça e do sacbe,
  // palha das casas; o único acento quente é o sol baixo do equinócio (cena 5) e o trono vermelho (cena 6)
  limestone: "#c9c0a8", // pedra exposta (El Castillo hoje)
  limestoneDark: "#9e957d",
  limestoneLight: "#ddd5bf",
  plaster: "#f1ece0", // reboco de cal (a pirâmide recém-construída)
  plasterShade: "#d8d2c2",
  plaza: "#e4dcc6", // praça de saibro branco
  grass: "#8aa45c",
  grassDark: "#6b8a44",
  jungle: "#3f7a3a",
  jungleDark: "#2c5a2b",
  jungleLight: "#5a9a46",
  trunk: "#5b4530",
  cenote: "#2a7f8a",
  cenoteDeep: "#1b5560",
  cenoteRock: "#6f6a5c",
  sacbe: "#efe9d8",
  thatch: "#b89a5a",
  thatchDark: "#8f7642",
  wood: "#7a5a38",
  woodDark: "#5a4028",
  sunWarm: "#ffb347",
  redThrone: "#b8352b",
  jade: "#3fae8a",
  gold: "#d4a53a",
  cloud: "#f4f1e6",
  metal: "#b9c2cc",
  moon: "#f3f0dc",
} as const;

/** Acabamento levemente fosco para todo o diorama. */
export const MATTE = { roughness: 0.9, metalness: 0, flatShading: true } as const;
export const METAL = { roughness: 0.42, metalness: 0.5, flatShading: true } as const;

export const LIGHTING = {
  ambient: 0.5,
  hemisphere: { sky: "#e6f1f8", ground: "#7a7a62", intensity: 0.85 },
  // sol da manhã vindo do nordeste, lateral para desenhar os terraços
  key: { position: [34, 44, -22] as [number, number, number], intensity: 2.1, color: "#fff4e2" },
  fill: { position: [-28, 14, 18] as [number, number, number], intensity: 0.7, color: "#d2e7ff" },
  rim: { position: [6, 18, 34] as [number, number, number], intensity: 0.5, color: "#ffffff" },
  shadowMapSize: 2048,
} as const;

/** Perspectiva suave: FOV baixo e câmera afastada preservam a leitura do esquema. */
export const CAMERA = { fov: 24, near: 0.5, far: 900 } as const;

/** Faixas seguras para Shorts/Reels (px numa tela 1080x1920). */
export const SAFE = {
  top: 250,
  bottom: 1540,
  side: 90,
  badgeTop: 262,
  captionCenterY: 1418,
} as const;

/** Fundo: céu do Yucatán — dia claro (o vídeo inteiro é de dia). */
export const SKY = {
  surface: ["#5f9fd8", "#b9d6ea", "#f1ecdc"],
  underground: ["#16304f", "#1d3f63", "#0e2036"],
  storm: ["#1b2430", "#2b3646", "#3a4656"],
  night: ["#05091a", "#0e1a36", "#2a2340"],
} as const;

/** Cores das palavras-chave nas legendas (as demais palavras ficam brancas). */
export const KEYWORD_COLOR: Record<string, string> = {
  // números -> amarelo
  "30": "#f8c815", "91": "#f8c815", "365": "#f8c815", "1200": "#f8c815", "1843": "#f8c815", "1920": "#f8c815", "2006": "#f8c815", "2": "#f8c815",
  MIL: "#f8c815", MILHÕES: "#f8c815", DEZOITO: "#f8c815", ANOS: "#f8c815",
  // lugar / povo -> ciano
  CHICHÉN: "#4fdcff", ITZÁ: "#4fdcff", MAIAS: "#4fdcff", YUCATÁN: "#4fdcff", CASTILLO: "#4fdcff", KUKULCÁN: "#4fdcff",
  // água / cenote (por que ali) -> azul-água
  RIOS: "#7fd0e8", ÁGUA: "#7fd0e8", CENOTES: "#7fd0e8", CENOTE: "#7fd0e8", POÇO: "#7fd0e8", SAGRADO: "#7fd0e8", CIDADE: "#7fd0e8", EMBAIXO: "#7fd0e8",
  // pedra / cal (como 1) -> creme
  CALCÁRIO: "#e8d9a8", PEDRA: "#e8d9a8", CAL: "#e8d9a8", BRANCA: "#e8d9a8", BLOCOS: "#e8d9a8", ENTULHO: "#e8d9a8", DURA: "#e8d9a8",
  // sem roda / sem metal (limites) -> vermelho
  METAL: "#ff5a5d", RODA: "#ff5a5d", ANIMAIS: "#ff5a5d", RAMPAS: "#ff9a2e", CORDAS: "#ff9a2e", GENTE: "#ff9a2e",
  // calendário (como 2) -> azul
  CALENDÁRIO: "#7fb3ff", TERRAÇOS: "#7fb3ff", ESCADAS: "#7fb3ff", DEGRAUS: "#7fb3ff", DIAS: "#7fb3ff", SEÇÕES: "#7fb3ff", PAINÉIS: "#7fb3ff",
  // equinócio (como 3) -> laranja
  EQUINÓCIO: "#ff9a2e", SOL: "#ff9a2e", TARDE: "#ff9a2e", SERPENTE: "#ff9a2e", LUZ: "#ff9a2e", CABEÇAS: "#ff9a2e", NORTE: "#ff9a2e",
  // pirâmides encaixadas (como 4) -> creme/vermelho
  PIRÂMIDE: "#e8d9a8", TEMPLO: "#e8d9a8", TRONO: "#ff5a5d", JAGUAR: "#ff5a5d", VERMELHO: "#ff5a5d",
  // abandono / selva -> vermelho/verde
  ABANDONADA: "#ff5a5d", SELVA: "#20b85a", MORRO: "#20b85a", MACIÇO: "#20b85a", DESENHOS: "#7fb3ff", RESTAURAÇÃO: "#20b85a", MUNDO: "#20b85a",
  // hoje -> verde/amarelo
  HOJE: "#20b85a", PATRIMÔNIO: "#20b85a", HUMANIDADE: "#20b85a", MARAVILHA: "#20b85a", VISITAS: "#f8c815", SOBE: "#ff5a5d",
  // fecho -> amarelo
  AGORA: "#f8c815", SABE: "#f8c815",
};
export const KEYWORD_DEFAULT = "#4fdcff";
