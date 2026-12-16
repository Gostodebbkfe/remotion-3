// Tema visual — "Por que a Lua parece seguir você?" (3D low-poly noturno)
export const FONT = '"Montserrat", system-ui, -apple-system, sans-serif';

export const SKY = {
  /** Céu noturno urbano (space.bg = 0) */
  night: ["#081226", "#13294d", "#244370"] as const,
  /** Céu tenso do Gancho 2 aos 30 s (space.bg = 0.45) */
  hook30: ["#040917", "#0a1733", "#152b54"] as const,
  /** Espaço profundo (space.bg = 1) */
  space: ["#02040a", "#050c1c", "#0b1630"] as const,
};

export const PALETTE = {
  // Papéis semânticos (cor + ícone + texto)
  positive: "#20b85a",
  negative: "#e5383b",
  info: "#2f7df6",
  warning: "#f8c815",
  accent: "#4fdcff",
  outline: "#0a1420",

  // Diorama noturno
  pedestalTop: "#1f3a36",
  pedestalGrassAlt: "#264741",
  pedestalSub: "#1f2b3d",
  pedestalDeep: "#0e1622",
  asphalt: "#273040",
  asphaltEdge: "#354156",
  roadStripe: "#f8c815",
  sidewalk: "#616e84",
  sidewalkCurb: "#78869e",

  // Postes & vegetação
  lampSteel: "#6f7d91",
  lampDark: "#455163",
  lampGlow: "#ffd166",
  treeBark: "#4b382d",
  treeLeaf1: "#1f4f45",
  treeLeaf2: "#2a6657",
  treeLeaf3: "#357c6a",

  // Casas & montanhas
  houseWallA: "#3d5170",
  houseWallB: "#475c7d",
  houseWallC: "#354866",
  houseRoofA: "#27354d",
  houseRoofB: "#5a3946",
  houseTrim: "#c8d5e8",
  windowWarm: "#ffda79",
  mountainDark: "#1d2c48",
  mountainMid: "#293e63",
  mountainLight: "#36507d",
  mountainSnow: "#9ab3d6",
  cloudTop: "#5a7299",
  cloudBot: "#2c4063",

  // Lua & Espaço
  moonBase: "#f4f1de",
  moonRim: "#fbf9ef",
  moonMaria: "#ccc6ac",
  moonCrater: "#b3ad93",
  moonHalo: "#fff5cc",
  earthOcean: "#1b6fe5",
  earthOceanDeep: "#1253b5",
  earthLand: "#28b463",
  earthLandAlt: "#45c97a",
  earthIce: "#eaf4ff",
  earthAtmo: "#66d1ff",

  // Personagens & veículos
  walkerAJacket: "#269fe6",
  walkerAJacketDark: "#1a74ad",
  walkerAScarf: "#f8c815",
  walkerAPack: "#d95d39",
  walkerAPants: "#27344d",
  walkerAShoe: "#ef476f",
  walkerASkin: "#f1c29b",
  walkerAHair: "#2c221e",

  walkerBJacket: "#f4b91a",
  walkerBJacketDark: "#c79108",
  walkerBPack: "#2d9cdb",
  walkerBPants: "#253147",
  walkerBSkin: "#d89b72",
  walkerBHair: "#1e1918",

  carMain: "#ef476f",
  carMainDark: "#c22f53",
  carTwin: "#f59e0b",
  carTwinDark: "#c47905",
  carGlass: "#7cc8f5",
  carGlassDark: "#1d3557",
  tire: "#1b2029",
  rim: "#cfd8e3",

  // Raios óticos
  rayGaze: "#93e9ff",
  rayMoon: "#4fdcff",
  rayPost: "#ef4444",
  rayHouse: "#f59e0b",
  rayMountain: "#a78bfa",
  rayCurve: "#f8c815",
} as const;

export const LIGHTING = {
  ambient: 0.72,
  hemisphere: { sky: "#b8d4ff", ground: "#182436", intensity: 1.05 },
  key: { position: [-8, 18, 12] as [number, number, number], intensity: 2.15, color: "#e6f0ff" },
  fill: { position: [14, 9, 10] as [number, number, number], intensity: 0.95, color: "#ffdca8" },
  rim: { position: [0, 12, -18] as [number, number, number], intensity: 1.15, color: "#b6e6ff" },
  shadowMapSize: 1024,
} as const;

export const CAMERA = {
  fov: 24,
  near: 0.25,
  far: 180,
} as const;

export const SAFE = {
  top: 250,
  bottom: 1540,
  side: 90,
  badgeTop: 262,
  captionCenterY: 1418,
} as const;

export const KEYWORD_DEFAULT = "#4fdcff";

export const KEYWORD_COLOR: Record<string, string> = {
  // Amarelo — ação, atenção, perguntas, ângulos
  ESPERA: "#f8c815",
  CHOQUE: "#f8c815",
  QUANTAS: "#f8c815",
  ANDAR: "#f8c815",
  RÁPIDO: "#f8c815",
  ACELERAR: "#f8c815",
  VOANDO: "#f8c815",
  GIRA: "#f8c815",
  QUARENTA: "#f8c815",
  CINCO: "#f8c815",
  GRAUS: "#f8c815",
  GRAU: "#f8c815",
  SEIS: "#f8c815",
  COMPARE: "#f8c815",
  CURVA: "#f8c815",
  NOVENTA: "#f8c815",
  TROCA: "#f8c815",
  JANELA: "#f8c815",
  ATALHO: "#f8c815",
  CÉREBRO: "#f8c815",

  // Vermelho — alerta, erro, negação, objeto próximo
  PERSEGUE: "#ff6b6b",
  OPOSTOS: "#ff6b6b",
  POSTE: "#ff6b6b",
  POSTES: "#ff6b6b",
  MUDA: "#ff6b6b",
  PERTO: "#ff6b6b",
  NÃO: "#ff6b6b",

  // Verde — solução, conceitos-chave, números reais
  PARALAXE: "#3be37d",
  FIXO: "#3be37d",
  TREZENTOS: "#3be37d",
  OITENTA: "#3be37d",
  QUATRO: "#3be37d",
  MIL: "#3be37d",
  TRINTA: "#3be37d",
  TERRAS: "#3be37d",
  INVISÍVEL: "#3be37d",
  PROVAR: "#3be37d",
  ZERO: "#3be37d",
  ENTENDE: "#3be37d",

  // Ciano — Lua, distância, céu, rotação
  LUA: "#4fdcff",
  SEGUE: "#4fdcff",
  SEGUIR: "#4fdcff",
  DISTÂNCIA: "#4fdcff",
  ROTAÇÃO: "#4fdcff",
  TERRA: "#4fdcff",
  ÂNGULO: "#4fdcff",
  MILÉSIMOS: "#4fdcff",
};
