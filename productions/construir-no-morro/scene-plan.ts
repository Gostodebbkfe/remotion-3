// Plano de cenas: "Como construir no morro" (90 s, 1080x1920, 30 fps, 2700 frames).
// Fase 1 da skill remotion-problem-resolve-video. Origem: roteiro.md (versão 1.0).
//
// O arquivo roda sozinho e valida a si mesmo ao ser importado. Na Fase 2 ele vira src/data/scenes.ts:
// o bloco "TEMPO E UTILITÁRIOS" passa a ser importado de utils/timing.ts e utils/animation.ts, e os
// cortes, hoje planejados, passam a ser derivados da duração real da narração.
//
// Frames de câmera, animações, badges, legendas e áudio são LOCAIS à cena; startFrame é global.
// Intervalos semiabertos [início, fim).

// ------------------------------------------------------------------ TIPOS (contrato da skill)
export type Vec3 = [number, number, number];
export type EaseName = "linear" | "inOut" | "out" | "in" | "soft";
export type VideoConfig = { width: number; height: number; fps: number; durationInFrames: number; theme: string; language: string };
export type BadgeVariant = "positive" | "negative" | "info" | "warning";
export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };
export type CameraPlan = {
  projection: "perspective" | "orthographic";
  movement: "dolly-in" | "dolly-out" | "vertical" | "orbit" | "tracking" | "split" | "hold";
  keys: CameraKey[];
};
export type SceneObject = { id: string; type: string; visible: boolean; state?: { start: string; end: string } };
export type TrackAnimation = {
  type: "interpolate" | "spring";
  target: string;
  startFrame: number;
  endFrame: number;
  from?: number;
  to?: number;
  easing?: EaseName;
  damping?: number;
  unit?: "u3d" | "px" | "deg" | "rad" | "0-1";
};
export type SceneBadge = {
  text: string;
  variant: BadgeVariant;
  appearAt: number;
  disappearAt?: number;
  subtitle?: string;
  slot?: "center" | "left" | "right";
  icon?: "?";
  size?: "normal" | "large";
};
export type CaptionBlock = { text: string; from: number; to: number };
export type AudioCue = { kind: "narration" | "sfx"; src: string; at: number; volume: number; status: "planned" | "ready" };
export type ScenePlan = {
  id: string;
  startFrame: number;
  durationInFrames: number;
  voKey: VoKey;
  narration: string;
  camera: CameraPlan;
  objects: SceneObject[];
  animations: TrackAnimation[];
  badges: SceneBadge[];
  highlights: string[];
  captions: CaptionBlock[];
  audioCues: AudioCue[];
};

// ------------------------------------------------------------------ TEMPO E UTILITÁRIOS
export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const SECONDS = 90;
export const DURATION = SECONDS * FPS;
export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: DURATION, theme: "low-poly-3d-morro", language: "pt-BR" };

export const VO_KEYS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9"] as const;
export type VoKey = (typeof VO_KEYS)[number];

/** Narração final, uma fala por cena. */
export const NARRATION: Readonly<Record<VoKey, string>> = {
  s1: "Quer construir no morro? Parece fácil: corta o barranco, aplaina e levanta a casa. Só que uma chuva forte pode trazer tudo abaixo.",
  s2: "Por quê? Este morro tem terra solta por cima e chão firme por baixo. A chuva encharca a camada solta, e ela escorrega.",
  s3: "Então, antes de cavar, um tubo desce no terreno, traz amostras de cada camada e mostra onde começa o chão firme. É a sondagem.",
  s4: "Um corte só, bem alto, vira um paredão sem apoio. Por isso a casa desce em degraus: dois cortes baixos no lugar de um gigante.",
  s5: "Só que a terra empurra de lado. Quem segura é um muro em L: a própria terra pesa na base e ajuda a firmar. É o muro de arrimo.",
  s6: "Aí chove, e a água presa atrás do muro pode até dobrar o empurrão. Com brita e um tubo furado, ela escapa e a pressão cai. É a drenagem.",
  s7: "Falta apoiar a casa. Na terra solta, ela pode afundar torta. Então as estacas atravessam essa camada e só param no chão firme.",
  s8: "A casa sobe sem encostar no muro: arrimo não é parede. E a chuva do telhado? As canaletas levam até a rua, e a grama protege o barranco da erosão.",
  s9: "Mesma chuva, outro final: a água sai, o muro segura, a casa fica firme. Mas cada morro é um caso, e em alguns não se pode construir. Por isso, antes da obra: prefeitura e engenheiro.",
};

/** Duração planejada de cada cena (s). Soma exatamente SECONDS. */
export const PLANNED_SECONDS: readonly number[] = [10.5, 9.2, 8.8, 9.1, 9.2, 10.1, 9.8, 10.5, 12.8];
/** A 1ª fala entra depois do som de abertura; as demais, este tanto depois do corte da sua cena. */
const FIRST_VO = 0.45;
const LEAD = 0.25;

/**
 * Estimativa provisória da fala, calibrada com as 8 falas medidas no vídeo "poço artesiano"
 * (erro médio 0,25 s por fala; máximo 0,44 s). Some quando a voz real for medida.
 */
const SECONDS_PER_LETTER = 0.0739;
const PAUSE_AFTER_STOP = 0.65;

const f = (seconds: number) => Math.round(seconds * FPS);
/** Segundo local da cena -> frame local. */
const s = (seconds: number) => Math.round(seconds * FPS);

export const SCENE_FRAMES = VO_KEYS.map((_, i) => {
  const from = f(PLANNED_SECONDS.slice(0, i).reduce((a, b) => a + b, 0));
  const to = i < VO_KEYS.length - 1 ? f(PLANNED_SECONDS.slice(0, i + 1).reduce((a, b) => a + b, 0)) : DURATION;
  return { from, durationInFrames: to - from };
});

const letters = (w: string) => w.replace(/[^\p{L}\p{N}]/gu, "").length;
const wordsOf = (k: VoKey) => NARRATION[k].split(" ");
/** Início e fim estimados de cada palavra, em segundos, relativos ao início da fala. */
export const estimatedWords = (k: VoKey) => {
  let t = 0;
  return wordsOf(k).map((text) => {
    const start = t;
    const end = start + letters(text) * SECONDS_PER_LETTER;
    t = end + (/[.!?]$/.test(text) ? PAUSE_AFTER_STOP : 0);
    return { text, start, end };
  });
};
/** Frame local em que a fala da cena começa. */
const voLocal = (k: VoKey) => f(k === "s1" ? FIRST_VO : LEAD);
/** Frame local em que a palavra `index` começa. `expected` protege contra mudança de texto. */
const W = (k: VoKey, index: number, expected: string) => {
  const w = estimatedWords(k)[index];
  if (!w || w.text.replace(/[^\p{L}\p{N}-]/gu, "") !== expected) {
    throw new Error(`Âncora errada em ${k}[${index}]: esperado "${expected}", encontrado "${w?.text}"`);
  }
  return voLocal(k) + f(w.start);
};

