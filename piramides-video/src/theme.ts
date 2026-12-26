// Paleta cel-shading: tons chapados, contorno escuro e cores de estado didáticas.
export const PALETTE = {
  outline: "#2b1d14",
  sand: "#e9c98b",
  sandDeep: "#d9b276",
  wetSand: "#9c6f3e",
  limestone: "#f3e8c9",
  limestoneShade: "#dcc38c",
  rock: "#e4cf98",
  rampClay: "#c59b5e",
  river: "#3aa6d8",
  wood: "#a8703a",
  palm: "#8f6234",
  palmLeaf: "#4f9b4a",
  linen: "#f0e4c4",
  skin: "#a7663f",
  hair: "#2a1d14",
  water: "#5fc1ee",
  sun: "#ffd76b",
  positive: "#20b85a",
  negative: "#e5383b",
  info: "#2f7df6",
  warning: "#f8c815",
} as const;

export const SKY = {
  dusk: ["#22355f", "#6a5a92", "#f2a062", "#ffd39a"],
  day: ["#6fc0ee", "#b9e3f7", "#fbe7bb"],
  morning: ["#8ad3f4", "#d6f0fb", "#fde9bf"],
} as const;

export const skyGradient = (stops: readonly string[]) =>
  `linear-gradient(180deg, ${stops.join(", ")})`;
