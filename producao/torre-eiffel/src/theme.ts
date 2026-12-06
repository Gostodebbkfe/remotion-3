import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";

// Configuração visual central: paleta, materiais, luz, câmera e áreas seguras (vídeo 4 — Torre Eiffel).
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
  // Mundo — Paris: céu de manhã clara, pedra de Paris (creme), telhados de zinco, ferro "marrom Torre Eiffel",
  // grama do Champ de Mars, Sena cinza-azul; o forno de rebites é o único acento quente (cena 6)
  parisStone: "#d9cdb3",
  parisStoneShade: "#bfb196",
  parisRoof: "#7d8894",
  parisRoofDark: "#5f6973",
  iron: "#6b5238", // ferro forjado pintado de "marrom Torre Eiffel" (tom do pé)
  ironLight: "#8c6e4e", // tom do topo (a pintura real clareia com a altura)
  ironDark: "#4f3c29",
  rust: "#9a6a3c",
  concrete: "#a9a59b",
  limestone: "#d9d2bd",
  limestoneDark: "#a79e86",
  grass: "#7fa35a",
  grassDark: "#5f8244",
  gravel: "#bdb296",
  wood: "#8a6a45",
  woodDark: "#6b4a2e",
  seine: "#4f7fa3",
  seineLight: "#76a3c2",
  quay: "#b9b3a2",
  gold: "#d4a53a", // cúpula dos Invalides / detalhes da Exposição
  flagBlue: "#2148a8",
  flagRed: "#d13a3a",
  fairRed: "#c9553c", // pavilhões da Exposição de 1889 (esquemáticos)
  fairCream: "#e8dcc0",
  fairTeal: "#4e8f8a",
  furnace: "#ff9a2e",
  furnaceCore: "#ffe08a",
  ember: "#ff5a1f",
  smoke: "#6b6f78",
  metal: "#b9c2cc",
  cloud: "#f4f1e6",
  crowd: "#3b4a6b",
  moon: "#f3f0dc",
} as const;

/** Acabamento levemente fosco para todo o diorama. */
export const MATTE = { roughness: 0.88, metalness: 0, flatShading: true } as const;
export const METAL = { roughness: 0.42, metalness: 0.5, flatShading: true } as const;

export const LIGHTING = {
  ambient: 0.45,
  hemisphere: { sky: "#dfe9f5", ground: "#6a6a58", intensity: 0.8 },
  // sol da manhã vindo do sudeste, lateral para desenhar a treliça
  key: { position: [30, 40, 26] as [number, number, number], intensity: 2.0, color: "#fff3e0" },
  fill: { position: [-26, 14, -10] as [number, number, number], intensity: 0.7, color: "#cfe6ff" },
  rim: { position: [-8, 18, -30] as [number, number, number], intensity: 0.55, color: "#ffffff" },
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

/** Fundo: céu de Paris — manhã clara (o vídeo inteiro é de dia; a noite fica só no motor). */
export const SKY = {
  surface: ["#6fa3d6", "#bcd5ea", "#efe7d6"],
  underground: ["#16304f", "#1d3f63", "#0e2036"],
  storm: ["#1b2430", "#2b3646", "#3a4656"],
  night: ["#05091a", "#0e1a36", "#2a2340"],
} as const;

/** Cores das palavras-chave nas legendas (as demais palavras ficam brancas). */
export const KEYWORD_COLOR: Record<string, string> = {
  // números -> amarelo
  "1889": "#f8c815", "1887": "#f8c815", "1909": "#f8c815", "300": "#f8c815", "20": "#f8c815", "107": "#f8c815",
  DOIS: "#f8c815", CINCO: "#f8c815", SEIS: "#f8c815", DEZOITO: "#f8c815", MEIO: "#f8c815", MILHÕES: "#f8c815",
  // Paris / torre -> ciano
  PARIS: "#4fdcff", TORRE: "#4fdcff", EIFFEL: "#4fdcff", METROS: "#4fdcff", FRANÇA: "#4fdcff", FRANCESA: "#4fdcff",
  // exposição / concurso (por que existiu) -> azul
  EXPOSIÇÃO: "#7fb3ff", UNIVERSAL: "#7fb3ff", REVOLUÇÃO: "#7fb3ff", CONCURSO: "#7fb3ff", ENTRADA: "#7fb3ff", ARCO: "#7fb3ff", GUSTAVE: "#7fb3ff",
  // protesto / ameaça de demolição -> vermelho
  ARTISTAS: "#ff5a5d", PROTESTARAM: "#ff5a5d", INÚTIL: "#ff5a5d", MONSTRUOSA: "#ff5a5d", CONTRATO: "#ff5a5d", DESMONTADA: "#ff5a5d", PRAZO: "#ff5a5d", VENCEU: "#ff5a5d",
  // bases / peças / fábrica -> creme (pedra, ferro, papel)
  BASES: "#e8d9a8", PILARES: "#e8d9a8", PEDRA: "#e8d9a8", SENA: "#e8d9a8", CÁPSULAS: "#e8d9a8", COMPRIMIDO: "#e8d9a8", ARGILA: "#e8d9a8", FIRME: "#e8d9a8", NÍVEL: "#e8d9a8",
  FERRO: "#e8d9a8", FÁBRICA: "#e8d9a8", PEÇAS: "#e8d9a8", REBITES: "#e8d9a8", FURO: "#e8d9a8", PERFURADO: "#e8d9a8", MILÍMETRO: "#e8d9a8",
  // montagem -> laranja
  ANOS: "#ff9a2e", MESES: "#ff9a2e", DIAS: "#ff9a2e", OPERÁRIOS: "#ff9a2e", GUINDASTES: "#ff9a2e", REBITE: "#ff9a2e", AQUECIA: "#ff9a2e", SEGURAVA: "#ff9a2e", MARTELAVAM: "#ff9a2e",
  // altura / vento / engenharia -> verde
  TOPO: "#20b85a", ALTA: "#20b85a", MUNDO: "#20b85a", VENTO: "#20b85a", CURVAS: "#20b85a", CÁLCULO: "#20b85a", CENTÍMETROS: "#20b85a", PERNAS: "#20b85a", BALANÇA: "#20b85a",
  // por que ainda está lá -> verde/azul
  ANTENA: "#4fdcff", TELÉGRAFO: "#4fdcff", FIO: "#4fdcff", VISITAS: "#4fdcff", ANO: "#4fdcff",
  // fecho -> amarelo
  AGORA: "#f8c815", SABE: "#f8c815",
};
export const KEYWORD_DEFAULT = "#4fdcff";
