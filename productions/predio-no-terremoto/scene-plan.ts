// Plano de cenas: "Por que o prédio não cai no terremoto?" (115 s, 1080x1920, 30 fps, 3450 frames).
// Fase 1 da skill remotion-problem-resolve-video. Origem: roteiro.md (versão 1.0).
//
// O arquivo roda sozinho e valida a si mesmo ao ser importado. Na Fase 2 ele vira src/data/scenes.ts:
// o bloco "TEMPO E UTILITÁRIOS" passa a ser importado de utils/timing.ts e utils/animation.ts, e os
// cortes, hoje planejados, passam a ser derivados da duração real da narração (voz voice-00).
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
export const SECONDS = 115;
export const DURATION = SECONDS * FPS;
export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: DURATION, theme: "low-poly-3d-terremoto", language: "pt-BR" };

export const VO_KEYS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"] as const;
export type VoKey = (typeof VO_KEYS)[number];

/** Narração final, uma fala por cena (a s10 é a chamada final pedida pelo usuário). */
export const NARRATION: Readonly<Record<VoKey, string>> = {
  s1: "Um terremoto não derruba o prédio pelo peso: ele empurra de lado. O chão corre, o topo fica parado, e a estrutura inteira sente o tranco.",
  s2: "Quanto mais alto, mais o prédio chicoteia. E se o solo for mole, como leito de lago, o tranco cresce. Foi o caso da Cidade do México, em 1985.",
  s3: "O prédio de tijolo não aguenta: ele é frágil, racha de forma bruta e desaba. Falta nele a capacidade de se dobrar sem quebrar.",
  s4: "Aí entra a ductilidade. O aço dentro do concreto estica, cede e volta. O prédio balança, racha um pouco, mas não cai.",
  s5: "Para não virar tabuleiro, ele ganha parede de cisalhamento e contraventamento em X. As diagonais prendem o quadro; o núcleo segura o centro.",
  s6: "Sobra energia? Os amortecedores pegam: pistões de óleo viram o balanço em calor, igual ao amortecedor do carro.",
  s7: "O pulo do gato é isolar a base. Mancais de borracha, aço e chumbo ficam entre a fundação e o prédio: o chão corre, o prédio desliza.",
  s8: "Em volta, o fosso sísmico dá folga para não bater no vizinho. No terremoto de Northridge, o hospital sobre isoladores continuou atendendo.",
  s9: "No Brasil, a NBR 15421 divide o país em cinco zonas: quase tudo é zona 0. O risco é baixo, mas projeto sério não se ignora. Terremoto não se prevê: se projeta.",
  s10: "É assim que o prédio resiste ao terremoto. Gostou? Comenta 10 pro próximo vídeo!",
};

/** Duração planejada de cada cena (s). Soma exatamente SECONDS. */
export const PLANNED_SECONDS: readonly number[] = [11.9, 12.6, 11.0, 11.0, 12.4, 10.2, 11.2, 12.3, 13.9, 8.5];
/** A 1ª fala entra depois do som de abertura; as demais, este tanto depois do corte da sua cena. */
const FIRST_VO = 0.45;
const LEAD = 0.25;

/**
 * Estimativa provisória da fala, calibrada com as 10 falas medidas da voz voice-00
 * no vídeo "construir no morro" (103,75 s de fala). Some quando a voz real for medida.
 */
const SECONDS_PER_LETTER = 0.0947;
const PAUSE_AFTER_STOP = 0.833;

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

/** Pose em órbita: azimute 0° = de frente para o corte (+z), positivo = vindo da direita. */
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

// ------------------------------------------------------------------ GEOMETRIA DA CIDADE (u3d)
// Bloco de solo cortado no plano frontal z = ZF. Solo mole (antigo leito de lago) sobre solo firme e rocha.
// Dois prédios: o antigo de tijolo (frágil, falha) e o moderno (pórtico + solução), montado passo a passo.
// Escala de referência: 1 u3d ~ 3,5 m. As medidas são do desenho, não recomendação de obra.
const SOFT = 1.8; // camada mole (leito do lago)
const FIRM = 1.6; // camada firme
const surfaceAt = (_x?: number) => 0; // terreno plano (x recebido por compatibilidade)

