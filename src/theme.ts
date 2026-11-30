export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 600, // 20 s
} as const;

export const COLORS = {
  night0: "#03060f",
  night1: "#071231",
  night2: "#0d2158",
  night3: "#16357d",
  gold: "#F7C860",
  goldDeep: "#B8802A",
  goldSoft: "#FFE6AE",
  red: "#C4122F",
  redDeep: "#7d0a1e",
  cream: "#FFF7EA",
  ice: "#D7E9FF",
  warm: "#FFB45C",
};

export const FONTS = {
  script: '"GreatVibes", "PlayfairDisplay", serif',
  heavy: '"Montserrat", "Helvetica Neue", Arial, sans-serif',
  serif: '"PlayfairDisplay", Georgia, serif',
};

/** área central do palco (o "postal" com o cenário) */
export const PANEL = {
  x: 64,
  y: 604,
  w: 952,
  h: 700,
  radius: 36,
};

export const TEXT = {
  kickerY: 208,
  titleY: 262,
  subY: 470,
  captionY: 1352,
};

export const SCENE_SRC = "scene-christmas.png";
export const SCENE_RATIO = 1512 / 520;
