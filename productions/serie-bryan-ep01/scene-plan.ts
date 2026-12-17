// scene-plan.ts — EP01 — QUANDO O MUNDO FECHOU OS OLHOS (v4 — sincronização REAL)
// STATUS: narração GERADA e validada; cenas/animação/MP4 NÃO iniciados — aguardando autorização final.
// v4: tempos REAIS do vo.json (narration status "ready"); S4 dividida em s4a/s4b/s4c para o
//     SILÊNCIO ABSOLUTO de 1,500 s (frames locais [261,306) — zero áudio); total 2415 = 80,5 s.
//
// Tipos espelhados de assets/template/src/data/scenes.ts (contrato: references/scene-plan-contract.md).
// startFrame GLOBAL; campos de cena em frames LOCAIS; semi-aberto [início, fim).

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
  durationInFrames: 2415, // 80,5 s REAIS; faixa exigida 75–85 s; teto 90 s (2700)
  theme: "serie-bryan-suspense-realista (estilo cinematográfico realista)",
  language: "pt-BR",
};

export type BadgeVariant = "positive" | "negative" | "info" | "warning";
export type Vec3 = [number, number, number];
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

/** Chaves reais de vo.json (S4 dividida: s4a narr1, s4b diálogo, s4c narr2). */
export type VoKey = "s1" | "s2" | "s3" | "s4a" | "s4b" | "s4c" | "s5" | "s6";

// Narração: arquivos GERADOS em public/audio/vo/ (raiz) e medidos — status "ready".
// Copiar/apontar para o public/ do projeto do EP01 na Fase 2 (pipeline-fase2.md).
const narr = (k: VoKey, at: number): AudioCue => ({
  kind: "narration",
  src: `audio/vo/${k}.mp3`,
  at,
  volume: 1,
  status: "ready",
});

// SFX/ambência/trilha: NÃO existem ainda — status "planned" (gerar na Fase 2, síntese local).
const sfx = (src: string, at: number, volume = 1): AudioCue => ({
  kind: "sfx",
  src: `audio/sfx/${src}.wav`,
  at,
  volume,
  status: "planned",
});

// Poses de câmera (position/target) preenchidas na Fase 2; `movement` registra a intenção.
const cam = (projection: CameraPlan["projection"], movement: CameraPlan["movement"]): CameraPlan => ({
  projection,
  movement,
  keys: [],
});