/** Pose em órbita: azimute 0° = de frente para o corte (+z), positivo = vindo da direita (lado de baixo do morro). */
const orbit = (target: Vec3, distance: number, azimuthDeg: number, elevationDeg: number): { position: Vec3; target: Vec3 } => {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  const r = (n: number) => Number(n.toFixed(3));
  return {
    position: [r(target[0] + distance * Math.sin(az) * Math.cos(el)), r(target[1] + distance * Math.sin(el)), r(target[2] + distance * Math.cos(az) * Math.cos(el))],
    target,
  };
};

const sc = (i: number) => SCENE_FRAMES[i];
const end = (i: number) => SCENE_FRAMES[i].durationInFrames;
const key = (at: number, pose: { position: Vec3; target: Vec3 }, easing?: EaseName): CameraKey => ({ at, ...pose, easing });
const narration = (k: VoKey): AudioCue => ({ kind: "narration", src: `audio/vo/${k}.wav`, at: voLocal(k), volume: 1, status: "planned" });
const sfx = (name: string, at: number, volume: number): AudioCue => ({ kind: "sfx", src: `audio/sfx/${name}.wav`, at: Math.max(0, at), volume, status: "planned" });

/** Legendas provisórias em blocos de até 17 caracteres; depois do TTS saem palavra a palavra. */
const captionsFor = (k: VoKey): CaptionBlock[] => {
  const words = estimatedWords(k);
  const blocks: { words: typeof words; chars: number }[] = [];
  words.forEach((w, i) => {
    const last = blocks[blocks.length - 1];
    const prev = words[i - 1];
    if (!last || last.chars + w.text.length > 17 || /[.,!?:]$/.test(prev?.text ?? "")) blocks.push({ words: [w], chars: w.text.length + 1 });
    else {
      last.words.push(w);
      last.chars += w.text.length + 1;
    }
  });
  return blocks.map((b) => ({ text: b.words.map((w) => w.text).join(" "), from: voLocal(k) + f(b.words[0].start), to: voLocal(k) + f(b.words[b.words.length - 1].end) }));
};

// ------------------------------------------------------------------ GEOMETRIA DO MORRO (u3d)
// Um só bloco de terreno, cortado no plano frontal z = ZF. x cresce morro abaixo; y para cima.
// Escala de referência: 1 u3d ~ 3,5 m. As medidas são do desenho, não recomendação de obra.
const SLOPE = 0.4714; // cerca de 25 graus
const CREST_X = -3.4;
const FOOT_X = 3.4;
const CREST_Y = 1.9;
const naturalAt = (x: number) => (x <= CREST_X ? CREST_Y + (CREST_X - x) * 0.2 : x >= FOOT_X ? CREST_Y - (FOOT_X - CREST_X) * SLOPE : CREST_Y - (x - CREST_X) * SLOPE);
const LOOSE = 0.9;
const FIRM = 1.6;

const CUT_X = -1.9; // paredão do corte de cima
const MID_X = -0.3; // divisa entre os dois degraus
const OUT_X = 1.3; // borda de baixo do degrau inferior
const UPPER_Y = naturalAt(MID_X);
const LOWER_Y = naturalAt(OUT_X);

const pile = (x: number) => ({ x, top: x < MID_X ? UPPER_Y : LOWER_Y, contact: naturalAt(x) - LOOSE, bottom: naturalAt(x) - LOOSE - 1.0, r: 0.09 });

export const GEO = {
  block: { x0: -4.6, x1: 4.6, z0: -2.4, zf: 2.0, bottom: -5.2 },
  naturalAt,
  /** Contato entre a terra solta e o chão firme: é nele que a camada escorrega. */
  contactAt: (x: number) => naturalAt(x) - LOOSE,
  rockAt: (x: number) => naturalAt(x) - LOOSE - FIRM,
  street: { x0: FOOT_X + 0.1, x1: 4.6, y: naturalAt(FOOT_X) },
  /** Tentativa da abertura: um corte só, com o dobro da altura de cada degrau. */
  naiveCut: { x0: CUT_X, x1: OUT_X, y: LOWER_Y, height: naturalAt(CUT_X) - LOWER_Y },
  naiveHouse: { x0: -1.25, x1: 0.95, z0: -1.1, z1: 1.9, base: LOWER_Y, wall: 0.8, roof: 0.55 },
  slide: { x0: -4.2, x1: CUT_X, travel: 1.5 },
  steps: {
    upper: { x0: CUT_X, x1: MID_X, y: UPPER_Y, height: naturalAt(CUT_X) - UPPER_Y },
    lower: { x0: MID_X, x1: OUT_X, y: LOWER_Y, height: UPPER_Y - LOWER_Y },
  },
  /** Muros em L. A base fica toda no chão firme; `heel` entra sob a terra e recebe o peso dela. */
  walls: [
    { id: "upper", face: -1.83, back: -1.97, top: naturalAt(CUT_X) + 0.08, heel: -2.5, toe: -1.7, baseTop: UPPER_Y - 0.18, baseBottom: UPPER_Y - 0.3 },
    { id: "lower", face: -0.23, back: -0.37, top: UPPER_Y, heel: -0.85, toe: -0.1, baseTop: LOWER_Y - 0.18, baseBottom: LOWER_Y - 0.3 },
  ],
  /** A água presa se acumula sobre o chão firme, represada pelo muro (triângulo entre contato e muro). */
  drain: { gravel: 0.16, pipeR: 0.065, weepHoles: [0.35, 0.62] },
  /** Sondagem no meio do terreno, até a rocha. */
  probe: { x: -0.3, top: naturalAt(-0.3), bottom: naturalAt(-0.3) - LOOSE - FIRM, r: 0.07, mast: 1.0 },
  samples: { x: 0.78, r: 0.14, h: 0.42, ys: [0.1, -0.5, -1.1] },
  piles: [pile(-1.1), pile(0.25), pile(1.12)],
  house: {
    z0: -1.1,
    z1: 1.9,
    lower: { x0: 0.12, x1: 1.25, slab: LOWER_Y + 0.02, floor: LOWER_Y + 0.12, ceiling: UPPER_Y + 0.14 },
    upper: { x0: -1.23, x1: 0.78, slab: UPPER_Y + 0.14, floor: UPPER_Y + 0.24, ceiling: UPPER_Y + 1.02 },
    ridge: UPPER_Y + 1.46,
  },
  /** Segundo bloco, ao lado, só na cena 9: encosta acima de 45 graus, com mata. */
  steepHill: { x0: 11, x1: 19, crestX: 12.6, footX: 16.9, crestY: 3.6, slope: 1.19 },
  channels: { crestX: -2.72, upperFootX: -1.62, lowerFootX: -0.03, width: 0.18, depth: 0.12, chuteZ: -1.75 },
} as const;

