import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";

// Configuração visual central: paleta, materiais, luz, câmera e áreas seguras (vídeo 7 — Petra, Jordânia; paleta reescrita na Fase 2: arenito rosa, areia clara, céu azul-profundo).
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
  // Mundo — Roma: céu de dia claro, travertino creme (fachada), tufa cinza-escuro (paredes internas), concreto
  // acinzentado (abóbadas/fundação), tufo romano alaranjado (tijolo dos contrafortes), grama seca dourada do vale,
  // água azul do lago de Nero, lona crua do velário, bronze dos consoles; o único acento quente é a luz baixa
  // do terremoto (cena 7) e o velho tijolo dos palácios (cena 7)
  travertine: "#ddd2b8", // blocos da fachada
  travertineDark: "#b8ab8c",
  travertineLight: "#efe6d2",
  tuff: "#6f6a62", // tufa cinza (parede radial, estrutura)
  tuffDark: "#524e48",
  brick: "#a3553a", // tijolo romano (ático, contrafortes de Stern/Valadier)
  brickDark: "#7e3f2a",
  concrete: "#8f877a", // concreto de pozolana (abóbadas, fundação)
  concreteDark: "#6e675c",
  marble: "#e6ddc8", // assentos da cavea
  plaza: "#c9b58a", // terra batida ao redor (vale de Roma)
  grass: "#9aa86a",
  grassDark: "#7d8a52",
  lake: "#4a8aa8", // lago de Nero (cena 2)
  lakeDeep: "#2f6a86",
  clay: "#8b7355", // leito de argila do lago
  wood: "#7a5a38",
  woodDark: "#5a4028",
  canvas: "#e8dcc0", // velário
  bronze: "#b08a3e",
  iron: "#4a4a48",
  sand: "#c9b58a", // arena
  redThrone: "#b8352b",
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

/** Fundo: céu de Roma — dia claro (o vídeo inteiro é de dia). */
export const SKY = {
  surface: ["#5f9fd8", "#b9d6ea", "#f1ecdc"],
  underground: ["#16304f", "#1d3f63", "#0e2036"],
  storm: ["#1b2430", "#2b3646", "#3a4656"],
  night: ["#05091a", "#0e1a36", "#2a2340"],
} as const;

/** Cores das palavras-chave nas legendas (as demais palavras ficam brancas). */
export const KEYWORD_COLOR: Record<string, string> = {
  // números -> amarelo
  "80": "#f8c815", "1349": "#f8c815", "1980": "#f8c815", "2007": "#f8c815", CINQUENTA: "#f8c815", QUARENTA: "#f8c815", OITO: "#f8c815", DOZE: "#f8c815",
  DEZ: "#f8c815", CEM: "#f8c815", TREZENTAS: "#f8c815", DUZENTOS: "#f8c815", QUINZE: "#f8c815", MIL: "#f8c815", MILHÕES: "#f8c815", ANO: "#f8c815", ANOS: "#f8c815",
  METROS: "#f8c815", TONELADAS: "#f8c815", LUGARES: "#f8c815",
  // lugar / gente -> ciano
  ROMA: "#4fdcff", NERO: "#4fdcff", VESPASIANO: "#4fdcff", TÍVOLI: "#4fdcff", ANFITEATRO: "#4fdcff", COLOSEU: "#4fdcff",
  // lago / fundação (por que ali) -> azul-água
  LAGO: "#7fd0e8", DRENAR: "#7fd0e8", BASE: "#7fd0e8",
  // materiais (como 1) -> creme
  TRAVERTINO: "#e8d9a8", TUFA: "#e8d9a8", CONCRETO: "#e8d9a8", PEDRA: "#e8d9a8", FERRO: "#e8d9a8", OBRA: "#e8d9a8",
  // arcos / concreto que endurece (como 2) -> azul
  VAZIO: "#7fb3ff", ARCOS: "#7fb3ff", PILARES: "#7fb3ff", ABÓBADAS: "#7fb3ff", CINZA: "#7fb3ff", VULCÂNICA: "#7fb3ff", ENDURECE: "#7fb3ff",
  // velário (como 3) -> laranja
  MASTROS: "#ff9a2e", VELÁRIO: "#ff9a2e", LONA: "#ff9a2e", MARINHEIROS: "#ff9a2e", SOMBRA: "#ff9a2e", COLUNAS: "#ff9a2e",
  // hipogeu (como 4) -> vermelho
  ARENA: "#ff5a5d", TÚNEIS: "#ff5a5d", JAULAS: "#ff5a5d", GUINCHOS: "#ff5a5d", LEÕES: "#ff5a5d", CENÁRIO: "#ff5a5d", ALÇAPÕES: "#ff5a5d", PALCO: "#ff5a5d", ARMADILHA: "#ff5a5d",
  // ruína (por que está assim) -> vermelho/verde
  JOGOS: "#ff5a5d", PEDREIRA: "#ff5a5d", TERREMOTO: "#ff5a5d", DESABOU: "#ff5a5d", DERRUBA: "#ff5a5d", ARRANCAM: "#ff5a5d",
  NORTE: "#20b85a", AGUENTA: "#20b85a", PALÁCIOS: "#ff9a2e", SUL: "#ff5a5d",
  // hoje -> verde/amarelo
  PATRIMÔNIO: "#20b85a", HUMANIDADE: "#20b85a", MARAVILHA: "#20b85a", MUNDO: "#20b85a", VISITAS: "#f8c815", LUTA: "#ff5a5d",
  // fecho -> amarelo
  AGORA: "#f8c815", SABE: "#f8c815",
};
export const KEYWORD_DEFAULT = "#4fdcff";