// Objetos/animações/badges: Fase 2 (método realista). Badges didáticos não se aplicam;
// a cartela de S6 (frames locais 252–315) é componente próprio, não badge.
export const SCENES: ScenePlan[] = [
  {
    id: "ep01-s1-despertar",
    startFrame: 0,
    durationInFrames: 360, // 12,0 s [0, 360)
    voKey: "s1",
    narration: "Dormi como qualquer outra noite. Quando abri os olhos, a cidade tinha parado.",
    camera: cam("perspective", "dolly-in"),
    objects: [],
    animations: [],
    badges: [],
    highlights: ["CIDADE", "PARADO"],
    captions: [{ text: "Dormi como qualquer outra noite…", from: 60, to: 221 }], // real 5,384 s
    audioCues: [narr("s1", 60)], // real: [60, 221) = 2,0 → 7,38 s; folga 4,62 s
  },
  {
    id: "ep01-s2-rua-vazia",
    startFrame: 360,
    durationInFrames: 390, // 13,0 s [360, 750) — corrigido 14→13 com a fala real
    voKey: "s2",
    narration:
      "Nenhuma buzina. Nenhuma conversa. Só o vento entre os prédios — como se a cidade tivesse segurado a respiração.",
    camera: cam("perspective", "tracking"),
    objects: [],
    animations: [],
    badges: [],
    highlights: ["BUZINA", "CONVERSA", "RESPIRAÇÃO"],
    captions: [{ text: "Nenhuma buzina. Nenhuma conversa…", from: 60, to: 314 }], // real 8,495 s
    audioCues: [narr("s2", 60), sfx("vento", 0, 0.5), sfx("alarme-distante", 240, 0.35)], // [60,315); folga 2,50 s
  },
  {
    id: "ep01-s3-sons-noite",
    startFrame: 750,
    durationInFrames: 420, // 14,0 s [750, 1170) — corrigido 13→14 com a fala real
    voKey: "s3",
    narration:
      "Durante a noite, algo aconteceu. De manhã, restaram só ecos: vidro, alarmes — e um alarme que parou no meio. Alô? … Alguém aí?",
    camera: cam("perspective", "hold"),
    objects: [],
    animations: [],
    badges: [],
    highlights: ["ECOS", "ALARMES"],
    captions: [{ text: "Durante a noite, algo aconteceu…", from: 30, to: 364 }], // real 11,143 s
    audioCues: [
      narr("s3", 30), // real [30, 365) = 1,0 → 12,14 s; diálogo interno real 10,17 → 12,14 s
      sfx("vidro-distante", 75, 0.4),
      sfx("alarme-cortado", 150, 0.4),
      sfx("metal-distante", 225, 0.35),
    ], // folga 1,86 s (tempo de baixar o celular)
  },
  {
    id: "ep01-s4-pessoa-calcada",
    startFrame: 1170,
    durationInFrames: 570, // 19,0 s [1170, 1740)
    voKey: "s4a", // fala primária; s4b/s4c entram como cues de narração
    narration:
      "Foi quando eu vi. Um homem atravessava a rua e parou no meio, como se alguém tivesse dado uma ordem.",
    camera: cam("perspective", "dolly-in"), // handheld + push-in; tremor +30% no congelar
    objects: [],
    animations: [],
    badges: [],
    highlights: ["VI", "NADA", "INIMIGO"],
    captions: [
      { text: "Foi quando eu vi…", from: 45, to: 261 }, // s4a real 7,189 s
      { text: "Ei! Você está bem?", from: 312, to: 373 }, // s4b real 2,025 s
      { text: "Ele olhava para nada…", from: 387, to: 520 }, // s4c real 4,428 s
    ],
    audioCues: [
      narr("s4a", 45), // real [45, 261) = 1,5 → 8,69 s
      // ★ SILÊNCIO ABSOLUTO frames locais [261, 306) = 1,500 s EXATOS: ZERO áudio —
      //   nenhum narr, nenhum sfx, nenhum cue; ambência (bed de vento) MUTADA no intervalo
      //   via automação de volume na Fase 2. s4a termina em 261; s4b começa em 312.
      narr("s4b", 312), // real [312, 373) = 10,40 → 12,43 s (voz pura; ambência volta em fade [306,315))
      narr("s4c", 387), // real [387, 520) = 12,90 → 17,33 s; folga final 1,67 s
      sfx("passos-calcada", 30, 0.4), // antes da janela; param com o congelar em 261
      sfx("passos-correndo", 373, 0.5), // retorno da corrida após o sussurro
      // Ameaça invisível em todos os frames: sem silhueta/olhos/sombras/reflexos/VFX (§7 v4).
    ],
  },
  {
    id: "ep01-s5-medo-sem-nome",
    startFrame: 1740,
    durationInFrames: 360, // 12,0 s [1740, 2100)
    voKey: "s5",
    narration:
      "Não vi nada lá. Mas ele viu. E de repente eu não sabia mais para onde olhar.",
    camera: cam("perspective", "dolly-out"),
    objects: [],
    animations: [],
    badges: [],
    highlights: ["NADA", "OLHAR"],
    captions: [{ text: "Não vi nada lá. Mas ele viu…", from: 90, to: 271 }], // real 6,041 s
    audioCues: [narr("s5", 90), sfx("drone-grave", 60, 0.22)], // [90,271); folga 2,96 s
  },
  {
    id: "ep01-s6-fecho",
    startFrame: 2100,
    durationInFrames: 315, // 10,5 s [2100, 2415) — corrigido 10→10,5 p/ fala real + cartela 2,1 s
    voKey: "s6",
    narration:
      "A cidade tinha parado. Eu sabia que algo terrível tinha acontecido — mas não sabia o quê.",
    camera: cam("perspective", "hold"),
    objects: [],
    animations: [],
    badges: [], // cartela: frames locais 252–315 (8,4 → 10,5 s) — componente próprio
    highlights: ["ALGO", "TERRÍVEL"],
    captions: [{ text: "A cidade tinha parada…", from: 18, to: 224 }], // real 6,870 s
    audioCues: [
      narr("s6", 18), // real [18, 224) = 0,6 → 7,47 s
      sfx("cortina-baque", 228, 0.5), // 7,6 s, após a fala
      // fade-out [234, 249); cartela [252, 315); drone sai em fade a partir do baque
    ],
  },
];

// Verificação de continuidade: cenas contíguas, começam em 0 e somam durationInFrames.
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

// Guarda do silêncio absoluto de S4: nenhum cue de áudio pode existir na janela [261, 306).
const s4 = SCENES.find((s) => s.id === "ep01-s4-pessoa-calcada")!;
for (const cue of s4.audioCues) {
  if (cue.at >= 261 && cue.at < 306) {
    throw new Error(`S4: cue "${cue.src}" em ${cue.at} invade a janela de silêncio absoluto [261,306)`);
  }
}
