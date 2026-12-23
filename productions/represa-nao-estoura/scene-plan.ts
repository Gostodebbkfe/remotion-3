// Plano de cenas: "Por que a represa não estoura?" (115 s, 1080x1920, 30 fps, 3450 frames).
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
export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: DURATION, theme: "low-poly-3d-represa", language: "pt-BR" };

export const VO_KEYS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"] as const;
export type VoKey = (typeof VO_KEYS)[number];

/** Narração final, uma fala por cena (a s10 é a chamada final pedida pelo usuário). */
export const NARRATION: Readonly<Record<VoKey, string>> = {
  s1: "Um lago inteiro empurra contra a represa, e a pressão só cresce com a profundidade. Por que essa parede não estoura?",
  s2: "A água tenta escorregar a represa rio abaixo. Não vai: o peso do concreto e o atrito na rocha seguram, com margem de segurança.",
  s3: "E tentar tombar? O empuxo puxa o pé de jusante para frente. A seção triangular alarga a base e põe o centro de gravidade no lugar certo.",
  s4: "O pior vem de baixo: a água infiltra na fundação e tenta levantar a barragem. A cortina de grout fecha a rocha, e a galeria de drenagem alivia a pressão.",
  s5: "Se a água achar um caminho por dentro, leva terra junto e abre um túnel: é o piping. Drenos e filtros deixam sair a água, não o solo.",
  s6: "Na cheia, o nível sobe. O vertedouro libera o excedente pela cima, e a borda livre dá folga. Transbordar seria o fim.",
  s7: "E como sabemos que está tudo bem? Piezômetros medem a pressão lá dentro, inclinômetros medem o movimento. Leituras o tempo todo.",
  s8: "Itaipu tem 196 metros de concreto, um prédio de 65 andares. Tucuruí despeja 110 mil metros cúbicos por segundo e vigia tudo com mais de 1.800 instrumentos.",
  s9: "No Brasil, toda represa segue a Lei 12.334 e é projetada para a cheia de mil anos. Represa segura não é sorte: é projeto e margem.",
  s10: "É assim que a represa segura o lago. Gostou? Comenta 10 pro próximo vídeo!",
};

/** Duração planejada de cada cena (s). Soma exatamente SECONDS. */
export const PLANNED_SECONDS: readonly number[] = [10.6, 11.2, 12.5, 12.9, 11.3, 11.2, 12.3, 13.3, 11.2, 8.5];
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

// ------------------------------------------------------------------ GEOMETRIA DO VALE (u3d)
// Vale cortado no plano frontal z = ZF: reservatório à esquerda, barragem de gravidade no centro
// (face de montante vertical, talude de jusante), rio a jusante à direita. Aluvião fino sobre rocha.
// Escala de referência: 1 u3d ~ 35 m na barragem real. As medidas são do desenho, não de obra.
const surfaceAt = (_x?: number) => 0; // leito do rio (x recebido por compatibilidade)

export const GEO = {
  block: { x0: -5.5, x1: 5.5, z0: -3.0, zf: 1.6, bottom: -5.0 },
  surfaceAt,
  /** Camadas do vale (y negativo para baixo). */
  layers: { alluvTop: 0, alluvBottom: -0.6, rockBottom: -5.0 },
  /** Barragem de gravidade em seção: montante vertical, coroamento, talude de jusante. */
  dam: {
    xUp: -1.2, // face de montante (vertical)
    xCrest: -0.5, // fim do coroamento
    xToe: 1.7, // pé de jusante
    base: -0.9, // fundação chaveada na rocha
    crest: 2.7, // coroamento
    sill: 2.15, // soleira do vertedouro
  },
  /** Reservatório: nível normal, cheia de projeto e vertedouro. */
  reservoir: { x0: -5.5, level: 2.0, cheia: 2.4 },
  tailwater: { level: 0.16 },
  /** Galeria de drenagem na base da barragem e cortina de grout a montante. */
  gallery: { x: -0.55, y: 0.35, r: 0.22 },
  curtain: { x: -0.95, top: -0.9, depth: 2.6, spread: 1.15, lines: 6 },
  /** Piezômetros e inclinômetro da instrumentação. */
  instruments: { pz: [-0.2, 1.1], inc: [0.4, 1.7] },
} as const;

