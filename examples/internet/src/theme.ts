// Fonte empacotada localmente (@fontsource/montserrat): o render não depende de rede externa.
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";

// Configuração visual central — "mapa-mesa" da rede: continentes low-poly sobre o oceano,
// cidades-nó como prédios, cabos como tubos e pacotes como cubos luminosos. Mesmo cel
// shading do vídeo das pirâmides, com paleta fria de sala de máquinas.

export const FONT = "Montserrat";

export const PALETTE = {
  // Oceano e mesa
  ocean: "#1b4f7d",
  oceanDeep: "#0e2c4a",
  oceanLight: "#2a6f9f",
  foam: "#cfe9f7",
  grid: "#2f6f9f",
  table: "#0a1a2b",
  // Continentes
  land: "#7cb489",
  landLight: "#a3d0ac",
  landDark: "#47705a",
  landEdge: "#cfe6cf",
  // Nós, prédios, servidores
  node: "#c9d6e3",
  nodeDark: "#8b9bb0",
  nodeWindow: "#8fd6ff",
  nodeActive: "#59d1ff",
  server: "#aebfd1",
  serverDark: "#7d8da3",
  // Infra
  cable: "#f2b03d",
  wire: "#ffc85a",
  cableDark: "#b87d22",
  packet: "#7ef0c8",
  packetDark: "#2fb78e",
  router: "#eef4fa",
  routerAccent: "#ff9f43",
  // Camadas TCP/IP
  stackCable: "#9aa7b8",
  stackIP: "#5aa9f0",
  stackTCP: "#57d98a",
  stackApp: "#f6c95c",
  // Nomes e páginas
  book: "#e8dcc0",
  bookDark: "#bcaa86",
  card: "#fff6e0",
  dns: "#8fd6ff",
  page: "#f7fbff",
  pageEdge: "#9fb4c6",
  link: "#ffd45e",
  // Mar, navio, globo
  ship: "#c9764a",
  shipDark: "#8a4a2b",
  globe: "#2f7fc9",
  globeLand: "#8fbf9a",
  // Interface
  positive: "#2fae5a",
  negative: "#e0483f",
  info: "#3f8fe0",
  warning: "#f2b134",
  text: "#f4f8ff",
  outline: "#0b1a2a",
  gold: "#ffd45e",
  teal: "#59e0c5",
} as const;

/** Materiais: tudo fosco e facetado (low poly + cel shading). */
export const MATTE = { roughness: 0.9, metalness: 0, flatShading: true } as const;
export const METAL = { roughness: 0.45, metalness: 0.5, flatShading: true } as const;

/** Degraus do cel shading (gradientMap das MeshToonMaterial). */
export const TOON_STEPS = [0.28, 0.58, 0.82, 1] as const;

// Calibrado para PBR + ACES: com environment map e tone mapping, a luz somada antiga
// (2,8 de chave + 0,8 de hemisfério) estourava os brancos e achatava os materiais. Agora a
// chave marca a direção, o hemisfério só abre as sombras e o env faz o resto do trabalho.
export const LIGHTING = {
  ambient: 0.16,
  hemisphere: { sky: "#cfe4ff", ground: "#0e2233", intensity: 0.5 },
  key: { position: [9, 10, 7] as [number, number, number], intensity: 1.95, color: "#f6faff" },
  fill: { position: [-10, 6, 9] as [number, number, number], intensity: 0.32, color: "#8fc4ff" },
  rim: { position: [-2, 5, -12] as [number, number, number], intensity: 0.6, color: "#ffd9a8" },
  shadowMapSize: 2048,
} as const;

/** Perspectiva suave: FOV baixo e câmera afastada preservam a leitura do diorama. */
export const CAMERA = { fov: 24, near: 0.4, far: 500 } as const;

/** Faixas seguras para Shorts/Reels (px na tela 1080x1920). */
export const SAFE = {
  top: 250,
  bottom: 1540,
  side: 90,
  badgeTop: 262,
  captionCenterY: 1216,
} as const;

/** Fundo: sala de máquinas azul-noite, com brilho frio atrás do diorama. */
export const SKY = {
  high: ["#0b1626", "#122b47", "#1d4a6e"],
  low: ["#0b1626", "#16324f", "#245d80"],
} as const;