export const GEO = {
  block: { x0: -5.5, x1: 5.5, z0: -3.0, zf: 1.6, bottom: -5.0 },
  surfaceAt,
  /** Fronteiras das camadas (y negativo para baixo). */
  softAt: (x: number) => surfaceAt(x) - SOFT,
  rockAt: (x: number) => surfaceAt(x) - SOFT - FIRM,
  /** Prédio antigo de tijolo, 5 pavimentos, fundação rasa. */
  oldBuilding: { x0: -3.5, x1: -1.7, z0: -0.9, z1: 0.9, floors: 5, floorH: 0.62, wall: 0.16 },
  /** Lote vazio onde o prédio moderno é montado (cena 4 em diante). */
  newBuilding: {
    x0: 0.9,
    x1: 3.1,
    z0: -1.0,
    z1: 1.0,
    floors: 6,
    floorH: 0.66,
    /** Laje de fundação e isoladores entre ela e o primeiro pavimento. */
    footing: { y: -0.45, top: -0.28 },
    isolatorH: 0.22,
    /** Núcleo do elevador (parede central) e bay laterais para diagonais. */
    coreBay: { x0: 1.72, x1: 2.28 },
    /** Folga perimetral (fosso sísmico) ao redor da laje. */
    fosso: 0.24,
  },
  /** Mancais isoladores (LRB): borracha+chapa de aço, núcleo de chumbo. */
  isolators: { r: 0.11, leadR: 0.04, layers: 5 },
  /** Amortecedores viscosos nas diagonais dos pavimentos superiores. */
  dampers: { floors: [3, 4, 5], len: 0.9 },
} as const;

// ------------------------------------------------------------------ POSES COMPARTILHADAS
// A chave final de uma cena é a chave inicial da próxima (verificação na importação).
const SH = {
  a: orbit([-2.3, 1.6, 0.9], 13.5, 16, 9),
  b: orbit([-2.5, 1.4, 1.1], 12, 18, 9),
  c: orbit([-2.6, 0.9, 1.6], 14, 26, 9),
  d: orbit([2.0, 2.0, 1.1], 11.8, 15, 8),
  e: orbit([2.3, 2.3, 1.3], 10.8, 20, 7),
  f: orbit([2.9, 2.6, 1.0], 8.0, 26, 5),
  g: orbit([2.0, 0.1, 1.4], 7.6, 14, 4),
  h: orbit([-0.3, 1.4, 1.2], 20.5, 23, 11),
  i: orbit([0, 1.1, 0.5], 23.5, 33, 15),
};

const P = {
  cityWide: orbit([-0.5, 1.2, 0.4], 24, 26, 13),
  inertia: orbit([-1.6, 1.5, 0.8], 16, 20, 10),
  soil: orbit([-2.4, -0.6, 1.5], 12, 10, 3),
  whip: orbit([-2.4, 1.8, 1.0], 12.5, 14, 12),
  oldCrack: orbit([-3.6, 1.5, 1.6], 12.5, 34, 10),
  rubble: orbit([-3.2, 0.8, 1.8], 13.5, 30, 8),
  lot: orbit([1.9, 1.6, 1.1], 13, 16, 9),
  frame: orbit([2.0, 1.9, 1.0], 11.5, 14, 8),
  bracesFront: orbit([1.4, 2.3, 1.5], 12, 8, 9),
  coreSide: orbit([2.4, 2.4, 1.2], 10.5, 22, 7),
  damper: orbit([2.9, 2.6, 1.0], 8.5, 26, 5),
  damperClose: orbit([3.0, 2.7, 0.9], 7.6, 28, 4),
  isoDrop: orbit([2.1, 0.15, 1.3], 8.5, 16, 5),
  isoClose: orbit([2.0, 0.0, 1.4], 7.2, 12, 3),
  fosso: orbit([2.0, 0.6, 1.6], 11, 18, 7),
  compare: orbit([-0.2, 1.5, 1.2], 21, 24, 12),
  brazil: orbit([0, 1.3, 0.6], 22, 28, 14),
  finalTest: orbit([0, 1.2, 0.5], 23, 31, 15),
};

