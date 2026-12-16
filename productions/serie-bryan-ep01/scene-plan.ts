// scene-plan.ts — Fase 1 do EP01 — QUANDO O MUNDO FECHOU OS OLHOS
// STATUS: AGUARDANDO APROVAÇÃO — implementação e renderização não iniciadas.
//
// Tipos espelhados de assets/template/src/data/scenes.ts (contrato: references/scene-plan-contract.md).
// startFrame é GLOBAL; câmera/legendas/áudio são frames LOCAIS à cena. Semi-aberto [início, fim).
// Os cortes são PLANNED (antes do TTS); serão recalibrados com a duração real (vo.json) na Fase 2 —
// o conteúdo das falas não muda, apenas os frames.

export type VideoConfig = {
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  theme: string;
  language: string;
};

export const VIDEO: VideoConfig = {
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 2340, // 78,0 s planejados; teto da série = 90 s (2700 frames)
  theme: "serie-bryan-suspense (provisório)",
  language: "pt-BR",
};

/** negative = problema (✖), positive = solução (✔), info = neutro, warning = pergunta (❓). */
export type BadgeVariant = "positive" | "negative" | "info" | "warning";

export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };

export type Vec3 = [number, number, number];
export type EaseName = "linear" | "inOut" | "out" | "in" | "soft";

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

export type AudioCue = {
  kind: "narration" | "sfx";
  src: string;
  at: number;
  volume: number;
  status: "planned" | "ready";
};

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

export type VoKey = "s1" | "s2" | "s3" | "s4" | "s5" | "s6";

const narr = (k: VoKey, at: number): AudioCue => ({
  kind: "narration",
  src: `audio/vo/${k}.mp3`,
  at,
  volume: 1,
  status: "planned", // ainda não existe em disco — gerado só após aprovação (voiceover_piper.py)
});

const sfx = (src: string, at: number, volume = 1): AudioCue => ({
  kind: "sfx",
  src: `audio/sfx/${src}.wav`,
  at,
  volume,
  status: "planned", // a criar na Fase 2 (síntese local — nenhum arquivo prometido aqui)
});

// PENDENTE pós-aprovação (§11.7 do roteiro): poses de câmera (position/target) serão definidas
// quando a abordagem visual (2.5D/3D/ilustração) estiver escolhida. `movement` já registra a
// intenção de cada cena; `keys: []` é deliberado — não inventamos coordenadas antes do método.
const cam = (projection: CameraPlan["projection"], movement: CameraPlan["movement"]): CameraPlan => ({
  projection,
  movement,
  keys: [],
});

