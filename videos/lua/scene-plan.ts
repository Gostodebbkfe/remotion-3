/**
 * scene-plan.ts — Fase 1 (planejamento) do vídeo "Por que a Lua sempre mostra a mesma cara? (10 s)".
 *
 * Contrato idêntico a `remotion-problem-resolve-video/assets/template/src/data/scenes.ts`
 * (ver `references/scene-plan-contract.md`). Na Fase 2 este arquivo vira
 * `videos/lua/video/src/data/scenes.ts` sem conversão.
 *
 * Frames: `startFrame` é global; animações, badges, legendas, câmera e áudio usam frames LOCAIS.
 * Intervalos semiabertos [início, fim). As cenas são contíguas, começam em 0 e somam 300.
 * Antes do TTS os cortes vêm de PLANNED_SECONDS; depois, derivam da voz real (utils/timing.ts).
 */

export type Vec3 = [number, number, number];

export type VideoConfig = { width: number; height: number; fps: number; durationInFrames: number; theme: string; language: string };

export const VIDEO: VideoConfig = { width: 1080, height: 1920, fps: 30, durationInFrames: 300, theme: "low-poly-3d", language: "pt-BR" };

/** negative = problema (✖ vermelho), positive = solução (✔ verde), info = termo/neutro, warning = pergunta/atenção. */
export type BadgeVariant = "positive" | "negative" | "info" | "warning";
export type EaseName = "linear" | "inOut" | "out" | "in" | "soft";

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
  voKey: "s1" | "s2" | "s3" | "s4" | "s5";
  narration: string;
  camera: CameraPlan;
  objects: SceneObject[];
  animations: TrackAnimation[];
  badges: SceneBadge[];
  highlights: string[];
  captions: CaptionBlock[];
  audioCues: AudioCue[];
};

// ---------------------------------------------------------------- utilitários do planejamento
export const FPS = 30;
export const DURATION = VIDEO.durationInFrames;
export const s = (seconds: number) => Math.round(seconds * FPS);

/** Durações planejadas antes do TTS (s). Somam 10 s, mas com folga para as pausas do TTS: as falas
 *  foram escritas para ~165 ppm e, depois do áudio real, os cortes passam a vir da voz
 *  (utils/timing.ts). Se a narração não couber em 10 s, o build falha e o texto é encurtado. */
export const PLANNED_SECONDS = [2.5, 1.8, 2.0, 1.9, 1.8] as const;

export const SCENE_FRAMES = PLANNED_SECONDS.map((sec, i) => {
  const from = s(PLANNED_SECONDS.slice(0, i).reduce((a, b) => a + b, 0));
  const to = i === PLANNED_SECONDS.length - 1 ? DURATION : s(PLANNED_SECONDS.slice(0, i + 1).reduce((a, b) => a + b, 0));
  return { from, durationInFrames: to - from };
});

const sc = (i: number) => SCENE_FRAMES[i];
const end = (i: number) => SCENE_FRAMES[i].durationInFrames;

/** Frame local estimado em que a palavra `index` da fala `key` começa (estimativa a 185 ppm
 *  antes do TTS; a Fase 2 troca por W() lendo vo.json — os alvos narrativos são os mesmos).
 *  Limitado a 60% da cena para o badge ainda ter tempo de leitura antes do corte. */
export const W_EST = (key: "s1" | "s2" | "s3" | "s4" | "s5", index: number) => {
  const i = ["s1", "s2", "s3", "s4", "s5"].indexOf(key);
  const lead = 7; // ~0,23 s do corte até a 1ª sílaba
  const t = lead + Math.round(index * (60 / 185) * FPS);
  return Math.min(t, Math.round(end(i) * 0.6));
};

const key = (at: number, position: Vec3, target: Vec3, easing?: EaseName): CameraKey => ({ at, position, target, easing });
const narration = (k: ScenePlan["voKey"]): AudioCue => ({ kind: "narration", src: `audio/vo/${k}.wav`, at: 0, volume: 1, status: "planned" });
const sfx = (name: string, at: number, volume: number): AudioCue => ({ kind: "sfx", src: `audio/sfx/${name}.wav`, at, volume, status: "planned" });