// ------------------------------------------------------------------ POSES COMPARTILHADAS
// A chave final de uma cena é a chave inicial da próxima (verificação na importação).
const SH = {
  a: orbit([-1.2, 0.6, 1.4], 11, 14, 6),
  b: orbit([0.0, 0.8, 1.5], 11.5, 12, 7),
  c: orbit([0.0, 0.2, 1.5], 10.5, 15, 5),
  d: orbit([-0.3, -0.5, 1.5], 9.5, 16, 4),
  e: orbit([0.2, -0.2, 1.5], 10, 18, 6),
  f: orbit([-0.2, 1.6, 1.5], 10, 14, 9),
  g: orbit([0.1, 0.9, 1.4], 11, 20, 8),
  h: orbit([0, 1.1, 0.8], 20, 26, 12),
  i: orbit([0, 1.2, 0.6], 22.5, 30, 14),
};

const P = {
  wide: orbit([0, 1.0, 0.5], 23, 26, 13),
  pressure: orbit([-1.8, 1.1, 1.3], 10.5, 12, 6),
  base: orbit([0.2, -0.1, 1.5], 9.5, 16, 4),
  base2: orbit([0.4, -0.2, 1.5], 8.5, 20, 4),
  triangle: orbit([0.1, 1.1, 1.5], 12, 8, 8),
  sectionClose: orbit([0.3, 1.3, 1.5], 10, 8, 10),
  under: orbit([-0.1, -0.9, 1.5], 9.5, 14, 3),
  curtain: orbit([-0.5, -0.7, 1.4], 8, 18, 5),
  curtain2: orbit([-0.2, -0.5, 1.4], 7.5, 20, 5),
  seep: orbit([0.4, -0.7, 1.5], 8.5, 20, 4),
  seep2: orbit([0.5, -0.5, 1.5], 7.5, 22, 5),
  spill: orbit([-0.4, 2.1, 1.4], 9, 12, 10),
  spill2: orbit([-0.6, 2.3, 1.4], 8, 10, 12),
  instr: orbit([0.1, 0.5, 1.4], 8.5, 22, 6),
  instr2: orbit([0.3, 0.8, 1.4], 7.5, 24, 7),
  case: orbit([0, 1.2, 0.7], 24, 28, 14),
  case2: orbit([0.4, 1.4, 0.9], 20, 32, 12),
  test: orbit([0, 1.3, 0.5], 23, 31, 15),
  test2: orbit([0, 1.4, 0.6], 22, 33, 15),
  close10: orbit([0.3, 1.4, 0.8], 21, 37, 14),
};

// ------------------------------------------------------------------ OBJETOS PERSISTENTES
const o = (id: string, type: string, start?: string, finish?: string): SceneObject => ({ id, type, visible: true, ...(start ? { state: { start, end: finish ?? start } } : {}) });
/** Vale, reservatório e barragem: sempre presentes. */
const VALLEY: SceneObject[] = [
  o("valley", "vale em corte: aluvião fino sobre rocha de fundação", "firme", "firme"),
  o("reservoir", "reservatório a montante, nível normal", "cheio", "com nível controlado"),
  o("dam", "barragem de gravidade em seção: face vertical e talude de jusante", "em pé", "em pé"),
];
const FOUND: SceneObject[] = [
  o("curtain", "cortina de grout na fundação a montante", "ausente", "injetada na rocha"),
  o("gallery", "galeria de drenagem com drenos na fundação", "ausente", "drenando"),
];
const SEEP: SceneObject[] = [
  o("piping", "caminho de percolação na fundação com partículas", "ausente", "interceptado"),
  o("filter", "zona filtro e drenos que capturam as partículas", "ausente", "ativa"),
];
const SPILL: SceneObject[] = [
  o("spillway", "vertedouro: fluxo pela soleira e pelo talude", "ausente", "descarregando a cheia"),
  o("freeboard", "marca da borda livre (coroamento - nível máximo)", "ausente", "marcada"),
];
const INSTR: SceneObject[] = [
  o("instruments", "piezômetros na fundação e inclinômetro na barragem", "ausentes", "medindo o tempo todo"),
];
const LABELS: SceneObject = o("labels", "nomes das partes", "ausentes", "todos acesos");

