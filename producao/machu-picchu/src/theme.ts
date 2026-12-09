import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";

// Configuração visual central: paleta, materiais, luz, câmera e áreas seguras (vídeo 8 — Taj Mahal, Agra, Índia).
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
  // Mundo — Taj Mahal: mármore branco-creme (amarela com a poluição), arenito vermelho de Agra no terraço, mesquita e
  // portão, tijolo do núcleo, cal clara nos poços, solo escuro da margem, jardim verde do charbagh, água do Yamuna
  // barrenta e azul-clara no espelho d'água, madeira dos andaimes, ouro do pináculo, basalto negro da caligrafia
  marble: "#efe9dc",
  marbleShade: "#d9d2c2",
  marbleYellow: "#cbb98a", // poluição (amarelado)
  sandstone: "#b9624a",
  sandstoneDark: "#9a4c38",
  brick: "#b5654a",
  brickDark: "#8f4a36",
  lime: "#cfc6b0", // pedra e cal nos poços
  soil: "#6b5540",
  soilDark: "#4e3c2c",
  garden: "#5f9a4a",
  gardenDark: "#467a36",
  trunk: "#5a4030",
  wood: "#8a6a45", // andaimes
  walk: "#d8c9a8", // caminhos do jardim
  water: "#6b9aa8", // Yamuna
  pool: "#8fc3d6", // espelho d'água
  basalt: "#2a2422", // caligrafia
  town: "#d9c7a8", // Agra
  townRoof: "#b9a58a",
  fort: "#a85a42", // forte de Agra
  metal: "#b9c2cc",
  moon: "#f3f0dc",
  cloud: "#f4f1e6",
  gold: "#d4a53a",
} as const;

/** Acabamento levemente fosco para todo o diorama. */
export const MATTE = { roughness: 0.92, metalness: 0, flatShading: true } as const;
export const METAL = { roughness: 0.42, metalness: 0.5, flatShading: true } as const;

export const LIGHTING = {
  ambient: 0.5,
  hemisphere: { sky: "#eaf1fb", ground: "#7a7a5a", intensity: 0.66 },
  // sol da manhã vindo do sudeste, alto: ilumina a face sul (o portal visto do jardim) e a face leste do mármore
  key: { position: [520, 620, 380] as [number, number, number], intensity: 2.0, color: "#fff6e6" },
  fill: { position: [-300, 160, -200] as [number, number, number], intensity: 0.65, color: "#d6e6ff" },
  rim: { position: [-60, 120, -420] as [number, number, number], intensity: 0.45, color: "#ffffff" },
  shadowMapSize: 2048,
} as const;

/** Perspectiva suave: FOV baixo e câmera afastada preservam a leitura do esquema. O diorama tem ~1,5 km (pedreira a oeste): far longo. */
export const CAMERA = { fov: 24, near: 0.5, far: 6000 } as const;

/** Faixas seguras para Shorts/Reels (px numa tela 1080x1920). */
export const SAFE = {
  top: 250,
  bottom: 1540,
  side: 90,
  badgeTop: 262,
  captionCenterY: 1418,
} as const;

/** Fundo: céu do norte da Índia — azul no topo, névoa clara e quente no horizonte; sem noite nem tempestade neste vídeo. */
export const SKY = {
  surface: ["#3d7fc6", "#a6cbe6", "#efe2cf"],
  underground: ["#16304f", "#1d3f63", "#0e2036"],
  storm: ["#3a4350", "#6b6f70", "#a79a84"],
  night: ["#05091a", "#0e1a36", "#2a2340"],
} as const;

/** Cores das palavras-chave nas legendas (as demais palavras ficam brancas). */
export const KEYWORD_COLOR: Record<string, string> = {
  // números -> amarelo
  "1631": "#f8c815", "1983": "#f8c815", SETENTA: "#f8c815", TRÊS: "#f8c815", METROS: "#f8c815", QUATRO: "#f8c815", SÉCULOS: "#f8c815",
  DÉCIMO: "#f8c815", QUARTO: "#f8c815", QUARENTA: "#f8c815", E: "#f8c815", PEDRAS: "#f8c815", QUATROCENTOS: "#f8c815", QUIULÔMETROS: "#f8c815",
  "QUILÔMETROS": "#f8c815", MIL: "#f8c815", DEZESSEIS: "#f8c815", DUAS: "#f8c815", CASCAS: "#f8c815", SETE: "#f8c815", MILHÕES: "#f8c815",
  VISITAS: "#f8c815", ANO: "#f8c815",
  // lugar / gente -> ciano
  AGRA: "#4fdcff", ÍNDIA: "#4fdcff", TAJ: "#4fdcff", MAHAL: "#4fdcff", MUMTAZ: "#4fdcff", SHAH: "#4fdcff", JAHAN: "#4fdcff", YAMUNA: "#4fdcff",
  MAKRANA: "#4fdcff", ALCORÃO: "#4fdcff", CHARBAGH: "#4fdcff", JAWAB: "#4fdcff",
  // fundação (como 1) -> laranja
  SOLO: "#ff9a2e", MARGEM: "#ff9a2e", ENGENHEIROS: "#ff9a2e", POÇOS: "#ff9a2e", CAMADA: "#ff9a2e", FIRME: "#ff9a2e", PEDRA: "#ff9a2e",
  CAL: "#ff9a2e", PLATAFORMA: "#ff9a2e", ARENITO: "#ff9a2e", PEDESTAL: "#ff9a2e", MÁRMORE: "#ff9a2e",
  // mármore / estrutura (como 2) -> azul
  ELEFANTES: "#7fd0e8", RAMPA: "#7fd0e8", TERRA: "#7fd0e8", CORPO: "#7fd0e8", EDIFÍCIO: "#7fd0e8", TIJOLO: "#7fd0e8", REVESTIMENTO: "#7fd0e8",
  // decoração (como 3) -> rosa
  FLORES: "#f2b7a2", VERSOS: "#f2b7a2", CALIGRAFIA: "#f2b7a2", CONTORNAM: "#f2b7a2", PORTAIS: "#f2b7a2", MINARETES: "#f2b7a2",
  EMOLDURAM: "#f2b7a2", DOMO: "#f2b7a2",
  // jardim (como 4) -> verde
  JARDIM: "#9be08a", QUADRANTES: "#9be08a", CORTADOS: "#9be08a", ESPELHO: "#9be08a", ÁGUA: "#9be08a", MESQUITA: "#9be08a", LADO: "#9be08a",
  OUTRO: "#9be08a", SIMETRIA: "#9be08a", VALE: "#9be08a", MAIS: "#9be08a", FUNÇÃO: "#9be08a",
  // por que ainda está de pé -> verde; ameaça -> vermelho
  DUPLO: "#20b85a", UMA: "#20b85a", DENTRO: "#20b85a", OUTRA: "#20b85a", INCLINAÇÃO: "#20b85a", FORA: "#20b85a",
  TÚMULO: "#20b85a", TERREMOTO: "#ff5a5d", DERRUBAR: "#ff5a5d", CAEM: "#ff5a5d", LONGE: "#ff5a5d",
  // hoje -> vermelho (poluição) / verde (limpeza, patrimônio)
  POLUIÇÃO: "#ff5a5d", AMARELA: "#ff5a5d", LAMA: "#20b85a", ARGILA: "#20b85a", LIMPA: "#20b85a", PATRIMÔNIO: "#20b85a", HUMANIDADE: "#20b85a",
  // fecho -> amarelo
  AGORA: "#f8c815", SABE: "#f8c815",
};
export const KEYWORD_DEFAULT = "#4fdcff";