// ------------------------------------------------------------------ OBJETOS PERSISTENTES
const o = (id: string, type: string, start?: string, finish?: string): SceneObject => ({ id, type, visible: true, ...(start ? { state: { start, end: finish ?? start } } : {}) });
/** Solo e ondas: sempre presentes. */
const GROUND: SceneObject[] = [
  o("ground", "bloco de solo cortado: asfalto, camada mole, camada firme e rocha", "firme", "firme"),
  o("waves", "frentes de onda sísmica subindo pelo solo", "ausentes", "ativas durante o tremor"),
];
const RUIN: SceneObject = o("oldBuilding", "prédio antigo de tijolo, 5 pavimentos, fundação rasa", "em pé", "desabado, ruína com fissuras");
const NEW: SceneObject[] = [
  o("newBuilding", "prédio moderno: pórtico de concreto com aço, 6 pavimentos", "lote vazio", "montado, sobre isoladores"),
  o("braces", "contraventamento em X nos vãoos frontais", "ausentes", "prendendo o quadro"),
  o("core", "núcleo do elevador e parede de cisalhamento", "ausentes", "segurando o centro"),
  o("dampers", "amortecedores viscosos nas diagonais", "ausentes", "dissipando energia"),
  o("isolators", "mancais isoladores de borracha, aço e chumbo", "ausentes", "absolvendo o tranco"),
  o("fosso", "folga perimetral ao redor da laje (fosso sísmico)", "ausente", "marcado"),
];
const LABELS: SceneObject = o("labels", "nomes das partes", "ausentes", "todos acesos");

