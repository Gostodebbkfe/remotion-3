import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

for (const weight of ["700", "800", "900"] as const) {
  void loadFont({
    family: "Montserrat",
    url: staticFile(`fonts/montserrat-latin-${weight}-normal.woff2`),
    weight,
  });
  void loadFont({
    family: "Montserrat",
    url: staticFile(`fonts/montserrat-latin-ext-${weight}-normal.woff2`),
    weight,
  });
}

export const FONT = "Montserrat, sans-serif";

export const PALETTE = {
  // Estados didáticos (ícone + cor + texto)
  positive: "#20b85a",
  negative: "#e5383b",
  info: "#2f7df6",
  warning: "#f8c815",
  // Interface
  text: "#ffffff",
  outline: "#08121e",
  accent: "#53d6ff",
  // Paleta do Corcovado & Cristo Redentor
  granite: "#687482",
  graniteDark: "#4a5563",
  graniteCut: "#8391a1",
  forest: "#2d6a42",
  forestDark: "#1e4b2e",
  concrete: "#adb6c0",
  concreteDark: "#858f9b",
  rebar: "#d97724",
  soapstone: "#ede8dd",
  soapstoneWarm: "#f6f2e9",
  copper: "#f2a93b",
  lightning: "#6ef3ff",
  dangerGlow: "#ff4242",
  railWood: "#7c5234",
  trainRed: "#cf3a32",
  pedestalBase: "#1e2733",
} as const;

export const MATTE = { roughness: 0.86, metalness: 0.02, flatShading: true } as const;
export const METAL = { roughness: 0.36, metalness: 0.58, flatShading: true } as const;

export const LIGHTING = {
  ambient: 0.58,
  hemisphere: { sky: "#e3f3ff", ground: "#5c6458", intensity: 1.08 },
  key: { position: [11, 18, 13] as [number, number, number], intensity: 2.45, color: "#fff5e4" },
  fill: { position: [-13, 7, 9] as [number, number, number], intensity: 0.8, color: "#cde5ff" },
  rim: { position: [-5, 10, -14] as [number, number, number], intensity: 0.65, color: "#ffffff" },
  shadowMapSize: 2048,
} as const;

export const CAMERA = { fov: 24, near: 0.5, far: 400 } as const;

export const SAFE = {
  top: 250,
  bottom: 1540,
  side: 90,
  badgeTop: 262,
  captionCenterY: 1418,
} as const;

export const SKY = {
  day: ["#64b5eb", "#b5e1f7", "#eaf3ee"],
  heat: ["#e08b3e", "#f3c77e", "#f7ecd5"],
  storm: ["#141e30", "#243b55", "#1c2b3d"],
  golden: ["#3a6ea5", "#f09d51", "#fce1a6"],
} as const;

export const KEYWORD_COLOR: Record<string, string> = {
  // Alertas / obstáculos (vermelho/amarelo)
  MACIÇA: "#ff6b6b",
  RACHA: "#ff6b6b",
  VENTANIA: "#ffd166",
  CAMINHÃO: "#ff6b6b",
  VENTO: "#ffd166",
  TRINCAR: "#ff6b6b",
  RAIOS: "#ffd166",
  DESCARGA: "#ff6b6b",
  // Soluções / engenharia (verde/ciano)
  TRENZINHO: "#5ef28c",
  CREMALHEIRA: "#5ef28c",
  PEDESTAL: "#5ef28c",
  GRANITO: "#6be4ff",
  ROCHA: "#6be4ff",
  ESQUELETO: "#5ef28c",
  OCO: "#6be4ff",
  CONCRETO: "#5ef28c",
  ARMADO: "#5ef28c",
  QUATRO: "#ffd166",
  DOZE: "#ffd166",
  "VIGA-TRELIÇA": "#5ef28c",
  TRELIÇA: "#5ef28c",
  BALANÇO: "#5ef28c",
  EQUILIBRANDO: "#5ef28c",
  TRIÂNGULOS: "#6be4ff",
  "PEDRA-SABÃO": "#5ef28c",
  COROA: "#5ef28c",
  "PARA-RAIOS": "#5ef28c",
  ESCADARIA: "#6be4ff",
  ESCOTILHAS: "#5ef28c",
  REPAROS: "#5ef28c",
  CRISTO: "#ffd166",
  REDENTOR: "#ffd166",
};

export const KEYWORD_DEFAULT = "#53d6ff";