// ------------------------------------------------------------------ POSES COMPARTILHADAS
const P = {
  slopeWide: orbit([0.75, -0.15, 0.9], 21, 32, 17),
  attempt: orbit([-0.25, 0.25, 1.2], 17.8, 26, 14),
  slideEnd: orbit([-0.25, 0.2, 1.6], 17.4, 15, 9),
  contact: orbit([-2.0, 0.3, 2.0], 10.2, 9, 5),
  probeTop: orbit([-0.15, 0.2, 1.9], 15.6, 22, 12),
  probeDeep: orbit([0.25, -0.62, 2.0], 16.4, 9, 5),
  probeEnd: orbit([0.2, -0.56, 2.0], 16.8, 6, 5),
  steps: orbit([-0.3, 0.2, 1.7], 17, 20, 12),
  stepsEnd: orbit([-0.35, 0.18, 1.8], 15.8, 21, 11),
  wall: orbit([-1.95, 0.72, 2.0], 8.6, 12, 8),
  wallWater: orbit([-2.08, 0.7, 2.0], 7.9, 9, 6),
  wallDry: orbit([-1.7, 0.55, 2.0], 9.4, 18, 9),
  piles: orbit([0.0, -0.98, 2.0], 16.8, 12, 5),
  pilesEnd: orbit([0.0, -0.9, 2.0], 16.3, 7, 5),
  house: orbit([-0.08, 0.5, 1.3], 18.2, 24, 12),
  channels: orbit([1.2, -0.45, 0.2], 27, 38, 23),
  storm: orbit([-0.25, 0.05, 1.2], 21, 26, 13),
  diorama: orbit([0, -1.3, 0], 47, 32, 18),
  steepHill: orbit([15, -0.75, 0], 44, 24, 13),
};

const o = (id: string, type: string, start?: string, finish?: string): SceneObject => ({ id, type, visible: true, ...(start ? { state: { start, end: finish ?? start } } : {}) });
const HILL = [o("hill", "bloco de terreno em corte: capim, terra solta, chão firme, rocha"), o("street", "rua com boca de lobo no pé do morro"), o("vegetation", "capim e arbustos de pequeno porte")];