// ------------------------------------------------------------------ CENAS
export const scenes: ScenePlan[] = [
  {
    id: "scene-01-tranco-lateral",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: NARRATION.s1,
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, P.cityWide), key(W("s1", 9, "empurra"), P.inertia, "soft"), key(end(0), SH.a, "linear")],
    },
    objects: [...GROUND, RUIN],
    animations: [
      { type: "interpolate", target: "quake.amp", startFrame: W("s1", 9, "empurra") - 8, endFrame: W("s1", 9, "empurra") + 10, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "inertia.arrows", startFrame: W("s1", 17, "fica"), endFrame: W("s1", 17, "fica") + 28, from: 0, to: 1, damping: 11, unit: "0-1" },
    ],
    badges: [
      { text: "EMPURRO DE LADO", variant: "warning", subtitle: "O sismo não empurra pra baixo", appearAt: W("s1", 9, "empurra"), disappearAt: end(0) },
    ],
    highlights: ["LADO", "TRANCANCO"],
    captions: captionsFor("s1"),
    audioCues: [
      sfx("whoosh-soft", 0, 0.3),
      narration("s1"),
      sfx("rumble-soft", W("s1", 9, "empurra") - 6, 0.32),
      sfx("badge", W("s1", 9, "empurra"), 0.28),
      sfx("tick", W("s1", 13, "chão"), 0.18),
      sfx("pressure", W("s1", 17, "fica"), 0.24),
      sfx("thud", W("s1", 25, "tranco"), 0.32),
    ],
  },
  {
    id: "scene-02-por-que-cresce",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: NARRATION.s2,
    camera: {
      projection: "perspective",
      movement: "vertical",
      keys: [key(0, SH.a), key(W("s2", 12, "mole"), P.soil, "soft"), key(W("s2", 18, "tranco"), P.whip, "soft"), key(end(1), SH.b, "linear")],
    },
    objects: [...GROUND, RUIN],
    animations: [
      { type: "interpolate", target: "softSoil.glow", startFrame: W("s2", 12, "mole") - 4, endFrame: W("s2", 12, "mole") + 16, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "softSoil.glow", startFrame: W("s2", 19, "cresce") + 14, endFrame: end(1) - 8, from: 1, to: 0.35, unit: "0-1" },
      { type: "interpolate", target: "waves.show", startFrame: W("s2", 12, "mole") - 8, endFrame: W("s2", 12, "mole") + 12, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "inertia.arrows", startFrame: W("s2", 6, "chicoteia") - 6, endFrame: W("s2", 6, "chicoteia") + 18, from: 1, to: 1.35, unit: "0-1" },
    ],
    badges: [
      { text: "SOLO MOLE CRESCE", variant: "negative", subtitle: "O leito do lago amplifica o tranco", appearAt: W("s2", 12, "mole"), disappearAt: W("s2", 19, "cresce") + 4 },
      { text: "RESSONÂNCIA", variant: "info", subtitle: "Solo e prédio no mesmo ritmo", appearAt: W("s2", 19, "cresce"), disappearAt: end(1) },
    ],
    highlights: ["CHICOTEIA", "MOLE", "MÉXICO"],
    captions: captionsFor("s2"),
    audioCues: [
      sfx("rewind", 0, 0.26),
      narration("s2"),
      sfx("badge", W("s2", 12, "mole"), 0.28),
      sfx("rumble-soft", W("s2", 12, "mole"), 0.3),
      sfx("bubbles", W("s2", 16, "lago"), 0.18),
      sfx("badge", W("s2", 19, "cresce"), 0.26),
      sfx("buzz", W("s2", 19, "cresce"), 0.22),
      sfx("rumble-soft", W("s2", 28, "1985"), 0.34),
    ],
  },
  {
    id: "scene-03-tijolo-frágil",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: NARRATION.s3,
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, SH.b), key(W("s3", 9, "racha"), P.oldCrack, "soft"), key(W("s3", 14, "desaba") + 8, P.rubble, "soft"), key(end(2), SH.c, "linear")],
    },
    objects: [...GROUND, RUIN],
    animations: [
      { type: "interpolate", target: "inertia.arrows", startFrame: 0, endFrame: s(0.7), from: 1.35, to: 0, unit: "0-1" },
      { type: "interpolate", target: "old.crack", startFrame: W("s3", 9, "racha") - 4, endFrame: W("s3", 9, "racha") + 20, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "old.collapse", startFrame: W("s3", 14, "desaba") - 2, endFrame: W("s3", 14, "desaba") + 34, from: 0, to: 1, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "quake.amp", startFrame: end(2) - 14, endFrame: end(2), from: 1, to: 0, unit: "0-1" },
    ],
    badges: [
      { text: "TIJOLO É FRÁGIL", variant: "negative", subtitle: "Racha de forma bruta e desaba", appearAt: W("s3", 8, "frágil"), disappearAt: end(2) },
    ],
    highlights: ["FRÁGIL", "DESABA"],
    captions: captionsFor("s3"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s3"),
      sfx("badge", W("s3", 8, "frágil"), 0.28),
      sfx("crumble", W("s3", 9, "racha"), 0.34),
      sfx("crumble", W("s3", 14, "desaba") + 6, 0.36),
      sfx("thud", W("s3", 14, "desaba") + 16, 0.36),
      sfx("buzz", W("s3", 23, "quebrar"), 0.24),
    ],
  },
  {
    id: "scene-04-ductilidade",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: NARRATION.s4,
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, SH.c), key(W("s4", 3, "ductilidade"), P.lot, "soft"), key(W("s4", 14, "prédio"), P.frame, "soft"), key(end(3), SH.d, "linear")],
    },
    objects: [...GROUND, RUIN, ...NEW],
    animations: [
      { type: "spring", target: "new.columns", startFrame: W("s4", 5, "aço"), endFrame: W("s4", 5, "aço") + 30, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "spring", target: "new.beams", startFrame: W("s4", 8, "concreto"), endFrame: W("s4", 8, "concreto") + 26, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "spring", target: "new.slabs", startFrame: W("s4", 12, "volta"), endFrame: W("s4", 12, "volta") + 24, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "quake.amp", startFrame: W("s4", 15, "balança") - 4, endFrame: W("s4", 15, "balança") + 12, from: 0, to: 0.4, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "ductile.glow", startFrame: W("s4", 15, "balança") - 4, endFrame: W("s4", 15, "balança") + 14, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "ductile.glow", startFrame: W("s4", 21, "cai") + 8, endFrame: end(3) - 6, from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "quake.amp", startFrame: W("s4", 21, "cai") + 8, endFrame: end(3) - 6, from: 0.4, to: 0, unit: "0-1" },
    ],
    badges: [
      { text: "DUCTILIDADE", variant: "info", subtitle: "Deforma, mas não quebra", appearAt: W("s4", 3, "ductilidade"), disappearAt: end(3) },
    ],
    highlights: ["DUCTILIDADE", "AÇO", "NÃO CAI"],
    captions: captionsFor("s4"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s4"),
      sfx("badge", W("s4", 3, "ductilidade"), 0.3),
      sfx("clunk", W("s4", 5, "aço"), 0.26),
      sfx("clunk", W("s4", 8, "concreto"), 0.24),
      sfx("pop", W("s4", 12, "volta"), 0.24),
      sfx("rumble-soft", W("s4", 15, "balança"), 0.24),
      sfx("glow", W("s4", 15, "balança"), 0.26),
      sfx("tick", W("s4", 21, "cai"), 0.2),
    ],
  },
  {
    id: "scene-05-parede-e-x",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: NARRATION.s5,
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, SH.d), key(W("s5", 10, "contraventamento"), P.bracesFront, "soft"), key(W("s5", 19, "núcleo"), P.coreSide, "soft"), key(end(4), SH.e, "linear")],
    },
    objects: [...GROUND, RUIN, ...NEW, o("labels", "nomes das partes", "ausentes", "rótulo de parede e X")],
    animations: [
      { type: "spring", target: "wall.show", startFrame: W("s5", 6, "parede"), endFrame: W("s5", 6, "parede") + 26, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "spring", target: "braces.show", startFrame: W("s5", 10, "contraventamento"), endFrame: W("s5", 10, "contraventamento") + 28, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "spring", target: "core.show", startFrame: W("s5", 19, "núcleo"), endFrame: W("s5", 19, "núcleo") + 26, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "quake.amp", startFrame: W("s5", 13, "As") - 6, endFrame: W("s5", 13, "As") + 14, from: 0, to: 0.35, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "quake.amp", startFrame: W("s5", 22, "centro") + 8, endFrame: end(4) - 8, from: 0.35, to: 0, unit: "0-1" },
    ],
    badges: [
      { text: "PAREDE DE CISALHAMENTO", variant: "info", subtitle: "Segura o empurrão lateral", appearAt: W("s5", 6, "parede"), disappearAt: W("s5", 10, "contraventamento") - 1 },
      { text: "CONTRAVENTAMENTO", variant: "info", subtitle: "As diagonais prendem o quadro", appearAt: W("s5", 10, "contraventamento"), disappearAt: end(4) },
    ],
    highlights: ["X", "NÚCLEO", "DIAGONAIS"],
    captions: captionsFor("s5"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s5"),
      sfx("clunk", W("s5", 6, "parede"), 0.28),
      sfx("badge", W("s5", 6, "parede"), 0.26),
      sfx("clunk", W("s5", 10, "contraventamento"), 0.3),
      sfx("badge", W("s5", 10, "contraventamento"), 0.28),
      sfx("pop-high", W("s5", 12, "X"), 0.24),
      sfx("glow", W("s5", 19, "núcleo"), 0.26),
      sfx("rumble-soft", W("s5", 13, "As"), 0.2),
    ],
  },
  {
    id: "scene-06-amortecedores",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: NARRATION.s6,
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, SH.e), key(W("s6", 3, "amortecedores"), P.damper, "soft"), key(W("s6", 12, "calor"), P.damperClose, "soft"), key(end(5), SH.f, "linear")],
    },
    objects: [...GROUND, RUIN, ...NEW],
    animations: [
      { type: "spring", target: "dampers.show", startFrame: W("s6", 3, "amortecedores"), endFrame: W("s6", 3, "amortecedores") + 26, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "interpolate", target: "quake.amp", startFrame: W("s6", 3, "amortecedores") - 4, endFrame: W("s6", 3, "amortecedores") + 14, from: 0, to: 0.5, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "damper.heat", startFrame: W("s6", 12, "calor") - 6, endFrame: W("s6", 12, "calor") + 16, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "quake.amp", startFrame: W("s6", 17, "carro") + 6, endFrame: end(5) - 6, from: 0.5, to: 0, unit: "0-1" },
      { type: "interpolate", target: "damper.heat", startFrame: W("s6", 17, "carro") + 6, endFrame: end(5) - 6, from: 1, to: 0.3, unit: "0-1" },
    ],
    badges: [
      { text: "AMORTECEDOR", variant: "info", subtitle: "Balanço vira calor", appearAt: W("s6", 3, "amortecedores"), disappearAt: end(5) },
    ],
    highlights: ["AMORTECEDORES", "CALOR"],
    captions: captionsFor("s6"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s6"),
      sfx("badge", W("s6", 3, "amortecedores"), 0.28),
      sfx("hydraulic", W("s6", 3, "amortecedores") + 6, 0.3),
      sfx("tick", W("s6", 5, "pistões"), 0.18),
      sfx("glow", W("s6", 12, "calor"), 0.26),
      sfx("pressure", W("s6", 3, "amortecedores"), 0.22),
    ],
  },
  {
    id: "scene-07-isolar-a-base",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: NARRATION.s7,
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, SH.f), key(W("s7", 5, "isolar"), P.isoDrop, "soft"), key(W("s7", 22, "chão"), P.isoClose, "soft"), key(end(6), SH.g, "linear")],
    },
    objects: [...GROUND, RUIN, ...NEW],
    animations: [
      { type: "spring", target: "isolators.show", startFrame: W("s7", 5, "isolar"), endFrame: W("s7", 5, "isolar") + 32, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "quake.amp", startFrame: W("s7", 22, "chão") - 6, endFrame: W("s7", 22, "chão") + 14, from: 0, to: 0.7, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "quake.amp", startFrame: end(6) - 12, endFrame: end(6), from: 0.7, to: 0, unit: "0-1" },
    ],
    badges: [
      { text: "ISOLAMENTO DE BASE", variant: "info", subtitle: "O chão corre, o prédio desliza", appearAt: W("s7", 5, "isolar"), disappearAt: end(6) },
    ],
    highlights: ["ISOLAR", "DESLIZA"],
    captions: captionsFor("s7"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s7"),
      sfx("badge", W("s7", 5, "isolar"), 0.3),
      sfx("whoosh", W("s7", 5, "isolar") + 8, 0.26),
      sfx("clunk", W("s7", 8, "Mancais"), 0.26),
      sfx("tick", W("s7", 13, "chumbo"), 0.18),
      sfx("rumble-soft", W("s7", 22, "chão"), 0.32),
      sfx("whoosh-soft", W("s7", 26, "desliza"), 0.26),
    ],
  },
  {
    id: "scene-08-fosso-e-northridge",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: NARRATION.s8,
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [key(0, SH.g), key(W("s8", 3, "fosso"), P.fosso, "soft"), key(W("s8", 13, "terremoto"), P.compare, "soft"), key(end(7), SH.h, "linear")],
    },
    objects: [...GROUND, RUIN, ...NEW, LABELS],
    animations: [
      { type: "spring", target: "fosso.mark", startFrame: W("s8", 3, "fosso"), endFrame: W("s8", 3, "fosso") + 26, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "quake.amp", startFrame: W("s8", 13, "terremoto") - 6, endFrame: W("s8", 13, "terremoto") + 16, from: 0, to: 0.6, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "quake.amp", startFrame: end(7) - 14, endFrame: end(7), from: 0.6, to: 0, unit: "0-1" },
    ],
    badges: [
      { text: "FOSSO SÍSMICO", variant: "positive", subtitle: "Folga para não bater no vizinho", appearAt: W("s8", 3, "fosso"), disappearAt: W("s8", 11, "vizinho") },
      { text: "CONTINUOU ATENDENDO", variant: "positive", subtitle: "Hospital sobre isoladores, em Northridge", appearAt: W("s8", 20, "continuou"), disappearAt: end(7) },
    ],
    highlights: ["FOSSO", "NORTHRIDGE"],
    captions: captionsFor("s8"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s8"),
      sfx("badge", W("s8", 3, "fosso"), 0.28),
      sfx("glow", W("s8", 4, "sísmico"), 0.24),
      sfx("rumble-soft", W("s8", 13, "terremoto"), 0.3),
      sfx("badge", W("s8", 20, "continuou"), 0.3),
      sfx("ding", W("s8", 21, "atendendo"), 0.26),
    ],
  },
  {
    id: "scene-09-brasil-e-projeto",
    startFrame: sc(8).from,
    durationInFrames: sc(8).durationInFrames,
    voKey: "s9",
    narration: NARRATION.s9,
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, SH.h), key(W("s9", 3, "NBR"), P.brazil, "soft"), key(W("s9", 26, "Terremoto"), P.finalTest, "soft"), key(end(8), SH.i, "linear")],
    },
    objects: [...GROUND, RUIN, ...NEW, LABELS],
    animations: [
      { type: "interpolate", target: "quake.amp", startFrame: W("s9", 26, "Terremoto") - 8, endFrame: W("s9", 26, "Terremoto") + 16, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "final.labels", startFrame: W("s9", 31, "projeta"), endFrame: W("s9", 31, "projeta") + 30, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "quake.amp", startFrame: end(8) - 16, endFrame: end(8), from: 1, to: 0, unit: "0-1" },
    ],
    badges: [
      { text: "NBR 15421", variant: "info", subtitle: "Cinco zonas; quase tudo é zona 0", appearAt: W("s9", 3, "NBR"), disappearAt: W("s9", 25, "ignora") },
      { text: "PRÉDIO SEGURO", variant: "positive", subtitle: "Do projeto, não da sorte", size: "large", appearAt: W("s9", 26, "Terremoto"), disappearAt: end(8) },
    ],
    highlights: ["NBR", "ZONA", "PROJETA"],
    captions: captionsFor("s9"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s9"),
      sfx("badge", W("s9", 3, "NBR"), 0.28),
      sfx("tick", W("s9", 14, "zona"), 0.18),
      sfx("rumble-soft", W("s9", 26, "Terremoto") - 6, 0.36),
      sfx("badge", W("s9", 26, "Terremoto"), 0.3),
      sfx("whoosh-big", W("s9", 31, "projeta"), 0.26),
      sfx("glow", W("s9", 31, "projeta"), 0.26),
    ],
  },
  {
    id: "scene-10-encerramento",
    startFrame: sc(9).from,
    durationInFrames: sc(9).durationInFrames,
    voKey: "s10",
    narration: NARRATION.s10,
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, SH.i), key(end(9), orbit([0.3, 1.3, 0.8], 21, 37, 14), "soft")],
    },
    objects: [...GROUND, RUIN, ...NEW, LABELS],
    animations: [
      { type: "interpolate", target: "fade", startFrame: end(9) - 22, endFrame: end(9), from: 0, to: 1, easing: "in", unit: "0-1" },
    ],
    badges: [],
    highlights: ["COMENTA"],
    captions: captionsFor("s10"),
    audioCues: [
      sfx("whoosh-soft", 0, 0.22),
      narration("s10"),
      sfx("badge", W("s10", 8, "Gostou"), 0.26),
      sfx("final", W("s10", 13, "vídeo") + 14, 0.32),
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
  for (const b of cur.badges) {
    if (b.appearAt < 0 || b.appearAt > cur.durationInFrames) throw new Error(`Badge "${b.text}" fora da cena ${cur.id}`);
    if (b.disappearAt !== undefined && b.disappearAt <= b.appearAt) throw new Error(`Badge "${b.text}" some antes de aparecer em ${cur.id}`);
  }
  for (const a of cur.animations) {
    if (a.endFrame < a.startFrame) throw new Error(`Animação ${a.target} invertida em ${cur.id}`);
  }
});
const total = scenes.reduce((acc, cur) => acc + cur.durationInFrames, 0);
if (total !== DURATION || scenes[0].startFrame !== 0) throw new Error(`As cenas somam ${total} frames (esperado ${DURATION})`);
const lastScene = scenes[scenes.length - 1];
if (lastScene.startFrame + lastScene.durationInFrames !== DURATION) throw new Error("A última cena não termina no fim do vídeo");