// PENDENTE pós-aprovação: objetos, animações e badges dependem da abordagem visual.
// Badges didáticos (template do poço) não se aplicam a este suspense; o título final de S6 é
// componente próprio de cena, não badge.
export const SCENES: ScenePlan[] = [
  {
    id: "ep01-s1-despertar",
    startFrame: 0,
    durationInFrames: 360, // 12,0 s [0, 360)
    voKey: "s1",
    narration:
      "Dormi como qualquer outra noite. Quando abri os olhos, a cidade tinha parado.",
    camera: cam("perspective", "dolly-in"), // hold estável + push-in lento; observação
    objects: [],
    animations: [],
    badges: [],
    highlights: ["CIDADE", "PARADO"],
    captions: [{ text: "Dormi como qualquer outra noite…", from: 60, to: 198 }], // provisório
    audioCues: [narr("s1", 60)], // fala inicia ~2,0 s local
  },
  {
    id: "ep01-s2-rua-vazia",
    startFrame: 360,
    durationInFrames: 420, // 14,0 s [360, 780)
    voKey: "s2",
    narration:
      "Nenhuma buzina. Nenhuma conversa. Só o vento entre os prédios — como se a cidade tivesse segurado a respiração.",
    camera: cam("perspective", "tracking"), // pan/track lateral lento pela rua; plano estável
    objects: [],
    animations: [],
    badges: [],
    highlights: ["BUZINA", "CONVERSA", "RESPIRAÇÃO"],
    captions: [{ text: "Nenhuma buzina. Nenhuma conversa…", from: 60, to: 288 }], // provisório
    audioCues: [narr("s2", 60), sfx("vento", 0, 0.5), sfx("alarme-distante", 240, 0.35)],
  },
  {
    id: "ep01-s3-sons-noite",
    startFrame: 780,
    durationInFrames: 390, // 13,0 s [780, 1170)
    voKey: "s3",
    narration:
      "Durante a noite, algo aconteceu. De manhã, restaram só ecos: vidro, alarmes — e um alarme que parou no meio. Alô? … Alguém aí?",
    camera: cam("perspective", "hold"), // hold → micro-tremor (handheld) a cada som → hold no insert
    objects: [],
    animations: [],
    badges: [],
    highlights: ["ECOS", "ALARMES"],
    captions: [{ text: "Durante a noite, algo aconteceu…", from: 30, to: 354 }], // provisório
    audioCues: [
      narr("s3", 30), // inicia ~1,0 s local; diálogo sai dentro do mesmo clipe (mesma voz)
      sfx("vidro-distante", 75, 0.4),
      sfx("alarme-cortado", 150, 0.4),
      sfx("metal-distante", 225, 0.35),
    ],
  },
  {
    id: "ep01-s4-pessoa-calcada",
    startFrame: 1170,
    durationInFrames: 570, // 19,0 s [1170, 1740)
    voKey: "s4",
    narration:
      "Foi quando eu vi. Um homem atravessava a rua e parou no meio, como se alguém tivesse dado uma ordem. Ei! Você está bem? Ele olhava para nada — e recuou como se fosse o pior inimigo.",
    camera: cam("perspective", "dolly-in"), // push-in + handheld discreto durante a reação
    objects: [],
    animations: [],
    badges: [],
    highlights: ["VI", "NADA", "INIMIGO"],
    captions: [{ text: "Foi quando eu vi…", from: 60, to: 525 }], // provisório
    audioCues: [
      narr("s4", 60), // blocos 1 e 2 + diálogo no mesmo clipe; beats visuais realinhados pós-TTS
      sfx("passos-calcada", 30, 0.4),
      // ASSINATURA §8 do roteiro: ~local 300–345 TODA a ambência cai para silêncio absoluto
      // (implementação: automação de volume da cama de ambência na Fase 2 — não é cue de arquivo)
      sfx("passos-correndo", 420, 0.5),
    ],
  },
  {
    id: "ep01-s5-a-regua",
    startFrame: 1740,
    durationInFrames: 360, // 12,0 s [1740, 2100)
    voKey: "s5",
    narration: "Não vi nada lá. Mas ele viu. Então aprendi: olhar pode ser perigoso.",
    camera: cam("perspective", "dolly-out"), // dolly-out discreto + hold estável
    objects: [],
    animations: [],
    badges: [],
    highlights: ["OLHAR", "PERIGOSO"],
    captions: [{ text: "Não vi nada lá. Mas ele viu…", from: 90, to: 258 }], // provisório
    audioCues: [narr("s5", 90), sfx("drone-grave", 60, 0.22)], // trilha econômica entra aqui
  },
  {
    id: "ep01-s6-fecho",
    startFrame: 2100,
    durationInFrames: 240, // 8,0 s [2100, 2340)
    voKey: "s6",
    narration:
      "A cidade tinha parado. E, naquela manhã, eu tinha aprendido uma coisa só: não olhe.",
    camera: cam("perspective", "hold"), // hold + push-in mínimo no olho; parada no título
    objects: [],
    animations: [],
    badges: [], // título da série/episódio = componente de cena próprio (últimos ~60 frames)
    highlights: ["NÃO OLHE"],
    captions: [{ text: "A cidade tinha parado…", from: 24, to: 207 }], // provisório
    audioCues: [narr("s6", 24), sfx("cortina-baque", 180, 0.5)],
  },
];

// Verificação de continuidade (mesma garantia do template): cenas contíguas, começam em 0 e somam
// VIDEO.durationInFrames. Lança erro se a linha do tempo estiver quebrada.
const expectedTotal = SCENES.reduce((sum, s) => sum + s.durationInFrames, 0);
if (expectedTotal !== VIDEO.durationInFrames) {
  throw new Error(
    `scene-plan EP01: soma das cenas (${expectedTotal}) ≠ durationInFrames (${VIDEO.durationInFrames})`
  );
}
let cursor = 0;
for (const s of SCENES) {
  if (s.startFrame !== cursor) {
    throw new Error(`scene-plan EP01: ${s.id} começa em ${s.startFrame}, esperado ${cursor}`);
  }
  cursor += s.durationInFrames;
}
