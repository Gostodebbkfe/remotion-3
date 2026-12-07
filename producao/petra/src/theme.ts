import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";

// Configuração visual central: paleta, materiais, luz, câmera e áreas seguras (vídeo 7 — Petra, Jordânia).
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
  // Mundo — Petra: arenito rosa-alaranjado em faixas (Umm Ishrin), topo mais claro (Disi), areia clara no vale,
  // pedra recém-cortada mais clara nas fachadas, recessos escuros, cerâmica terracota (tubos), água barrenta na
  // enchente e azul-clara nos canais, junípero escuro nas vigas, calcário claro da cidade de hoje
  cliff: "#c47a5a",
  cliffDark: "#a8613f",
  cliffPale: "#d9a587",
  cliffBand: "#8f4f36",
  cliffTop: "#e3c3a4",
  cut: "#ebc7a6", // pedra recém-entalhada (fachadas)
  cutDark: "#d2a07c",
  recess: "#5a2f1f", // portais e nichos (sombra)
  sand: "#d8bd93",
  sandDark: "#c4a77a",
  wadi: "#b99a6e",
  water: "#6b8f9e",
  flood: "#8a6a44",
  ceramic: "#b5603a",
  wood: "#4e3b2a", // vigas de junípero
  stone: "#cfc2a6", // alvenaria da cidade construída (arenito claro rebocado)
  stoneDark: "#a89a7e",
  marble: "#e6ddc8",
  town: "#efe7d6", // Wadi Musa
  townRoof: "#c9bca4",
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
  hemisphere: { sky: "#ffe9d6", ground: "#8a6a52", intensity: 0.62 },
  // sol da manhã vindo do sudeste, alto: desenha as faixas dos paredões e a frente do Tesouro (que olha para +x)
  key: { position: [520, 620, 380] as [number, number, number], intensity: 2.0, color: "#fff3e0" },
  fill: { position: [-300, 160, -200] as [number, number, number], intensity: 0.6, color: "#cfe3ff" },
  rim: { position: [-60, 120, -420] as [number, number, number], intensity: 0.45, color: "#ffffff" },
  shadowMapSize: 2048,
} as const;

/** Perspectiva suave: FOV baixo e câmera afastada preservam a leitura do esquema. O diorama tem ~2,3 km: far longo. */
export const CAMERA = { fov: 24, near: 0.5, far: 6000 } as const;

/** Faixas seguras para Shorts/Reels (px numa tela 1080x1920). */
export const SAFE = {
  top: 250,
  bottom: 1540,
  side: 90,
  badgeTop: 262,
  captionCenterY: 1418,
} as const;

/** Fundo: céu de deserto — azul-profundo no topo, húrum claro no horizonte; tempestade (cena 3) e noite (cena 7). */
export const SKY = {
  surface: ["#3f7fc4", "#9fc3e3", "#f0dcbf"],
  underground: ["#16304f", "#1d3f63", "#0e2036"],
  storm: ["#3a4350", "#6b6f70", "#a79a84"],
  night: ["#05091a", "#0e1a36", "#2a2340"],
} as const;

/** Cores das palavras-chave nas legendas (as demais palavras ficam brancas). */
export const KEYWORD_COLOR: Record<string, string> = {
  // números -> amarelo
  "363": "#f8c815", "1985": "#f8c815", "2007": "#f8c815", QUASE: "#f8c815", QUARENTA: "#f8c815", METROS: "#f8c815", DOIS: "#f8c815", MIL: "#f8c815",
  ANOS: "#f8c815", TREZE: "#f8c815", NOVENTA: "#f8c815", DUZENTAS: "#f8c815", SEIS: "#f8c815", SEGUNDO: "#f8c815", ANDAR: "#f8c815", TRÊS: "#f8c815",
  CINCO: "#f8c815", FILEIRAS: "#f8c815", OITOCENTAS: "#f8c815", SETE: "#f8c815", CENTÍMETRO: "#f8c815", MILÊNIO: "#f8c815",
  SEISCENTAS: "#f8c815", VISITAS: "#f8c815", ANO: "#f8c815",
  // lugar / gente -> ciano
  PETRA: "#4fdcff", JORDÂNIA: "#4fdcff", NABATEUS: "#4fdcff", TESOURO: "#4fdcff", QASR: "#4fdcff", "AL-BINT": "#4fdcff", MOSTEIRO: "#4fdcff",
  // rota do incenso (por que ali) -> laranja
  INCENSO: "#ff9a2e", ROTA: "#ff9a2e", PEDÁGIO: "#ff9a2e", POÇOS: "#ff9a2e", VALE: "#ff9a2e", ESCONDIDO: "#ff9a2e", DESFILADEIRO: "#ff9a2e",
  // água (como 1) -> azul
  CHUVA: "#7fd0e8", ENCHENTE: "#7fd0e8", REPRESA: "#7fd0e8", TÚNEL: "#7fd0e8", DESVIO: "#7fd0e8", CANAL: "#7fd0e8", TUBOS: "#7fd0e8",
  CERÂMICA: "#7fd0e8", CISTERNA: "#7fd0e8", CIDADE: "#7fb3ff",
  // o entalhe (como 2) -> rosa-claro
  FACHADA: "#f2b7a2", ENTALHADA: "#f2b7a2", CIMA: "#f2b7a2", BAIXO: "#f2b7a2", ANDAIMES: "#f2b7a2", COLUNAS: "#f2b7a2", CORÍNTIAS: "#f2b7a2",
  TEMPLO: "#f2b7a2", CIRCULAR: "#f2b7a2", URNA: "#f2b7a2", TOPO: "#f2b7a2", OBRA: "#f2b7a2",
  // cidade construída (como 3) -> creme
  CONSTRUÍDA: "#e8d9a8", JUNÍPERO: "#e8d9a8", ABALOS: "#e8d9a8", TEATRO: "#e8d9a8", ROCHA: "#e8d9a8", RUA: "#e8d9a8",
  // escala (como 4) -> rosa
  PAREDES: "#f2b7a2", ARQUITETURA: "#f2b7a2", FACHADAS: "#f2b7a2", TÚMULOS: "#f2b7a2", REAIS: "#f2b7a2", PAREDE: "#f2b7a2", LESTE: "#f2b7a2", DEGRAUS: "#f2b7a2",
  // terremoto -> vermelho; o que fica -> verde
  TERREMOTO: "#ff5a5d", ATINGE: "#ff5a5d", RUI: "#ff5a5d", CONSTRUÍDO: "#ff5a5d", VAI: "#ff5a5d", CHÃO: "#ff5a5d", ESVAZIA: "#ff5a5d",
  FICAM: "#20b85a", PENHASCO: "#20b85a",
  // hoje -> verde/amarelo/areia
  VENTO: "#e8d9a8", SAL: "#e8d9a8", ROEM: "#e8d9a8", PATRIMÔNIO: "#20b85a", MARAVILHA: "#20b85a",
  // fecho -> amarelo
  AGORA: "#f8c815", SABE: "#f8c815",
};
export const KEYWORD_DEFAULT = "#4fdcff";