// ------------------------------------------------------------------ CENAS
export const scenes: ScenePlan[] = [
  {
    id: "scene-01-tentativa",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: NARRATION.s1,
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, P.slopeWide), key(W("s1", 9, "aplaina"), P.attempt, "soft"), key(W("s1", 17, "chuva"), orbit([-0.2, 0.25, 1.3], 17.4, 22, 12), "linear"), key(end(0), P.slideEnd, "soft")],
    },
    objects: [
      ...HILL,
      o("excavator", "escavadeira", "entrando em cena", "saiu pela direita antes da chuva"),
      o("naiveHouse", "casa simples de um andar", "ausente", "empurrada e torta, sem ninguém em cena"),
      o("slide", "massa de terra solta", "parada", "desceu sobre o platô"),
      o("sky", "nuvens e chuva", "sol", "tempestade"),
    ],
    animations: [
      { type: "spring", target: "excavator.in", startFrame: -6, endFrame: s(1.1), from: 0, to: 1, damping: 13, unit: "0-1" },
      { type: "interpolate", target: "naive.cut", startFrame: W("s1", 4, "Parece") - 6, endFrame: W("s1", 9, "aplaina") - 2, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "excavator.x", startFrame: W("s1", 4, "Parece") - 6, endFrame: W("s1", 9, "aplaina") - 2, from: 2.0, to: -0.95, easing: "linear", unit: "u3d" },
      { type: "interpolate", target: "excavator.in", startFrame: W("s1", 9, "aplaina") - 2, endFrame: W("s1", 11, "levanta") + 3, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "spring", target: "naiveHouse.scale", startFrame: W("s1", 11, "levanta"), endFrame: W("s1", 11, "levanta") + 36, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "interpolate", target: "sky.storm", startFrame: W("s1", 14, "Só"), endFrame: W("s1", 18, "forte"), from: 0, to: 1, unit: "0-1" },
      { type: "interpolate", target: "rain.on", startFrame: W("s1", 17, "chuva"), endFrame: W("s1", 17, "chuva") + 12, from: 0, to: 1, unit: "0-1" },
      { type: "interpolate", target: "slide.progress", startFrame: W("s1", 20, "trazer"), endFrame: W("s1", 22, "abaixo") + 18, from: 0, to: 1, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "naiveHouse.push", startFrame: W("s1", 21, "tudo") + 4, endFrame: W("s1", 22, "abaixo") + 22, from: 0, to: 0.75, easing: "out", unit: "u3d" },
      { type: "interpolate", target: "naiveHouse.tilt", startFrame: W("s1", 21, "tudo") + 6, endFrame: W("s1", 22, "abaixo") + 22, from: 0, to: 13, easing: "out", unit: "deg" },
    ],
    badges: [
      { text: "CASA NO MORRO?", variant: "warning", icon: "?", appearAt: s(0.6), disappearAt: W("s1", 14, "Só") - 4 },
      { text: "DESLIZAMENTO", variant: "negative", subtitle: "Barranco cortado + chuva forte", appearAt: W("s1", 22, "abaixo"), disappearAt: end(0) - 4 },
    ],
    highlights: ["MORRO", "CORTA", "CASA", "CHUVA", "ABAIXO"],
    captions: captionsFor("s1"),
    audioCues: [
      sfx("whoosh-soft", 0, 0.32),
      narration("s1"),
      sfx("badge", s(0.6), 0.28),
      sfx("hydraulic", W("s1", 4, "Parece") - 6, 0.24),
      sfx("crumble", W("s1", 6, "corta"), 0.22),
      sfx("pop", W("s1", 11, "levanta"), 0.28),
      sfx("rain", W("s1", 17, "chuva"), 0.2),
      sfx("slide", W("s1", 20, "trazer"), 0.34),
      sfx("thud", W("s1", 22, "abaixo") + 6, 0.34),
      sfx("buzz", W("s1", 22, "abaixo"), 0.24),
    ],
  },
  {
    id: "scene-02-por-que-desce",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: NARRATION.s2,
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, P.slideEnd), key(W("s2", 5, "terra"), orbit([-1.35, 0.2, 2.0], 13, 12, 6), "soft"), key(W("s2", 15, "chuva"), orbit([-1.7, 0.28, 2.0], 11.6, 10, 6), "linear"), key(end(1), P.contact, "soft")],
    },
    objects: [
      ...HILL,
      o("naiveHouse", "casa simples de um andar", "torta (fim da cena 1)", "de volta ao lugar: replay em câmera lenta"),
      o("slide", "massa de terra solta", "rebobina para cima", "volta a escorregar pela linha do chão firme"),
      o("sky", "nuvens e chuva", "tempestade", "chuva entrando na camada solta"),
    ],
    animations: [
      { type: "interpolate", target: "slide.progress", startFrame: 0, endFrame: s(0.7), from: 1, to: 0, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "naiveHouse.push", startFrame: 0, endFrame: s(0.7), from: 0.75, to: 0, easing: "inOut", unit: "u3d" },
      { type: "interpolate", target: "naiveHouse.tilt", startFrame: 0, endFrame: s(0.7), from: 13, to: 0, easing: "inOut", unit: "deg" },
      { type: "interpolate", target: "rain.on", startFrame: 0, endFrame: s(0.5), from: 1, to: 0.15, unit: "0-1" },
      { type: "interpolate", target: "layers.loose", startFrame: W("s2", 5, "terra") - 3, endFrame: W("s2", 5, "terra") + 9, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "layers.firm", startFrame: W("s2", 10, "chão") - 3, endFrame: W("s2", 10, "chão") + 9, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "rain.on", startFrame: W("s2", 15, "chuva") - 4, endFrame: W("s2", 15, "chuva") + 6, from: 0.15, to: 1, unit: "0-1" },
      { type: "interpolate", target: "soil.wet", startFrame: W("s2", 15, "chuva") + 4, endFrame: W("s2", 19, "solta"), from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "slip.line", startFrame: W("s2", 19, "solta"), endFrame: W("s2", 21, "ela") + 4, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "slide.progress", startFrame: W("s2", 22, "escorrega"), endFrame: end(1), from: 0, to: 0.5, easing: "in", unit: "0-1" },
    ],
    badges: [{ text: "TERRA ENCHARCADA", variant: "negative", subtitle: "Perde a aderência e escorrega", appearAt: W("s2", 16, "encharca"), disappearAt: end(1) - 4 }],
    highlights: ["SOLTA", "FIRME", "CHUVA", "ENCHARCA", "ESCORREGA"],
    captions: captionsFor("s2"),
    audioCues: [
      sfx("rewind", 0, 0.3),
      narration("s2"),
      sfx("tick", W("s2", 5, "terra"), 0.18),
      sfx("tick", W("s2", 10, "chão"), 0.18),
      sfx("rain", W("s2", 15, "chuva") - 4, 0.2),
      sfx("bubbles", W("s2", 16, "encharca"), 0.18),
      sfx("badge", W("s2", 16, "encharca"), 0.26),
      sfx("slide", W("s2", 22, "escorrega"), 0.26),
    ],
  },
  {
    id: "scene-03-sondagem",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: NARRATION.s3,
    camera: {
      projection: "perspective",
      movement: "vertical",
      keys: [key(0, P.contact), key(s(0.8), P.probeTop), key(W("s3", 6, "desce"), orbit([-0.1, 0.1, 1.9], 15.4, 20, 11), "linear"), key(W("s3", 10, "amostras"), P.probeDeep, "soft"), key(end(2), P.probeEnd, "linear")],
    },
    objects: [
      ...HILL,
      o("probe", "tripé, martelo e tubo de sondagem", "fora de cena", "tubo parado na rocha"),
      o("samples", "três amostras do terreno", "dentro do tubo", "alinhadas e com nome"),
      o("firmLine", "linha do chão firme", "invisível", "verde, acesa"),
    ],
    animations: [
      { type: "interpolate", target: "naive.cut", startFrame: 0, endFrame: s(0.7), from: 1, to: 0, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "naiveHouse.scale", startFrame: 0, endFrame: s(0.45), from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "slide.progress", startFrame: 0, endFrame: s(0.5), from: 0.5, to: 0, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "soil.wet", startFrame: 0, endFrame: s(0.7), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "slip.line", startFrame: 0, endFrame: s(0.4), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "layers.loose", startFrame: 0, endFrame: s(0.4), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "layers.firm", startFrame: 0, endFrame: s(0.4), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "rain.on", startFrame: 0, endFrame: s(0.5), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "sky.storm", startFrame: 0, endFrame: s(0.8), from: 1, to: 0, unit: "0-1" },
      { type: "spring", target: "probe.drop", startFrame: W("s3", 3, "cavar") - 10, endFrame: W("s3", 5, "tubo") + 22, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "interpolate", target: "probe.depth", startFrame: W("s3", 6, "desce"), endFrame: W("s3", 9, "traz"), from: 0, to: -0.9, easing: "linear", unit: "u3d" },
      { type: "interpolate", target: "probe.depth", startFrame: W("s3", 9, "traz"), endFrame: W("s3", 13, "camada"), from: -0.9, to: -2.5, easing: "linear", unit: "u3d" },
      { type: "interpolate", target: "samples.show", startFrame: W("s3", 10, "amostras"), endFrame: W("s3", 14, "e") + 6, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "firm.line", startFrame: W("s3", 15, "mostra"), endFrame: W("s3", 19, "chão") + 6, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "O QUE TEM EMBAIXO?", variant: "warning", icon: "?", appearAt: W("s3", 2, "de"), disappearAt: W("s3", 15, "mostra") - 4 },
      { text: "SONDAGEM", variant: "positive", subtitle: "Mostra as camadas do terreno", appearAt: W("s3", 23, "sondagem"), disappearAt: end(2) - 4 },
    ],
    highlights: ["TUBO", "AMOSTRAS", "CHÃO", "FIRME", "SONDAGEM"],
    captions: captionsFor("s3"),
    audioCues: [
      sfx("rewind", 0, 0.22),
      narration("s3"),
      sfx("badge", W("s3", 2, "de"), 0.24),
      sfx("thud", W("s3", 5, "tubo"), 0.28),
      sfx("hammer", W("s3", 6, "desce"), 0.26),
      sfx("pop", W("s3", 10, "amostras"), 0.24),
      sfx("pop", W("s3", 12, "cada"), 0.22),
      sfx("pop-high", W("s3", 14, "e"), 0.2),
      sfx("glow", W("s3", 15, "mostra"), 0.24),
      sfx("badge", W("s3", 23, "sondagem"), 0.3),
    ],
  },
  {
    id: "scene-04-degraus",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: NARRATION.s4,
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, P.probeEnd), key(W("s4", 4, "alto"), P.steps), key(W("s4", 16, "degraus"), orbit([-0.25, 0.2, 1.7], 16.4, 26, 13), "linear"), key(end(3), P.stepsEnd, "linear")],
    },
    objects: [
      ...HILL,
      o("bigCutGhost", "contorno vermelho do corte gigante", "invisível", "volta no fim, para comparar"),
      o("houseGhost", "casa translúcida em dois níveis", "invisível", "apagada, depois de mostrar a descida"),
      o("stepMarks", "setas com a altura de cada degrau", "invisíveis", "acesas ao lado do corte gigante"),
      o("excavator", "escavadeira", "fora de cena", "corta o degrau de cima, depois o de baixo"),
      o("steps", "dois degraus no terreno", "morro inteiro", "abertos, cada um com metade da altura do corte gigante"),
      o("firmLine", "linha do chão firme", "verde, acesa", "discreta"),
    ],
    animations: [
      { type: "interpolate", target: "probe.drop", startFrame: 0, endFrame: s(0.6), from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "samples.show", startFrame: 0, endFrame: s(0.4), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "firm.line", startFrame: 0, endFrame: s(0.8), from: 1, to: 0.35, unit: "0-1" },
      { type: "interpolate", target: "ghost.bigCut", startFrame: W("s4", 1, "corte"), endFrame: W("s4", 4, "alto") + 6, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "ghost.bigCut", startFrame: W("s4", 10, "Por"), endFrame: W("s4", 12, "a") + 6, from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "ghost.house", startFrame: W("s4", 13, "casa") - 4, endFrame: W("s4", 14, "desce") + 6, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "ghost.house", startFrame: W("s4", 17, "dois") - 6, endFrame: W("s4", 17, "dois") + 6, from: 1, to: 0, unit: "0-1" },
      { type: "spring", target: "excavator.in", startFrame: W("s4", 16, "degraus") + 2, endFrame: W("s4", 16, "degraus") + 34, from: 0, to: 1, damping: 13, unit: "0-1" },
      { type: "interpolate", target: "excavator.x", startFrame: W("s4", 17, "dois") + 4, endFrame: W("s4", 19, "baixos") + 4, from: 0.65, to: -0.95, easing: "linear", unit: "u3d" },
      { type: "interpolate", target: "steps.upper", startFrame: W("s4", 17, "dois") + 4, endFrame: W("s4", 19, "baixos") + 4, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "steps.markUpper", startFrame: W("s4", 19, "baixos") + 4, endFrame: W("s4", 19, "baixos") + 14, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "excavator.x", startFrame: W("s4", 19, "baixos") + 4, endFrame: W("s4", 20, "no") + 7, from: -0.95, to: 2.25, easing: "inOut", unit: "u3d" },
      { type: "interpolate", target: "excavator.x", startFrame: W("s4", 20, "no") + 7, endFrame: W("s4", 23, "um") + 6, from: 2.25, to: 0.65, easing: "linear", unit: "u3d" },
      { type: "interpolate", target: "steps.lower", startFrame: W("s4", 20, "no") + 7, endFrame: W("s4", 23, "um") + 6, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "excavator.in", startFrame: W("s4", 23, "um") + 6, endFrame: W("s4", 24, "gigante") + 16, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "steps.markLower", startFrame: W("s4", 23, "um") + 6, endFrame: W("s4", 23, "um") + 16, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "ghost.bigCut", startFrame: W("s4", 24, "gigante"), endFrame: W("s4", 24, "gigante") + 10, from: 0, to: 0.6, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "CORTE ALTO", variant: "negative", subtitle: "Paredão sem apoio", appearAt: W("s4", 3, "bem"), disappearAt: W("s4", 13, "casa") - 2 },
      { text: "CASA EM DEGRAUS", variant: "positive", subtitle: "Cada corte com metade da altura", appearAt: W("s4", 16, "degraus"), disappearAt: end(3) - 4 },
    ],
    highlights: ["ALTO", "PAREDÃO", "DEGRAUS", "BAIXOS", "GIGANTE"],
    captions: captionsFor("s4"),
    audioCues: [
      sfx("whoosh-soft", 0, 0.24),
      narration("s4"),
      sfx("buzz", W("s4", 3, "bem"), 0.24),
      sfx("glow", W("s4", 13, "casa") - 4, 0.24),
      sfx("badge", W("s4", 16, "degraus"), 0.3),
      sfx("whoosh", W("s4", 16, "degraus") + 2, 0.24),
      sfx("hydraulic", W("s4", 17, "dois") + 4, 0.24),
      sfx("crumble", W("s4", 18, "cortes"), 0.22),
      sfx("crumble", W("s4", 20, "no") + 7, 0.22),
      sfx("ding", W("s4", 24, "gigante"), 0.2),
    ],
  },
  {
    id: "scene-05-muro-de-arrimo",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: NARRATION.s5,
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, P.stepsEnd), key(W("s5", 4, "empurra") + 6, orbit([-1.75, 0.62, 2.0], 9.8, 14, 8), "soft"), key(W("s5", 17, "pesa"), P.wall, "linear"), key(end(4), P.wallWater, "soft")],
    },
    objects: [
      ...HILL,
      o("steps", "dois degraus no terreno", "terra exposta, soltando torrões", "protegidos pelos muros"),
      o("pushArrows", "setas vermelhas: a terra empurrando", "ausentes", "menores, vencidas pelo muro"),
      o("walls", "dois muros de concreto em L", "ausentes", "prontos, com a base no chão firme"),
      o("weightArrows", "setas verdes: o peso da terra na base", "ausentes", "acesas"),
    ],
    animations: [
      { type: "interpolate", target: "firm.line", startFrame: 0, endFrame: s(0.6), from: 0.35, to: 0, unit: "0-1" },
      { type: "interpolate", target: "steps.markUpper", startFrame: 0, endFrame: s(0.4), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "steps.markLower", startFrame: 0, endFrame: s(0.4), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "ghost.bigCut", startFrame: 0, endFrame: s(0.4), from: 0.6, to: 0, unit: "0-1" },
      { type: "spring", target: "push.arrows", startFrame: W("s5", 4, "empurra") - 4, endFrame: W("s5", 4, "empurra") + 30, from: 0, to: 0.7, damping: 10, unit: "0-1" },
      { type: "interpolate", target: "walls.base", startFrame: W("s5", 9, "é"), endFrame: W("s5", 11, "muro"), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "walls.stem", startFrame: W("s5", 11, "muro"), endFrame: W("s5", 13, "L") + 8, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "weight.arrows", startFrame: W("s5", 17, "pesa"), endFrame: W("s5", 17, "pesa") + 32, from: 0, to: 1, damping: 9, unit: "0-1" },
      { type: "interpolate", target: "push.arrows", startFrame: W("s5", 21, "ajuda"), endFrame: W("s5", 23, "firmar") + 8, from: 0.7, to: 0.35, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "TERRA EMPURRANDO", variant: "negative", appearAt: W("s5", 4, "empurra"), disappearAt: W("s5", 11, "muro") - 2 },
      { text: "MURO DE ARRIMO", variant: "positive", subtitle: "O peso da terra ajuda a firmar", appearAt: W("s5", 26, "muro"), disappearAt: end(4) - 4 },
    ],
    highlights: ["EMPURRA", "MURO", "L", "PESA", "ARRIMO"],
    captions: captionsFor("s5"),
    audioCues: [
      sfx("whoosh-soft", 0, 0.22),
      narration("s5"),
      sfx("pressure", W("s5", 4, "empurra") - 4, 0.28),
      sfx("buzz", W("s5", 4, "empurra"), 0.2),
      sfx("crumble", W("s5", 6, "lado"), 0.2),
      sfx("clunk", W("s5", 9, "é"), 0.28),
      sfx("hydraulic", W("s5", 11, "muro"), 0.22),
      sfx("thud", W("s5", 17, "pesa"), 0.26),
      sfx("badge", W("s5", 26, "muro"), 0.3),
    ],
  },
  {
    id: "scene-06-drenagem",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: NARRATION.s6,
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, P.wallWater), key(W("s6", 11, "dobrar"), orbit([-2.12, 0.68, 2.0], 7.6, 5, 5), "linear"), key(W("s6", 18, "tubo"), orbit([-2.0, 0.62, 2.0], 7.4, 12, 7), "soft"), key(end(5), P.wallDry, "soft")],
    },
    objects: [
      ...HILL,
      o("walls", "dois muros de concreto em L", "prontos", "protegidos, sem água presa"),
      o("trappedWater", "água acumulada atrás do muro", "ausente", "escoada"),
      o("pushArrows", "setas vermelhas: terra e água empurrando", "pequenas", "dobram e voltam a cair"),
      o("drain", "coluna de brita, tubo furado e saídas no muro", "ausente", "funcionando"),
      o("sky", "nuvens e chuva", "sol", "chuva"),
    ],
    animations: [
      { type: "interpolate", target: "weight.arrows", startFrame: 0, endFrame: s(0.5), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "sky.storm", startFrame: 0, endFrame: s(0.9), from: 0, to: 0.7, unit: "0-1" },
      { type: "interpolate", target: "rain.on", startFrame: W("s6", 1, "chove") - 4, endFrame: W("s6", 1, "chove") + 8, from: 0, to: 0.8, unit: "0-1" },
      { type: "interpolate", target: "wallWater.level", startFrame: W("s6", 3, "a"), endFrame: W("s6", 11, "dobrar"), from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "spring", target: "push.arrows", startFrame: W("s6", 11, "dobrar"), endFrame: W("s6", 11, "dobrar") + 32, from: 0.35, to: 1, damping: 9, unit: "0-1" },
      { type: "interpolate", target: "walls.strain", startFrame: W("s6", 11, "dobrar"), endFrame: W("s6", 13, "empurrão"), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "drain.gravel", startFrame: W("s6", 15, "brita") - 4, endFrame: W("s6", 17, "um") + 4, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "drain.pipe", startFrame: W("s6", 18, "tubo") - 2, endFrame: W("s6", 19, "furado") + 6, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "drain.flow", startFrame: W("s6", 20, "ela"), endFrame: W("s6", 21, "escapa") + 6, from: 0, to: 1, unit: "0-1" },
      { type: "interpolate", target: "wallWater.level", startFrame: W("s6", 21, "escapa"), endFrame: W("s6", 25, "cai") + 10, from: 1, to: 0, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "push.arrows", startFrame: W("s6", 23, "a"), endFrame: W("s6", 25, "cai") + 10, from: 1, to: 0.3, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "walls.strain", startFrame: W("s6", 23, "a"), endFrame: W("s6", 25, "cai") + 10, from: 1, to: 0, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "ÁGUA PRESA", variant: "negative", subtitle: "Pode dobrar o empurrão", appearAt: W("s6", 5, "presa"), disappearAt: W("s6", 14, "Com") - 2 },
      { text: "DRENAGEM", variant: "positive", subtitle: "Brita, tubo e saídas no muro", appearAt: W("s6", 28, "drenagem"), disappearAt: end(5) - 4 },
    ],
    highlights: ["CHOVE", "ÁGUA", "DOBRAR", "BRITA", "TUBO", "ESCAPA", "DRENAGEM"],
    captions: captionsFor("s6"),
    audioCues: [
      sfx("whoosh-soft", 0, 0.2),
      sfx("rain", W("s6", 1, "chove") - 4, 0.2),
      narration("s6"),
      sfx("water-rise", W("s6", 3, "a"), 0.24),
      sfx("buzz", W("s6", 5, "presa"), 0.22),
      sfx("pressure", W("s6", 11, "dobrar") - 4, 0.3),
      sfx("crumble", W("s6", 15, "brita"), 0.24),
      sfx("clunk", W("s6", 18, "tubo"), 0.26),
      sfx("flow", W("s6", 21, "escapa"), 0.26),
      sfx("badge", W("s6", 28, "drenagem"), 0.3),
    ],
  },
  {
    id: "scene-07-estacas",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: NARRATION.s7,
    camera: {
      projection: "perspective",
      movement: "vertical",
      keys: [key(0, P.wallDry), key(s(1.1), orbit([0.0, 0.25, 1.8], 17.6, 21, 10)), key(W("s7", 10, "torta"), orbit([0.05, 0.2, 1.8], 17, 18, 9), "linear"), key(W("s7", 14, "atravessam") + 10, P.piles, "soft"), key(end(6), P.pilesEnd, "linear")],
    },
    objects: [
      ...HILL,
      o("walls", "dois muros de concreto em L", "prontos", "prontos"),
      o("drain", "coluna de brita, tubo furado e saídas no muro", "funcionando", "funcionando"),
      o("houseGhost", "casa translúcida", "ausente", "afunda torta e some"),
      o("piles", "três linhas de estacas de concreto", "ausentes", "apoiadas no chão firme"),
      o("firmLine", "linha do chão firme", "invisível", "verde, acesa"),
      o("sky", "nuvens e chuva", "chuva", "sol"),
    ],
    animations: [
      { type: "interpolate", target: "rain.on", startFrame: 0, endFrame: s(0.6), from: 0.8, to: 0, unit: "0-1" },
      { type: "interpolate", target: "sky.storm", startFrame: 0, endFrame: s(1.0), from: 0.7, to: 0, unit: "0-1" },
      { type: "interpolate", target: "drain.flow", startFrame: 0, endFrame: s(1.0), from: 1, to: 0.2, unit: "0-1" },
      { type: "interpolate", target: "push.arrows", startFrame: 0, endFrame: s(0.6), from: 0.3, to: 0, unit: "0-1" },
      { type: "interpolate", target: "ghost.house", startFrame: W("s7", 1, "apoiar"), endFrame: W("s7", 3, "casa") + 6, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "layers.loose", startFrame: W("s7", 5, "terra"), endFrame: W("s7", 5, "terra") + 10, from: 0, to: 1, unit: "0-1" },
      { type: "interpolate", target: "ghost.sink", startFrame: W("s7", 9, "afundar"), endFrame: W("s7", 10, "torta") + 12, from: 0, to: 1, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "ghost.house", startFrame: W("s7", 11, "Então"), endFrame: W("s7", 12, "as") + 6, from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "layers.loose", startFrame: W("s7", 16, "camada"), endFrame: W("s7", 16, "camada") + 12, from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "piles.depth", startFrame: W("s7", 13, "estacas"), endFrame: W("s7", 19, "param") + 6, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "firm.line", startFrame: W("s7", 18, "só"), endFrame: W("s7", 21, "chão"), from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "APOIO NA TERRA SOLTA", variant: "negative", appearAt: W("s7", 5, "terra"), disappearAt: W("s7", 13, "estacas") - 2 },
      { text: "ESTACAS", variant: "positive", subtitle: "Apoiam a casa no chão firme", appearAt: W("s7", 13, "estacas"), disappearAt: end(6) - 4 },
    ],
    highlights: ["SOLTA", "TORTA", "ESTACAS", "CHÃO", "FIRME"],
    captions: captionsFor("s7"),
    audioCues: [
      sfx("whoosh", 0, 0.24),
      narration("s7"),
      sfx("buzz", W("s7", 5, "terra"), 0.22),
      sfx("rumble-soft", W("s7", 9, "afundar"), 0.24),
      sfx("badge", W("s7", 13, "estacas"), 0.3),
      sfx("drill", W("s7", 13, "estacas"), 0.24),
      sfx("thud", W("s7", 19, "param"), 0.3),
      sfx("ding", W("s7", 21, "chão"), 0.22),
    ],
  },
  {
    id: "scene-08-casa-e-aguas",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: NARRATION.s8,
    camera: {
      projection: "perspective",
      movement: "tracking",
      keys: [key(0, P.pilesEnd), key(W("s8", 2, "sobe"), P.house), key(W("s8", 10, "parede"), orbit([-0.22, 0.52, 1.4], 17.4, 21, 11), "linear"), key(W("s8", 17, "canaletas") + 8, P.channels, "soft"), key(W("s8", 24, "grama"), orbit([1.05, -0.4, 0.2], 26, 42, 23), "linear"), key(end(7), P.storm, "soft")],
    },
    objects: [
      ...HILL,
      o("walls", "dois muros de concreto em L", "prontos", "prontos"),
      o("drain", "coluna de brita, tubo furado e saídas no muro", "funcionando", "funcionando"),
      o("piles", "estacas e vigas de ligação", "só estacas", "ligadas por vigas"),
      o("house", "casa em dois níveis, sobre as estacas", "ausente", "pronta, solta dos muros"),
      o("gapMark", "marca verde do vão entre muro e casa", "ausente", "apagada"),
      o("channels", "canaletas e escada d'água até a rua", "ausentes", "levando a chuva"),
      o("sky", "nuvens e chuva", "sol", "chuva"),
    ],
    animations: [
      { type: "interpolate", target: "firm.line", startFrame: 0, endFrame: s(0.5), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "piles.beams", startFrame: 0, endFrame: s(0.7), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "house.lower", startFrame: W("s8", 1, "casa"), endFrame: W("s8", 1, "casa") + 32, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "spring", target: "house.upper", startFrame: W("s8", 2, "sobe"), endFrame: W("s8", 2, "sobe") + 32, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "spring", target: "house.roof", startFrame: W("s8", 3, "sem"), endFrame: W("s8", 3, "sem") + 32, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "gap.mark", startFrame: W("s8", 4, "encostar"), endFrame: W("s8", 4, "encostar") + 10, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "gap.mark", startFrame: W("s8", 11, "E"), endFrame: W("s8", 11, "E") + 10, from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "sky.storm", startFrame: W("s8", 11, "E"), endFrame: W("s8", 15, "telhado"), from: 0, to: 0.6, unit: "0-1" },
      { type: "interpolate", target: "rain.on", startFrame: W("s8", 13, "chuva") - 4, endFrame: W("s8", 13, "chuva") + 8, from: 0, to: 0.7, unit: "0-1" },
      { type: "interpolate", target: "roof.flow", startFrame: W("s8", 15, "telhado") - 4, endFrame: W("s8", 15, "telhado") + 12, from: 0, to: 1, unit: "0-1" },
      { type: "interpolate", target: "channels.install", startFrame: W("s8", 16, "As"), endFrame: W("s8", 18, "levam"), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "channels.flow", startFrame: W("s8", 18, "levam"), endFrame: W("s8", 21, "rua") + 6, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "spring", target: "grass.grow", startFrame: W("s8", 24, "grama"), endFrame: W("s8", 24, "grama") + 40, from: 0, to: 1, damping: 12, unit: "0-1" },
    ],
    badges: [
      { text: "CASA SOLTA DO MURO", variant: "positive", subtitle: "Arrimo não é parede", appearAt: W("s8", 4, "encostar"), disappearAt: W("s8", 13, "chuva") - 2 },
      { text: "CANALETAS", variant: "positive", subtitle: "Levam a chuva até a rua", appearAt: W("s8", 17, "canaletas"), disappearAt: end(7) - 4 },
      { text: "GRAMA", variant: "positive", subtitle: "Protege da erosão", appearAt: W("s8", 24, "grama"), disappearAt: end(7) - 4 },
    ],
    highlights: ["CASA", "ENCOSTAR", "PAREDE", "CHUVA", "CANALETAS", "RUA", "GRAMA"],
    captions: captionsFor("s8"),
    audioCues: [
      sfx("whoosh", 0, 0.24),
      narration("s8"),
      sfx("pop", W("s8", 1, "casa"), 0.28),
      sfx("pop", W("s8", 2, "sobe"), 0.26),
      sfx("pop-high", W("s8", 3, "sem"), 0.24),
      sfx("badge", W("s8", 4, "encostar"), 0.28),
      sfx("rain", W("s8", 13, "chuva") - 4, 0.18),
      sfx("clunk", W("s8", 16, "As"), 0.24),
      sfx("badge", W("s8", 17, "canaletas"), 0.26),
      sfx("flow", W("s8", 18, "levam"), 0.24),
      sfx("shimmer", W("s8", 24, "grama"), 0.24),
    ],
  },
  {
    id: "scene-09-teste-final",
    startFrame: sc(8).from,
    durationInFrames: sc(8).durationInFrames,
    voKey: "s9",
    narration: NARRATION.s9,
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [key(0, P.storm), key(W("s9", 9, "segura"), orbit([-0.25, 0.0, 1.2], 19.6, 21, 11), "linear"), key(W("s9", 17, "é") + 4, P.diorama, "soft"), key(W("s9", 20, "e"), orbit([0.3, -1.3, 0], 46.5, 31, 18), "linear"), key(W("s9", 22, "alguns") + 6, P.steepHill, "soft"), key(W("s9", 27, "Por"), orbit([15, -0.75, 0], 42.5, 28, 13), "linear"), key(W("s9", 29, "antes") + 8, orbit([0, -1.3, 0], 47, 34, 18), "soft"), key(end(8), orbit([0, -1.3, 0], 48, 40, 19), "linear")],
    },
    objects: [
      ...HILL,
      o("walls", "dois muros de concreto em L", "segurando", "segurando"),
      o("drain", "coluna de brita, tubo furado e saídas no muro", "escoando", "escoando"),
      o("piles", "estacas e vigas", "apoiando", "apoiando"),
      o("house", "casa em dois níveis", "firme na chuva", "firme, luzes acesas"),
      o("channels", "canaletas e escada d'água até a rua", "cheias", "escoando até a rua"),
      o("sky", "nuvens e chuva", "a mesma tempestade da cena 1", "sol voltando"),
      o("steepHill", "segundo morro, íngreme e com mata", "ausente", "marcado com um X"),
      o("finalLabels", "nomes das partes", "ausentes", "todos acesos"),
    ],
    animations: [
      { type: "interpolate", target: "sky.storm", startFrame: 0, endFrame: s(0.8), from: 0.6, to: 1, unit: "0-1" },
      { type: "interpolate", target: "rain.on", startFrame: 0, endFrame: s(0.5), from: 0.7, to: 1, unit: "0-1" },
      { type: "interpolate", target: "drain.flow", startFrame: W("s9", 4, "a"), endFrame: W("s9", 6, "sai") + 6, from: 0.2, to: 1, unit: "0-1" },
      { type: "interpolate", target: "walls.hold", startFrame: W("s9", 8, "muro"), endFrame: W("s9", 9, "segura") + 8, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "house.lights", startFrame: W("s9", 11, "casa"), endFrame: W("s9", 13, "firme"), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "walls.hold", startFrame: W("s9", 14, "Mas"), endFrame: W("s9", 16, "morro"), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "rain.on", startFrame: W("s9", 14, "Mas"), endFrame: W("s9", 18, "um"), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "sky.storm", startFrame: W("s9", 14, "Mas"), endFrame: W("s9", 20, "e"), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "steepHill.show", startFrame: W("s9", 14, "Mas"), endFrame: W("s9", 16, "morro"), from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "steepHill.angle", startFrame: W("s9", 22, "alguns"), endFrame: W("s9", 23, "não") + 6, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "steepHill.cross", startFrame: W("s9", 23, "não"), endFrame: W("s9", 23, "não") + 34, from: 0, to: 1, damping: 10, unit: "0-1" },
      { type: "interpolate", target: "final.labels", startFrame: W("s9", 28, "isso"), endFrame: W("s9", 32, "prefeitura"), from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "fade", startFrame: end(8) - 16, endFrame: end(8), from: 0, to: 1, easing: "in", unit: "0-1" },
    ],
    badges: [
      { text: "MESMA CHUVA", variant: "info", subtitle: "Agora a água tem saída", appearAt: W("s9", 1, "chuva"), disappearAt: W("s9", 14, "Mas") - 2 },
      { text: "CADA MORRO É UM CASO", variant: "warning", appearAt: W("s9", 15, "cada"), disappearAt: W("s9", 21, "em") },
      { text: "AQUI NÃO PODE", variant: "negative", subtitle: "Acima de 45°, é área protegida", appearAt: W("s9", 23, "não"), disappearAt: W("s9", 28, "isso") - 2 },
      { text: "CASA NO MORRO", variant: "positive", subtitle: "Só com prefeitura e engenheiro", size: "large", appearAt: W("s9", 29, "antes"), disappearAt: end(8) },
    ],
    highlights: ["CHUVA", "ÁGUA", "MURO", "CASA", "CASO", "NÃO", "PREFEITURA", "ENGENHEIRO"],
    captions: captionsFor("s9"),
    audioCues: [
      sfx("whoosh-soft", 0, 0.22),
      sfx("rain", 0, 0.22),
      narration("s9"),
      sfx("badge", W("s9", 1, "chuva"), 0.26),
      sfx("flow", W("s9", 5, "água"), 0.24),
      sfx("clunk", W("s9", 9, "segura"), 0.24),
      sfx("glow", W("s9", 11, "casa"), 0.26),
      sfx("whoosh-big", W("s9", 14, "Mas"), 0.26),
      sfx("badge", W("s9", 15, "cada"), 0.26),
      sfx("whoosh", W("s9", 20, "e"), 0.24),
      sfx("buzz", W("s9", 23, "não"), 0.24),
      sfx("whoosh", W("s9", 27, "Por"), 0.22),
      sfx("badge", W("s9", 29, "antes"), 0.3),
      sfx("final", W("s9", 34, "engenheiro") + 14, 0.32),
    ],
  },
];

// ------------------------------------------------------------------ VERIFICAÇÃO (executada ao importar)
scenes.forEach((cur, i) => {
  const prev = scenes[i - 1];
  if (prev && prev.startFrame + prev.durationInFrames !== cur.startFrame) throw new Error(`Buraco ou sobreposição entre ${prev.id} e ${cur.id}`);
  if (cur.camera.keys[0].at !== 0 || cur.camera.keys[cur.camera.keys.length - 1].at !== cur.durationInFrames) throw new Error(`Câmera de ${cur.id} não cobre a cena inteira`);
  const lastKey = prev?.camera.keys[prev.camera.keys.length - 1];
  if (lastKey && JSON.stringify([lastKey.position, lastKey.target]) !== JSON.stringify([cur.camera.keys[0].position, cur.camera.keys[0].target])) throw new Error(`Salto de câmera entre ${prev.id} e ${cur.id}`);
});
const total = scenes.reduce((acc, cur) => acc + cur.durationInFrames, 0);
if (total !== DURATION || scenes[0].startFrame !== 0) throw new Error(`As cenas somam ${total} frames (esperado ${DURATION})`);