/** Poses orbitais compartilhadas (continuidade espacial entre cenas). */
const orbitPose = (target: Vec3, distance: number, azimuthDeg: number, elevationDeg: number): Vec3 => {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  return [target[0] + distance * Math.sin(az) * Math.cos(el), target[1] + distance * Math.sin(el), target[2] + distance * Math.cos(az) * Math.cos(el)];
};
const TGT: Vec3 = [0, 0.35, 0]; // alvo central do diorama (entre Terra e Lua)
const P = {
  wide: orbitPose(TGT, 17, 18, 12),        // plano aberto do diorama
  moonClose: orbitPose([-3.2, 0.9, 0], 8.5, 22, 8),
  earthClose: orbitPose([1.6, 0.2, 0], 9.5, 14, 10),
  mid: orbitPose(TGT, 12.5, 16, 10),
  pull: orbitPose(TGT, 16.5, 26, 14),
  final: orbitPose(TGT, 19.5, 30, 16),
};

export const scenes: ScenePlan[] = [
  {
    id: "scene-01-mesma-cara",
    startFrame: sc(0).from,
    durationInFrames: end(0),
    voKey: "s1",
    narration: "A Lua sempre mostra a mesma cara. Mas ela não está parada!",
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, P.wide, TGT), key(s(1.4), orbitPose(TGT, 15.5, 26, 12), TGT, "soft"), key(end(0), orbitPose(TGT, 14.5, 30, 11), TGT, "soft")],
    },
    objects: [
      { id: "sun", type: "sol-lowpoly", visible: true },
      { id: "stars", type: "estrelas", visible: true },
      { id: "earth", type: "terra", visible: true, state: { start: "girando devagar", end: "girando" } },
      { id: "orbitRing", type: "anel-tracejado", visible: true },
      { id: "refLine", type: "linha-referencia", visible: true },
      { id: "moon", type: "lua-face-marcada", visible: true, state: { start: "rosto de frente", end: "girada 45° (errada)" } },
    ],
    animations: [
      { type: "interpolate", target: "moon.orbitAngle", startFrame: 6, endFrame: end(0) - 9, from: 0, to: 0.25, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "moon.spinAngle", startFrame: 6, endFrame: end(0) - 9, from: 0, to: 0.125, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "earth.spinAngle", startFrame: 0, endFrame: end(0), from: 0, to: 0.38, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "refLine.opacity", startFrame: 6, endFrame: 24, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "spinArrow.scale", startFrame: W_EST("s1", 9), endFrame: W_EST("s1", 9) + 14, from: 0, to: 1, damping: 11, unit: "0-1" },
    ],
    badges: [{ text: "A LUA NÃO GIRA?", variant: "warning", icon: "?", appearAt: W_EST("s1", 9), disappearAt: end(0) - 6 }],
    highlights: ["LUA", "MESMA", "PARADA"],
    captions: [{ text: "A Lua sempre mostra a mesma cara. Mas não está parada!", from: 7, to: end(0) }],
    audioCues: [narration("s1"), sfx("whoosh-soft", 0, 0.3), sfx("badge", W_EST("s1", 9), 0.26)],
  },
  {
    id: "scene-02-mesmo-tempo",
    startFrame: sc(1).from,
    durationInFrames: end(1),
    voKey: "s2",
    narration: "Ela gira em 27 dias… no mesmo tempo que dá a volta.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [key(0, P.moonClose, [-3.2, 0.9, 0]), key(s(0.7), orbitPose([-2.2, 0.7, 0], 10, 26, 9), [-2.2, 0.7, 0], "soft"), key(end(1), P.mid, TGT, "soft")],
    },
    objects: [
      { id: "sun", type: "sol-lowpoly", visible: true },
      { id: "stars", type: "estrelas", visible: true },
      { id: "earth", type: "terra", visible: true },
      { id: "orbitRing", type: "anel-tracejado", visible: true },
      { id: "refLine", type: "linha-referencia", visible: true },
      { id: "moon", type: "lua-face-marcada", visible: true, state: { start: "girada 45° (errada)", end: "rosto de frente de novo" } },
      { id: "orbitTicks", type: "marcas-90-graus", visible: true },
      { id: "farSideLabel", type: "rotulo-lado-oculto", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "moon.orbitAngle", startFrame: 0, endFrame: 40, from: 0.25, to: 0.5, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "moon.spinAngle", startFrame: 0, endFrame: 40, from: 0.125, to: 0.375, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "earth.spinAngle", startFrame: 0, endFrame: end(1), from: 0.38, to: 0.6, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "orbitTicks.appear", startFrame: 8, endFrame: 20, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "farSideLabel.appear", startFrame: W_EST("s2", 8), endFrame: W_EST("s2", 8) + 12, from: 0, to: 1, damping: 12, unit: "0-1" },
    ],
    badges: [{ text: "LADO OCULTO", variant: "info", appearAt: W_EST("s2", 8), disappearAt: end(1) - 6 }],
    highlights: ["27", "DIAS", "MESMO", "VOLTA"],
    captions: [{ text: "Ela gira em 27 dias: o mesmo tempo da volta.", from: 7, to: end(1) }],
    audioCues: [narration("s2"), sfx("pop", W_EST("s2", 1), 0.22), sfx("badge", W_EST("s2", 8), 0.26)],
  },
  {
    id: "scene-03-travou",
    startFrame: sc(2).from,
    durationInFrames: end(2),
    voKey: "s3",
    narration: "A gravidade da Terra freou o giro dela e travou esse relógio.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, P.earthClose, [1.6, 0.2, 0]), key(s(0.8), orbitPose([0.6, 0.4, 0], 11, 22, 12), [0.6, 0.4, 0], "soft"), key(end(2), orbitPose(TGT, 12.5, 30, 12), TGT, "soft")],
    },
    objects: [
      { id: "sun", type: "sol-lowpoly", visible: true },
      { id: "stars", type: "estrelas", visible: true },
      { id: "earth", type: "terra", visible: true },
      { id: "orbitRing", type: "anel-tracejado", visible: true },
      { id: "tide", type: "anel-de-mare", visible: true },
      { id: "forceLines", type: "linhas-de-forca", visible: true },
      { id: "refLine", type: "linha-referencia", visible: true },
      { id: "moon", type: "lua-face-marcada", visible: true, state: { start: "rosto de frente", end: "rosto de frente (travado)" } },
      { id: "syncLabel", type: "rotulo-rotacao-sincrona", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "moon.orbitAngle", startFrame: 0, endFrame: 64, from: 0.5, to: 0.75, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "moon.spinAngle", startFrame: 0, endFrame: 64, from: 0.375, to: 0.625, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "earth.spinAngle", startFrame: 0, endFrame: end(2), from: 0.6, to: 0.85, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "tide.appear", startFrame: 2, endFrame: 16, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "forceLines.appear", startFrame: W_EST("s3", 3), endFrame: W_EST("s3", 3) + 10, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "syncLabel.appear", startFrame: W_EST("s3", 8), endFrame: W_EST("s3", 8) + 12, from: 0, to: 1, damping: 12, unit: "0-1" },
    ],
    badges: [{ text: "ROTAÇÃO SÍNCRONA", variant: "positive", appearAt: W_EST("s3", 8), disappearAt: end(2) - 5 }],
    highlights: ["GRAVIDADE", "FREOU", "TRAVOU", "RELÓGIO"],
    captions: [{ text: "A gravidade freou o giro dela. Travou o relógio!", from: 7, to: end(2) }],
    audioCues: [narration("s3"), sfx("shimmer", W_EST("s3", 3), 0.2), sfx("badge", W_EST("s3", 8), 0.28)],
  },
  {
    id: "scene-04-afastando",
    startFrame: sc(3).from,
    durationInFrames: end(3),
    voKey: "s4",
    narration: "E ela se afasta 3,8 cm por ano!",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [key(0, orbitPose(TGT, 13.5, 18, 12), TGT), key(s(0.9), orbitPose(TGT, 15, 24, 13), TGT, "soft"), key(end(3), P.pull, TGT, "soft")],
    },
    objects: [
      { id: "sun", type: "sol-lowpoly", visible: true },
      { id: "stars", type: "estrelas", visible: true },
      { id: "earth", type: "terra", visible: true },
      { id: "observatory", type: "observatorio-laser", visible: true },
      { id: "orbitRing", type: "anel-tracejado", visible: true },
      { id: "refLine", type: "linha-referencia", visible: true },
      { id: "moon", type: "lua-face-marcada", visible: true, state: { start: "rosto de frente", end: "rosto de frente, mais longe" } },
      { id: "laser", type: "laser-medicao", visible: true },
      { id: "recession", type: "seta-recessao", visible: true },
      { id: "rateLabel", type: "texto-3-8-cm-ano", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "moon.orbitAngle", startFrame: 0, endFrame: 54, from: 0.75, to: 0.92, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "moon.spinAngle", startFrame: 0, endFrame: 54, from: 0.625, to: 0.795, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "earth.spinAngle", startFrame: 0, endFrame: end(3), from: 0.85, to: 1.05, easing: "linear", unit: "rad" },
      { type: "interpolate", target: "moon.orbitRadius", startFrame: 8, endFrame: 40, from: 5.4, to: 5.52, easing: "soft", unit: "u3d" },
      { type: "interpolate", target: "laser.opacity", startFrame: 18, endFrame: 26, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "laser.opacity", startFrame: 44, endFrame: 50, from: 1, to: 0, easing: "in", unit: "0-1" },
      { type: "spring", target: "recession.scale", startFrame: W_EST("s4", 4), endFrame: W_EST("s4", 4) + 16, from: 0, to: 1, damping: 10, unit: "0-1" },
      { type: "spring", target: "rateLabel.appear", startFrame: W_EST("s4", 4) + 2, endFrame: W_EST("s4", 4) + 18, from: 0, to: 1, damping: 12, unit: "0-1" },
    ],
    badges: [{ text: "3,8 CM POR ANO", variant: "warning", appearAt: W_EST("s4", 4), disappearAt: end(3) - 4 }],
    highlights: ["AFASTA", "3,8", "CM", "ANO"],
    captions: [{ text: "E ela se afasta 3,8 cm por ano!", from: 7, to: end(3) }],
    audioCues: [narration("s4"), sfx("whoosh-big", 0, 0.28), sfx("laser", 18, 0.2), sfx("badge", W_EST("s4", 4), 0.26)],
  },
  {
    id: "scene-05-final",
    startFrame: sc(4).from,
    durationInFrames: end(4),
    voKey: "s5",
    narration: "Por isso você só vê uma face — e ela está indo embora.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [key(0, P.pull, TGT), key(s(1.0), orbitPose(TGT, 18, 27, 15), TGT, "soft"), key(end(4), P.final, TGT, "soft")],
    },
    objects: [
      { id: "sun", type: "sol-lowpoly", visible: true },
      { id: "stars", type: "estrelas", visible: true },
      { id: "earth", type: "terra", visible: true },
      { id: "observatory", type: "observatorio-laser", visible: true },
      { id: "orbitRing", type: "anel-tracejado", visible: true },
      { id: "refLine", type: "linha-referencia", visible: true },
      { id: "moon", type: "lua-face-marcada", visible: true, state: { start: "rosto de frente, mais longe", end: "rosto de frente no diorama completo" } },
      { id: "recession", type: "seta-recessao", visible: true },
      { id: "finalLabels", type: "etiquetas-finais", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "moon.orbitAngle", startFrame: 0, endFrame: 40, from: 0.92, to: 1.0, easing: "soft", unit: "rad" },
      { type: "interpolate", target: "moon.spinAngle", startFrame: 0, endFrame: 40, from: 0.795, to: 0.875, easing: "soft", unit: "rad" },
      { type: "interpolate", target: "earth.spinAngle", startFrame: 0, endFrame: end(4), from: 1.05, to: 1.15, easing: "linear", unit: "rad" },
      { type: "spring", target: "finalLabels.appear", startFrame: 4, endFrame: 22, from: 0, to: 1, damping: 12, unit: "0-1" },
      { type: "interpolate", target: "fade", startFrame: end(4) - 8, endFrame: end(4), from: 0, to: 1, easing: "in", unit: "0-1" },
    ],
    badges: [{ text: "MESMA CARA, SEMPRE", variant: "info", appearAt: W_EST("s5", 6), disappearAt: end(4), size: "large" }],
    highlights: ["MESMA", "FACE", "EMBORA"],
    captions: [{ text: "Por isso você só vê uma face. E ela vai embora!", from: 7, to: end(4) }],
    audioCues: [narration("s5"), sfx("ding", 2, 0.24), sfx("whoosh-big", 0, 0.3)],
  },
];

// Verificação de integridade (a mesma do template): contígua, começa em 0, soma DURATION.
scenes.forEach((cur, i) => {
  const prev = scenes[i - 1];
  if (prev && prev.startFrame + prev.durationInFrames !== cur.startFrame) throw new Error(`Buraco/sobreposição entre ${prev.id} e ${cur.id}`);
});
const total = scenes.reduce((acc, cur) => acc + cur.durationInFrames, 0);
if (total !== DURATION || scenes[0].startFrame !== 0) throw new Error(`As cenas somam ${total} frames (esperado ${DURATION})`);
