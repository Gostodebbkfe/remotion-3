// Fonte empacotada localmente (@fontsource/montserrat): o render não depende de rede
// externa (com o loader remoto do Google Fonts, ambientes offline travam no delayRender).
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";

// Configuração visual central: paleta do deserto, materiais cel shading, luz, câmera
// e áreas seguras do formato vertical.

export const FONT = "Montserrat";

export const PALETTE = {
  // Areia e rocha
  sand: "#e8cfa0",
  sandLight: "#f3ddb6",
  sandDark: "#cbab78",
  sandShadow: "#a37d4d",
  gravel: "#d9b885",
  limestone: "#e6d8b8",
  limestoneDark: "#c9b58c",
  limestoneDeep: "#b19a72",
  bedrock: "#a8845b",
  // Pirâmide
  pyramid: "#d8bd93",
  pyramidShadow: "#b99a70",
  casing: "#fbf4e2",
  casingEdge: "#e2d5b6",
  granite: "#c07a63",
  graniteDark: "#9c5a46",
  // Água e vegetação
  water: "#2fa1d6",
  waterDeep: "#1b6f9e",
  waterFoam: "#d9f2fb",
  palm: "#6f9b46",
  palmDark: "#4e7a34",
  // Terra e madeira (rampas, trenós, ferramentas)
  earth: "#c08a4e",
  earthDark: "#9b6a38",
  brick: "#b4784a",
  wood: "#a9713f",
  woodDark: "#7d5029",
  rope: "#e6d3a3",
  // Trabalhadores
  skin: "#b9764b",
  linen: "#f0e6cf",
  linenShade: "#d6c6a4",
  // Interface
  positive: "#2fae5a",
  negative: "#e0483f",
  info: "#2979c9",
  warning: "#f2b134",
  text: "#fffaf0",
  outline: "#3a2313",
  gold: "#ffd45e",
  teal: "#59e0c5",
} as const;

/** Materiais: tudo fosco e facetado (low poly + cel shading). */
export const MATTE = { roughness: 0.9, metalness: 0, flatShading: true } as const;
export const METAL = { roughness: 0.45, metalness: 0.5, flatShading: true } as const;

/** Degraus do cel shading (gradientMap das MeshToonMaterial). */
export const TOON_STEPS = [0.28, 0.58, 0.82, 1] as const;

export const LIGHTING = {
  ambient: 0.38,
  hemisphere: { sky: "#ffe9c7", ground: "#a5713c", intensity: 0.75 },
  key: { position: [11, 8.5, 8] as [number, number, number], intensity: 2.95, color: "#fff2d6" },
  fill: { position: [-11, 5, 9] as [number, number, number], intensity: 0.42, color: "#bcd8ff" },
  rim: { position: [-3, 6, -12] as [number, number, number], intensity: 0.75, color: "#ffd9a8" },
  shadowMapSize: 2048,
} as const;

/** Perspectiva suave: FOV baixo e câmera afastada preservam a leitura do diorama. */
export const CAMERA = { fov: 24, near: 0.5, far: 400 } as const;

/** Faixas seguras para Shorts/Reels (px na tela 1080x1920). */
// Legenda em ~63% da altura: abaixo do miolo da ação e ACIMA da faixa que o Reels/TikTok
// cobre com nome do perfil, descrição e botões (últimos ~560 px). O valor antigo (1418 =
// 74%) ficava dentro dessa faixa e era encoberto no feed.
export const SAFE = {
  top: 250,
  bottom: 1540,
  side: 90,
  badgeTop: 262,
  captionCenterY: 1216,
} as const;

/** Fundo: céu do deserto (dourado baixo, azul alto). */
export const SKY = {
  high: ["#4f9dd0", "#9fd0e6", "#f6e3bb"],
  low: ["#f0a45c", "#f8cf94", "#fbe7c8"],
  night: ["#1a2f57", "#33507d", "#f0b06a"],
} as const;
