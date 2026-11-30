import {SceneData, SfxCue} from "./scenes";

/** falas medidas (public/audio/vo-clean/sN.wav) e em que frame cada uma começa */
export const VO: {key: string; file: string; seconds: number; start: number}[] = [
  {key: "s1", file: "s1.wav", seconds: 3.002, start: 6},
  {key: "s2", file: "s2.wav", seconds: 6.752, start: 96},
  {key: "s3", file: "s3.wav", seconds: 4.937, start: 320},
  {key: "s4", file: "s4.wav", seconds: 3.946, start: 492},
  {key: "s5", file: "s5.wav", seconds: 4.187, start: 634},
];

export const vo = (key: string) => VO.find((v) => v.key === key)!;
/** frame (global) em que a fala termina */
export const voEnd = (key: string) => Math.round(vo(key).start + vo(key).seconds * 30);

const sfx = (file: string, at: number, volume: number): SfxCue => ({file, at, volume});

export const STORY: SceneData[] = [
  {
    id: "abertura",
    start: 0,
    duration: 84,
    kicker: "A lenda",
    caption: "Ninguém sabe exatamente como o Papai Noel decide.",
    sfx: [sfx("snow-whoosh.wav", 4, 0.35), sfx("magic-chime.wav", 18, 0.32)],
  },
  {
    id: "livro",
    start: 84,
    duration: 222,
    kicker: "O grande livro",
    caption: "De um lado os bons, do outro os que não se comportaram.",
    sfx: [
      sfx("magic-chime.wav", 10, 0.4),
      sfx("sparkle.wav", 60, 0.3),
      sfx("sparkle.wav", 108, 0.26),
      sfx("sparkle.wav", 156, 0.26),
    ],
  },
  {
    id: "brinquedos",
    start: 306,
    duration: 172,
    kicker: "Para os bons",
    caption: "O trenó vai cheio de brinquedos: ursos, bolas e carrinhos.",
    sfx: [
      sfx("sleigh-zoom.wav", 8, 0.35),
      sfx("gift-pop.wav", 30, 0.45),
      sfx("gift-pop.wav", 48, 0.4),
      sfx("gift-pop.wav", 66, 0.4),
      sfx("magic-chime.wav", 70, 0.3),
    ],
  },
  {
    id: "carvao",
    start: 478,
    duration: 142,
    kicker: "Para os outros",
    caption: "Carvão. É o que dizem as histórias antigas.",
    sfx: [
      sfx("snow-whoosh.wav", 6, 0.3),
      sfx("gift-pop.wav", 26, 0.5),
      sfx("gift-pop.wav", 40, 0.45),
      sfx("gift-pop.wav", 54, 0.45),
      sfx("sparkle.wav", 96, 0.3),
    ],
  },
  {
    id: "final",
    start: 620,
    duration: 180,
    kicker: "Boas festas",
    caption: "Sempre dá tempo de mudar antes do dia 25.",
    sfx: [sfx("joy-bell.wav", 6, 0.55), sfx("magic-chime.wav", 24, 0.35)],
  },
];

export const TOTAL_FRAMES = STORY.reduce((acc, s) => Math.max(acc, s.start + s.duration), 0);