// ------------------------------------------------------------------ CENAS
export const scenes: ScenePlan[] = [
  {
    id: "scene-01-empuxo",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: NARRATION.s1,
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, P.wide), key(W("s1", 3, "empurra"), P.pressure, "soft"), key(end(0), SH.a, "linear")],
    },
    objects: [...VALLEY],
    animations: [
      { type: "spring", target: "pressure.tri", startFrame: W("s1", 9, "pressão") - 4, endFrame: W("s1", 9, "pressão") + 26, from: 0, to: 1, damping: 11, unit: "0-1" },
    ],
    badges: [
      { text: "ÁGUA EMPURRA", variant: "warning", subtitle: "Quanto mais fundo, mais força", appearAt: W("s1", 9, "pressão"), disappearAt: end(0) },
    ],
    highlights: ["EMPURRA", "PROFUNDIDADE"],
    captions: captionsFor("s1"),
    audioCues: [
      sfx("whoosh-soft", 0, 0.3),
      narration("s1"),
      sfx("water-rise", W("s1", 1, "lago"), 0.26),
      sfx("pressure", W("s1", 9, "pressão"), 0.24),
      sfx("badge", W("s1", 9, "pressão"), 0.28),
      sfx("tick", W("s1", 11, "cresce"), 0.18),
      sfx("thud", W("s1", 20, "estoura"), 0.32),
    ],
  },
  {
    id: "scene-02-deslizar",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: NARRATION.s2,
    camera: {
      projection: "perspective",
      movement: "tracking",
      keys: [key(0, SH.a), key(W("s2", 3, "escorregar"), P.base, "soft"), key(W("s2", 16, "atrito"), P.base2, "soft"), key(end(1), SH.b, "linear")],
    },
    objects: [...VALLEY],
    animations: [
      { type: "interpolate", target: "pressure.tri", startFrame: 0, endFrame: s(0.7), from: 1, to: 0, unit: "0-1" },
      { type: "spring", target: "slide.force", startFrame: W("s2", 3, "escorregar") - 2, endFrame: W("s2", 3, "escorregar") + 28, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "spring", target: "friction", startFrame: W("s2", 16, "atrito"), endFrame: W("s2", 16, "atrito") + 26, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "slide.force", startFrame: W("s2", 19, "seguram") , endFrame: W("s2", 19, "seguram") + 14, from: 1, to: 0.25, unit: "0-1" },
    ],
    badges: [
      { text: "DESLIZAMENTO", variant: "negative", subtitle: "A água tenta escorregar", appearAt: W("s2", 3, "escorregar"), disappearAt: W("s2", 11, "peso") - 1 },
      { text: "PESO + ATRITO", variant: "info", subtitle: "Concreto e rocha seguram com folga", appearAt: W("s2", 11, "peso"), disappearAt: end(1) },
    ],
    highlights: ["ESCORREGAR", "ATRITO"],
    captions: captionsFor("s2"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s2"),
      sfx("slide", W("s2", 3, "escorregar"), 0.3),
      sfx("badge", W("s2", 3, "escorregar"), 0.28),
      sfx("clunk", W("s2", 13, "concreto"), 0.26),
      sfx("badge", W("s2", 11, "peso"), 0.26),
      sfx("rumble-soft", W("s2", 19, "seguram"), 0.3),
      sfx("glow", W("s2", 21, "margem"), 0.24),
    ],
  },
  {
    id: "scene-03-tombar",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: NARRATION.s3,
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, SH.b), key(W("s3", 2, "tombar"), P.triangle, "soft"), key(W("s3", 14, "triangular"), P.sectionClose, "soft"), key(end(2), SH.c, "linear")],
    },
    objects: [...VALLEY],
    animations: [
      { type: "interpolate", target: "slide.force", startFrame: 0, endFrame: s(0.6), from: 0.25, to: 0, unit: "0-1" },
      { type: "interpolate", target: "friction", startFrame: 0, endFrame: s(0.6), from: 1, to: 0, unit: "0-1" },
      { type: "spring", target: "overturn.show", startFrame: W("s3", 2, "tombar") - 2, endFrame: W("s3", 2, "tombar") + 26, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "interpolate", target: "dam.tilt", startFrame: W("s3", 4, "empuxo") - 2, endFrame: W("s3", 4, "empuxo") + 18, from: 0, to: 0.045, easing: "out", unit: "rad" },
      { type: "interpolate", target: "dam.tilt", startFrame: W("s3", 14, "triangular") - 4, endFrame: W("s3", 14, "triangular") + 20, from: 0.045, to: 0, easing: "inOut", unit: "rad" },
      { type: "interpolate", target: "overturn.show", startFrame: W("s3", 14, "triangular") - 2, endFrame: W("s3", 14, "triangular") + 16, from: 1, to: 0, unit: "0-1" },
    ],
    badges: [
      { text: "TOMBAMENTO", variant: "negative", subtitle: "Roda sobre o pé de jusante", appearAt: W("s3", 2, "tombar"), disappearAt: W("s3", 13, "seção") - 1 },
      { text: "SEÇÃO TRIANGULAR", variant: "info", subtitle: "Base larga, centro na hora certa", appearAt: W("s3", 13, "seção"), disappearAt: end(2) },
    ],
    highlights: ["TOMBAR", "TRIANGULAR"],
    captions: captionsFor("s3"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s3"),
      sfx("badge", W("s3", 2, "tombar"), 0.3),
      sfx("pressure", W("s3", 4, "empuxo"), 0.24),
      sfx("badge", W("s3", 13, "seção"), 0.26),
      sfx("clunk", W("s3", 14, "triangular"), 0.28),
      sfx("thud", W("s3", 17, "base"), 0.24),
      sfx("glow", W("s3", 23, "gravidade"), 0.24),
    ],
  },
  {
    id: "scene-04-subpressao",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: NARRATION.s4,
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, SH.c), key(W("s4", 12, "levantar"), P.under, "soft"), key(W("s4", 16, "cortina"), P.curtain, "soft"), key(W("s4", 24, "galeria"), P.curtain2, "soft"), key(end(3), SH.d, "linear")],
    },
    objects: [...VALLEY, ...FOUND],
    animations: [
      { type: "spring", target: "uplift.arrows", startFrame: W("s4", 12, "levantar") - 2, endFrame: W("s4", 12, "levantar") + 26, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "spring", target: "curtain.show", startFrame: W("s4", 18, "grout"), endFrame: W("s4", 18, "grout") + 30, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "spring", target: "gallery.show", startFrame: W("s4", 24, "galeria"), endFrame: W("s4", 24, "galeria") + 28, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "spring", target: "drains.show", startFrame: W("s4", 24, "galeria") + 8, endFrame: W("s4", 24, "galeria") + 32, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "uplift.arrows", startFrame: W("s4", 27, "alivia") - 2, endFrame: W("s4", 27, "alivia") + 18, from: 1, to: 0.2, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "SUBPRESSÃO", variant: "negative", subtitle: "A água tenta levantar a barragem", appearAt: W("s4", 12, "levantar"), disappearAt: W("s4", 16, "cortina") - 1 },
      { text: "CORTINA + DRENAGEM", variant: "info", subtitle: "Fecha a rocha e alivia a pressão", appearAt: W("s4", 16, "cortina"), disappearAt: end(3) },
    ],
    highlights: ["INFILTRA", "CORTINA", "DRENAGEM"],
    captions: captionsFor("s4"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s4"),
      sfx("pressure", W("s4", 7, "infiltra"), 0.26),
      sfx("badge", W("s4", 12, "levantar"), 0.3),
      sfx("badge", W("s4", 16, "cortina"), 0.26),
      sfx("drill", W("s4", 18, "grout"), 0.3),
      sfx("glow", W("s4", 24, "galeria"), 0.24),
      sfx("flow", W("s4", 27, "alivia"), 0.28),
    ],
  },
  {
    id: "scene-05-piping",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: NARRATION.s5,
    camera: {
      projection: "perspective",
      movement: "tracking",
      keys: [key(0, SH.d), key(W("s5", 5, "caminho"), P.seep, "soft"), key(W("s5", 18, "Drenos"), P.seep2, "soft"), key(end(4), SH.e, "linear")],
    },
    objects: [...VALLEY, ...FOUND, ...SEEP],
    animations: [
      { type: "spring", target: "piping.path", startFrame: W("s5", 5, "caminho") - 2, endFrame: W("s5", 5, "caminho") + 26, from: 0, to: 1, damping: 11, unit: "0-1" },
      { type: "interpolate", target: "piping.flow", startFrame: W("s5", 8, "leva"), endFrame: W("s5", 8, "leva") + 20, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "filter.show", startFrame: W("s5", 18, "Drenos"), endFrame: W("s5", 18, "Drenos") + 26, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "piping.flow", startFrame: W("s5", 21, "deixam"), endFrame: W("s5", 21, "deixam") + 16, from: 1, to: 0.15, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "piping.path", startFrame: W("s5", 21, "deixam"), endFrame: W("s5", 21, "deixam") + 16, from: 1, to: 0.3, unit: "0-1" },
    ],
    badges: [
      { text: "PIPING", variant: "negative", subtitle: "Erosão por dentro leva o solo", appearAt: W("s5", 17, "piping"), disappearAt: W("s5", 18, "Drenos") - 1 },
      { text: "DRENOS + FILTROS", variant: "info", subtitle: "Deixa sair a água, não o solo", appearAt: W("s5", 18, "Drenos"), disappearAt: end(4) },
    ],
    highlights: ["TÚNEL", "PIPING", "FILTROS"],
    captions: captionsFor("s5"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s5"),
      sfx("clunk", W("s5", 9, "terra"), 0.22),
      sfx("gush", W("s5", 14, "túnel"), 0.3),
      sfx("badge", W("s5", 17, "piping"), 0.3),
      sfx("badge", W("s5", 18, "Drenos"), 0.26),
      sfx("fill", W("s5", 20, "filtros"), 0.24),
      sfx("tick", W("s5", 27, "solo"), 0.18),
    ],
  },
  {
    id: "scene-06-vertedouro",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: NARRATION.s6,
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, SH.e), key(W("s6", 4, "sobe"), P.spill, "soft"), key(W("s6", 14, "borda"), P.spill2, "soft"), key(end(5), SH.f, "linear")],
    },
    objects: [...VALLEY, ...FOUND, ...SEEP, ...SPILL],
    animations: [
      { type: "interpolate", target: "piping.path", startFrame: 0, endFrame: s(0.7), from: 0.3, to: 0, unit: "0-1" },
      { type: "interpolate", target: "piping.flow", startFrame: 0, endFrame: s(0.7), from: 0.15, to: 0, unit: "0-1" },
      { type: "interpolate", target: "filter.show", startFrame: 0, endFrame: s(0.7), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "water.level", startFrame: W("s6", 3, "nível") - 4, endFrame: W("s6", 3, "nível") + 26, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "spill.flow", startFrame: W("s6", 6, "vertedouro") - 2, endFrame: W("s6", 6, "vertedouro") + 24, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "freeboard.mark", startFrame: W("s6", 14, "borda"), endFrame: W("s6", 14, "borda") + 24, from: 0, to: 1, damping: 12, unit: "0-1" },
    ],
    badges: [
      { text: "VERTEDOURO", variant: "info", subtitle: "Libera a cheia pela cima", appearAt: W("s6", 6, "vertedouro"), disappearAt: W("s6", 14, "borda") - 1 },
      { text: "BORDA LIVRE", variant: "warning", subtitle: "Folga até o topo: transbordar é o fim", appearAt: W("s6", 14, "borda"), disappearAt: end(5) },
    ],
    highlights: ["CHEIA", "VERTEDOURO", "BORDA"],
    captions: captionsFor("s6"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s6"),
      sfx("water-rise", W("s6", 4, "sobe"), 0.3),
      sfx("badge", W("s6", 6, "vertedouro"), 0.3),
      sfx("gush", W("s6", 7, "libera"), 0.3),
      sfx("badge", W("s6", 14, "borda"), 0.26),
      sfx("shimmer", W("s6", 17, "folga"), 0.2),
      sfx("whoosh-soft", W("s6", 18, "Transbordar"), 0.26),
    ],
  },
  {
    id: "scene-07-instrumentos",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: NARRATION.s7,
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, SH.f), key(W("s7", 7, "Piezômetros"), P.instr, "soft"), key(W("s7", 13, "inclinômetros"), P.instr2, "soft"), key(end(6), SH.g, "linear")],
    },
    objects: [...VALLEY, ...FOUND, ...SPILL, ...INSTR, LABELS],
    animations: [
      { type: "interpolate", target: "water.level", startFrame: 0, endFrame: s(1.0), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "spill.flow", startFrame: 0, endFrame: s(0.8), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "freeboard.mark", startFrame: 0, endFrame: s(0.8), from: 1, to: 0, unit: "0-1" },
      { type: "spring", target: "instr.show", startFrame: W("s7", 7, "Piezômetros") - 2, endFrame: W("s7", 7, "Piezômetros") + 30, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "instr.pulse", startFrame: W("s7", 17, "Leituras"), endFrame: W("s7", 17, "Leituras") + 20, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "PIEZÔMETRO", variant: "info", subtitle: "Mede a pressão lá dentro", appearAt: W("s7", 7, "Piezômetros"), disappearAt: W("s7", 13, "inclinômetros") - 1 },
      { text: "INCLINÔMETRO", variant: "info", subtitle: "Mede o movimento, o tempo todo", appearAt: W("s7", 13, "inclinômetros"), disappearAt: end(6) },
    ],
    highlights: ["PIEZÔMETROS", "INCLINÔMETROS"],
    captions: captionsFor("s7"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s7"),
      sfx("badge", W("s7", 7, "Piezômetros"), 0.3),
      sfx("tick", W("s7", 10, "pressão"), 0.18),
      sfx("badge", W("s7", 13, "inclinômetros"), 0.26),
      sfx("click", W("s7", 17, "Leituras"), 0.22),
      sfx("glow", W("s7", 20, "todo"), 0.24),
    ],
  },
  {
    id: "scene-08-casos-brasileiros",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: NARRATION.s8,
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [key(0, SH.g), key(W("s8", 2, "196"), P.case, "soft"), key(W("s8", 11, "Tucuruí"), P.case2, "soft"), key(end(7), SH.h, "linear")],
    },
    objects: [...VALLEY, ...FOUND, ...SPILL, ...INSTR, LABELS],
    animations: [
      { type: "spring", target: "case.show", startFrame: W("s8", 2, "196") - 2, endFrame: W("s8", 2, "196") + 26, from: 0, to: 1, damping: 12, unit: "0-1" },
    ],
    badges: [
      { text: "ITAIPIU 196 M", variant: "positive", subtitle: "Um prédio de 65 andares de concreto", appearAt: W("s8", 2, "196"), disappearAt: W("s8", 11, "Tucuruí") - 1 },
      { text: "MAIS DE 1.800", variant: "positive", subtitle: "Tucuruí vigia o tempo todo", appearAt: W("s8", 11, "Tucuruí"), disappearAt: end(7) },
    ],
    highlights: ["ITAIPIU", "TUCURUÍ"],
    captions: captionsFor("s8"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s8"),
      sfx("badge", W("s8", 2, "196"), 0.3),
      sfx("whoosh-big", W("s8", 7, "prédio"), 0.26),
      sfx("badge", W("s8", 11, "Tucuruí"), 0.3),
      sfx("ding", W("s8", 18, "segundo"), 0.24),
      sfx("glow", W("s8", 25, "1800"), 0.26),
      sfx("shimmer", W("s8", 26, "instrumentos"), 0.2),
    ],
  },
  {
    id: "scene-09-lei-e-cheia",
    startFrame: sc(8).from,
    durationInFrames: sc(8).durationInFrames,
    voKey: "s9",
    narration: NARRATION.s9,
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, SH.h), key(W("s9", 6, "Lei"), P.test, "soft"), key(W("s9", 13, "cheia"), P.test2, "soft"), key(end(8), SH.i, "linear")],
    },
    objects: [...VALLEY, ...FOUND, ...SPILL, ...INSTR, LABELS],
    animations: [
      { type: "interpolate", target: "case.show", startFrame: 0, endFrame: s(0.7), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "water.level", startFrame: W("s9", 13, "cheia") - 6, endFrame: W("s9", 13, "cheia") + 30, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "spill.flow", startFrame: W("s9", 13, "cheia") + 10, endFrame: W("s9", 13, "cheia") + 34, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "final.labels", startFrame: W("s9", 23, "projeto"), endFrame: W("s9", 23, "projeto") + 30, from: 0, to: 1, damping: 12, unit: "0-1" },
    ],
    badges: [
      { text: "LEI 12.334", variant: "info", subtitle: "Toda represa é monitorada", appearAt: W("s9", 6, "Lei"), disappearAt: W("s9", 17, "Represa") - 1 },
      { text: "REPRESA SEGURA", variant: "positive", subtitle: "Projeto e margem, não sorte", size: "large", appearAt: W("s9", 17, "Represa"), disappearAt: end(8) },
    ],
    highlights: ["LEI", "PROJETO", "MARGEM"],
    captions: captionsFor("s9"),
    audioCues: [
      sfx("rewind", 0, 0.24),
      narration("s9"),
      sfx("badge", W("s9", 6, "Lei"), 0.3),
      sfx("pressure", W("s9", 13, "cheia"), 0.24),
      sfx("badge", W("s9", 17, "Represa"), 0.3),
      sfx("glow", W("s9", 23, "projeto"), 0.26),
      sfx("whoosh-big", W("s9", 25, "margem"), 0.26),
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
      keys: [key(0, SH.i), key(end(9), P.close10, "soft")],
    },
    objects: [...VALLEY, ...FOUND, ...SPILL, ...INSTR, LABELS],
    animations: [
      { type: "interpolate", target: "water.level", startFrame: 0, endFrame: s(1.2), from: 1, to: 0, unit: "0-1" },
      { type: "interpolate", target: "spill.flow", startFrame: 0, endFrame: s(1.0), from: 1, to: 0, unit: "0-1" },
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
  for (const c of cur.camera.keys) {
    if (c.at < 0 || c.at > cur.durationInFrames) throw new Error(`Chave de câmera fora de ${cur.id}`);
  }
});
const total = scenes.reduce((acc, cur) => acc + cur.durationInFrames, 0);
if (total !== DURATION || scenes[0].startFrame !== 0) throw new Error(`As cenas somam ${total} frames (esperado ${DURATION})`);
const lastScene = scenes[scenes.length - 1];
if (lastScene.startFrame + lastScene.durationInFrames !== DURATION) throw new Error("A última cena não termina no fim do vídeo");
