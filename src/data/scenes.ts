export type SfxCue = {file: string; at: number; volume: number};

export type SceneData = {
  id: string;
  start: number;
  duration: number;
  /** frase-chave exibida como legenda elegante */
  caption: string;
  /** chamada curta acima da legenda */
  kicker: string;
  sfx: SfxCue[];
};

export const FPS = 30;

export const SCENES: SceneData[] = [
  {
    id: "flocos",
    start: 0,
    duration: 108,
    caption: "Quando a neve começa a cair…",
    kicker: "24 de dezembro",
    sfx: [{file: "snow-whoosh.wav", at: 6, volume: 0.5}],
  },
  {
    id: "santa",
    start: 108,
    duration: 120,
    caption: "…o Papai Noel já está a caminho",
    kicker: "Chegou o trenó",
    sfx: [
      {file: "magic-chime.wav", at: 4, volume: 0.55},
      {file: "sparkle.wav", at: 26, volume: 0.35},
    ],
  },
  {
    id: "trenó",
    start: 228,
    duration: 144,
    caption: "Com o saco cheio de presentes",
    kicker: "A vila já está iluminada",
    sfx: [
      {file: "sleigh-zoom.wav", at: 16, volume: 0.45},
      {file: "sparkle.wav", at: 60, volume: 0.3},
      {file: "sparkle.wav", at: 96, volume: 0.26},
    ],
  },
  {
    id: "presente",
    start: 372,
    duration: 114,
    caption: "Um presente para você",
    kicker: "Ninguém fica de fora",
    sfx: [
      {file: "gift-pop.wav", at: 30, volume: 0.6},
      {file: "magic-chime.wav", at: 32, volume: 0.4},
    ],
  },
  {
    id: "feliz-natal",
    start: 486,
    duration: 114,
    caption: "de todos nós, para você",
    kicker: "Boas festas",
    sfx: [{file: "joy-bell.wav", at: 2, volume: 0.6}],
  },
];

export const TOTAL_FRAMES = SCENES.reduce((acc, s) => Math.max(acc, s.start + s.duration), 0);
