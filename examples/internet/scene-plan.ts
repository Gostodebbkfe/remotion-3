// Contrato de dados — Como nasceu a internet? (Fase 1)
// Este arquivo vira src/data/scenes.ts na Fase 2 sem tradução (references/scene-plan-contract.md).
// Frames de animações, badges, legendas, câmera e áudio são LOCAIS à cena; startFrame é global.
// Os cortes vêm de PLANNED_SECONDS (roteiro aprovado); após o TTS, utils/timing.ts deriva
// SCENE_FRAMES da voz real.

export type Vec3 = [number, number, number];
export type EaseName = "linear" | "inOut" | "out" | "in" | "soft";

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
  durationInFrames: 2700,
  theme: "cel-low-poly-internet",
  language: "pt-BR",
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const SECONDS = 90;
export const DURATION = SECONDS * FPS;

export const s = (seconds: number) => Math.round(seconds * FPS);

export const VO_KEYS = [
  "s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12",
] as const;
export type VoKey = (typeof VO_KEYS)[number];

/** Durações planejadas no roteiro (s), uma por cena; somam SECONDS. */
export const PLANNED_SECONDS = [7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5, 7.5];

/** Cortes planejados em frames globais: [início, fim). Somam exatamente DURATION. */
export const SCENE_FRAMES = VO_KEYS.map((_, i) => {
  const from = Math.round(PLANNED_SECONDS.slice(0, i).reduce((a, b) => a + b, 0) * FPS);
  const to = i + 1 < VO_KEYS.length ? Math.round(PLANNED_SECONDS.slice(0, i + 1).reduce((a, b) => a + b, 0) * FPS) : DURATION;
  return { from, durationInFrames: to - from };
});

const sc = (i: number) => SCENE_FRAMES[i];
const end = (i: number) => SCENE_FRAMES[i].durationInFrames;

/** Estimativa provisória do frame local da palavra `index` (~150 palavras/min); realinhar após o TTS. */
export const W = (key: VoKey, index: number) => Math.round(index * (60 / 150) * FPS);
export const voLocal = (_key: VoKey) => s(0.25);

/** Pose orbital: azimute 0° = de frente (+z), positivo = vindo da direita; elevação positiva = de cima. */
export const orbit = (target: Vec3, distance: number, azimuthDeg: number, elevationDeg: number) => {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  const position: Vec3 = [
    target[0] + distance * Math.sin(az) * Math.cos(el),
    target[1] + distance * Math.sin(el),
    target[2] + distance * Math.cos(az) * Math.cos(el),
  ];
  return { position, target };
};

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

const key = (at: number, pose: { position: Vec3; target: Vec3 }, easing?: EaseName): CameraKey => ({ at, ...pose, easing });
const orbitKey = (at: number, target: Vec3, distance: number, az: number, el: number): CameraKey => key(at, orbit(target, distance, az, el));

const narration = (k: VoKey): AudioCue => ({ kind: "narration", src: `audio/vo/${k}.wav`, at: voLocal(k), volume: 1, status: "planned" });
const sfx = (name: string, at: number, volume: number): AudioCue => ({ kind: "sfx", src: `audio/sfx/${name}.wav`, at, volume, status: "planned" });

// Poses-chave reaproveitadas (continuidade espacial entre cenas).
// FOV 24° ⇒ largura visível ≈ 0,24 × distância: o mapa-mesa inteiro (16 u) pede 60+,
// um plano de cena pede 12–34.
const P = {
  wideMap: orbit([0, 1.0, 0], 34, 24, 20),
  hook: orbit([0.4, 0.9, 0.4], 18, 20, 16),
  islands: orbit([0, 1.0, 0], 26, -16, 18),
  islandsWide: orbit([0, 1.1, 0], 30, -26, 20),
  message: orbit([0.6, 0.8, 0.8], 16, 34, 16),
  messageClose: orbit([0.8, 0.7, 0.6], 11, 44, 14),
  route: orbit([1.2, 0.6, 1.2], 18, 0, 26),
  routeClose: orbit([1.4, 0.5, 1.0], 12, -6, 22),
  mesh: orbit([0, 1.2, 0], 24, 40, 22),
  meshWide: orbit([0, 1.3, 0], 28, 52, 24),
  stack: orbit([0, 1.4, 0], 13, 10, 10),
  stackClose: orbit([0, 1.5, 0], 10, 16, 8),
  names: orbit([0, 1.2, 0], 15, -8, 12),
  namesClose: orbit([0, 1.3, 0], 11, -14, 10),
  web: orbit([0, 1.3, 0], 16, 22, 14),
  webClose: orbit([0, 1.4, 0], 12, 28, 12),
  cable: orbit([0, 0.4, 0], 18, -30, 24),
  cableClose: orbit([0, 0.3, 0], 13, -40, 20),
  wifi: orbit([0, 0.9, 0], 12, 44, 16),
  open: orbit([0, 1.6, 0], 26, 20, 24),
  final: orbit([0, 1.8, 0], 38, 26, 26),
  finalOut: orbit([0, 1.9, 0], 46, 32, 28),
};

export const scenes: ScenePlan[] = [
  {
    id: "scene-01-gancho",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    voKey: "s1",
    narration: "Uma mensagem sai do seu celular e chega inteira. Em 1969, a primeira viagem parou na segunda letra.",
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, P.wideMap), key(s(3.6), P.hook), key(end(0), P.hook)],
    },
    objects: [
      { id: "map", type: "mapa-mesa", visible: true },
      { id: "nodeUcla", type: "no-predio", visible: true },
      { id: "nodeSri", type: "no-predio", visible: true },
      { id: "wire", type: "cabo", visible: true, state: { start: "tentando", end: "caiu na 2ª letra" } },
      { id: "packet", type: "pacote", visible: true, state: { start: "na fila", end: "travado em LO" } },
    ],
    animations: [
      { type: "interpolate", target: "packet.travel", startFrame: -10, endFrame: 40, from: 0, to: 0.45, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "link.fail", startFrame: 45, endFrame: 80, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "camera.push", startFrame: 0, endFrame: end(0), from: 0, to: 1, easing: "linear", unit: "0-1" },
    ],
    badges: [
      { text: "COMO ISSO CHEGA INTEIRO?", variant: "warning", icon: "?", appearAt: 18, disappearAt: 120 },
      { text: "LO", subtitle: "caiu na segunda letra", variant: "negative", appearAt: 125, disappearAt: 210 },
    ],
    highlights: ["MENSAGEM", "INTEIRA", "1969", "SEGUNDA", "LETRA"],
    captions: [{ text: "Chega inteira — mas em 1969 parou na 2ª letra.", from: voLocal("s1"), to: end(0) }],
    audioCues: [narration("s1"), sfx("whoosh-soft", 0, 0.26), sfx("blip", 40, 0.2), sfx("clunk", 78, 0.24), sfx("badge", 125, 0.28)],
  },
  {
    id: "scene-02-ilhas",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    voKey: "s2",
    narration: "Computadores de marcas diferentes falavam línguas diferentes: cada rede era uma ilha fechada.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [key(0, P.hook), orbitKey(s(3.2), [0, 1.0, 0], 26, -16, 18), key(end(1), P.islandsWide)],
    },
    objects: [
      { id: "map", type: "mapa-mesa", visible: true },
      { id: "islands", type: "redes-ilha", visible: true, state: { start: "quatro ilhas", end: "ilhas isoladas" } },
      { id: "wire", type: "cabo", visible: true, state: { start: "não se tocam", end: "não se tocam" } },
      { id: "packet", type: "pacote", visible: false },
    ],
    animations: [
      { type: "interpolate", target: "islands.spread", startFrame: 20, endFrame: 150, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "islands.walls", startFrame: 80, endFrame: 170, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "CADA REDE, UMA LÍNGUA", variant: "negative", appearAt: 25, disappearAt: 150 },
      { text: "NINGUÉM SE FALA", variant: "negative", appearAt: 155, disappearAt: 215 },
    ],
    highlights: ["MARCAS", "LÍNGUAS", "REDE", "ILHA"],
    captions: [{ text: "Marcas diferentes, línguas diferentes.", from: voLocal("s2"), to: end(1) }],
    audioCues: [narration("s2"), sfx("whoosh-soft", 0, 0.24), sfx("badge", 25, 0.26), sfx("badge", 155, 0.26)],
  },
  {
    id: "scene-03-pacotes",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    voKey: "s3",
    narration: "A saída foi picar a mensagem em pacotes pequenos, cada um com o endereço de destino.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, P.islandsWide), key(s(2.4), P.message), key(end(2), P.messageClose)],
    },
    objects: [
      { id: "map", type: "mapa-mesa", visible: true },
      { id: "message", type: "bloco-mensagem", visible: true, state: { start: "inteira", end: "em 8 pacotes" } },
      { id: "packet", type: "pacotes", visible: true, state: { start: "sem etiqueta", end: "endereçados" } },
      { id: "wire", type: "cabo", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "message.split", startFrame: 25, endFrame: 90, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "packet.label", startFrame: 90, endFrame: 130, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "packet.launch", startFrame: 130, endFrame: 200, from: 0, to: 1, easing: "linear", unit: "0-1" },
    ],
    badges: [
      { text: "PACOTES DE DADOS", variant: "positive", appearAt: 30, disappearAt: 150 },
      { text: "CADA UM COM ENDEREÇO", variant: "info", appearAt: 155, disappearAt: 215 },
    ],
    highlights: ["PICAR", "PACOTES", "PEQUENOS", "ENDEREÇO", "DESTINO"],
    captions: [{ text: "Picar em pacotes, cada um com endereço.", from: voLocal("s3"), to: end(2) }],
    audioCues: [narration("s3"), sfx("clunk", 28, 0.2), sfx("blip", 95, 0.18), sfx("data", 140, 0.18)],
  },
  {
    id: "scene-04-rota",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    voKey: "s4",
    narration: "Mas quem escolhe o caminho? Um roteador olha a vizinhança e manda cada pacote pelo lado mais livre.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, P.messageClose), key(s(2.6), P.route), key(end(3), P.routeClose)],
    },
    objects: [
      { id: "map", type: "mapa-mesa", visible: true },
      { id: "router", type: "roteador", visible: true, state: { start: "apagado", end: "escolhendo rota" } },
      { id: "mesh", type: "malha-rotas", visible: true, state: { start: "só um cabo", end: "três caminhos" } },
      { id: "packet", type: "pacotes", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "router.on", startFrame: 30, endFrame: 80, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "route.pick", startFrame: 80, endFrame: 150, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "route.congest", startFrame: 100, endFrame: 170, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "QUEM ESCOLHE O CAMINHO?", variant: "warning", icon: "?", appearAt: 15, disappearAt: 85 },
      { text: "ROTEADOR", subtitle: "escolhe pelo lado mais livre", variant: "positive", appearAt: 90, disappearAt: 215 },
    ],
    highlights: ["CAMINHO", "ROTEADOR", "VIZINHANÇA", "LIVRE"],
    captions: [{ text: "Quem escolhe? O roteador.", from: voLocal("s4"), to: end(3) }],
    audioCues: [narration("s4"), sfx("badge", 15, 0.26), sfx("data", 85, 0.18), sfx("badge", 90, 0.28)],
  },
  {
    id: "scene-05-sem-centro",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    voKey: "s5",
    narration: "E se um nó cair? A rede não tem centro: cada ponto fala com os vizinhos e o pacote contorna.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, P.routeClose), key(s(2.2), P.mesh), key(end(4), P.meshWide)],
    },
    objects: [
      { id: "map", type: "mapa-mesa", visible: true },
      { id: "mesh", type: "malha-rotas", visible: true, state: { start: "completa", end: "sem centro" } },
      { id: "router", type: "roteador", visible: true },
      { id: "packet", type: "pacotes", visible: true, state: { start: "na rota", end: "contornando" } },
    ],
    animations: [
      { type: "interpolate", target: "node.drop", startFrame: 40, endFrame: 70, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "packet.detour", startFrame: 70, endFrame: 150, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "mesh.reroute", startFrame: 90, endFrame: 170, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "UM NÓ CAIU", variant: "negative", appearAt: 20, disappearAt: 85 },
      { text: "SEM CENTRO", subtitle: "cada ponto fala com os vizinhos", variant: "positive", appearAt: 90, disappearAt: 215 },
    ],
    highlights: ["CAIR", "CENTRO", "VIZINHOS", "CONTORNA"],
    captions: [{ text: "Um nó cai? O pacote contorna.", from: voLocal("s5"), to: end(4) }],
    audioCues: [narration("s5"), sfx("clunk", 55, 0.24), sfx("badge", 20, 0.24), sfx("data", 95, 0.18)],
  },
  {
    id: "scene-06-tcp-ip",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    voKey: "s6",
    narration: "Duas regras fecham o acordo: o IP dá o endereço, o TCP confere e remonta fora de ordem.",
    camera: {
      projection: "perspective",
      movement: "vertical",
      keys: [key(0, P.meshWide), key(s(2.4), P.stack), key(end(5), P.stackClose)],
    },
    objects: [
      { id: "stack", type: "pilha-camadas", visible: true, state: { start: "vazia", end: "IP + TCP no lugar" } },
      { id: "packet", type: "pacotes", visible: true, state: { start: "fora de ordem", end: "remontados" } },
      { id: "bench", type: "bancada", visible: true },
      { id: "stamp", type: "carimbo", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "stack.build", startFrame: 20, endFrame: 100, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "packet.reorder", startFrame: 90, endFrame: 160, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "spring", target: "stack.stamp", startFrame: 170, endFrame: 205, from: 0, to: 1, damping: 11, unit: "0-1" },
    ],
    badges: [
      { text: "IP + TCP", subtitle: "endereço e conferência", variant: "positive", appearAt: 25, disappearAt: 140 },
      { text: "1º JAN 1983", subtitle: "a rede inteira trocou no mesmo dia", variant: "info", appearAt: 145, disappearAt: 215 },
    ],
    highlights: ["REGRAS", "IP", "ENDEREÇO", "TCP", "ORDEM"],
    captions: [{ text: "IP dá o endereço; TCP confere e remonta.", from: voLocal("s6"), to: end(5) }],
    audioCues: [narration("s6"), sfx("badge", 25, 0.26), sfx("clunk", 175, 0.24), sfx("shimmer", 180, 0.18)],
  },
  {
    id: "scene-07-dns",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    voKey: "s7",
    narration: "Faltava o nome. Ninguém decora quatro números, então uma agenda distribuída traduz nomes em endereços: o DNS.",
    camera: {
      projection: "perspective",
      movement: "dolly-in",
      keys: [key(0, P.stackClose), key(s(2.6), P.names), key(end(6), P.namesClose)],
    },
    objects: [
      { id: "book", type: "agenda-hosts", visible: true, state: { start: "uma lista só", end: "uma ficha por nome" } },
      { id: "dns", type: "agenda-distribuida", visible: true, state: { start: "escondida", end: "traduzindo" } },
      { id: "card", type: "ficha", visible: true, state: { start: "vazia", end: "exemplo.com → 192.0.2.1" } },
    ],
    animations: [
      { type: "interpolate", target: "book.flip", startFrame: 20, endFrame: 80, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "book.explode", startFrame: 70, endFrame: 130, from: 0, to: 1, easing: "inOut", unit: "0-1" },
      { type: "interpolate", target: "dns.lookup", startFrame: 130, endFrame: 195, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [
      { text: "NINGUÉM DECORA NÚMEROS", variant: "negative", appearAt: 20, disappearAt: 120 },
      { text: "DNS", subtitle: "nome → número", variant: "positive", appearAt: 125, disappearAt: 215 },
    ],
    highlights: ["NOME", "NÚMEROS", "AGENDA", "ENDEREÇOS", "DNS"],
    captions: [{ text: "A agenda que traduz nome em número.", from: voLocal("s7"), to: end(6) }],
    audioCues: [narration("s7"), sfx("badge", 20, 0.24), sfx("shimmer", 120, 0.2), sfx("badge", 125, 0.28)],
  },
  {
    id: "scene-08-web",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    voKey: "s8",
    narration: "Em 1989, páginas com links deram rosto à rede: a web, e o primeiro clique.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, P.namesClose), key(s(2.4), P.web), key(end(7), P.webClose)],
    },
    objects: [
      { id: "web", type: "paginas", visible: true, state: { start: "painéis apagados", end: "páginas ligadas" } },
      { id: "link", type: "link", visible: true, state: { start: "apagado", end: "aceso e clicado" } },
      { id: "cursor", type: "cursor", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "web.rise", startFrame: 20, endFrame: 90, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "link.highlight", startFrame: 95, endFrame: 130, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "spring", target: "web.click", startFrame: 135, endFrame: 170, from: 0, to: 1, damping: 12, unit: "0-1" },
    ],
    badges: [
      { text: "A WEB", variant: "positive", appearAt: 25, disappearAt: 150 },
      { text: "WWW — CERN, 1989", subtitle: "páginas e links", variant: "info", appearAt: 155, disappearAt: 215 },
    ],
    highlights: ["PÁGINAS", "LINKS", "ROSTO", "WEB", "CLIQUE"],
    captions: [{ text: "Páginas com links: a web.", from: voLocal("s8"), to: end(7) }],
    audioCues: [narration("s8"), sfx("shimmer", 30, 0.22), sfx("blip", 130, 0.2), sfx("badge", 155, 0.26)],
  },
  {
    id: "scene-09-cabos",
    startFrame: sc(8).from,
    durationInFrames: sc(8).durationInFrames,
    voKey: "s9",
    narration: "Hoje, quase todo o tráfego entre continentes viaja em cabos no fundo do mar.",
    camera: {
      projection: "perspective",
      movement: "tracking",
      keys: [key(0, P.webClose), key(s(2.6), P.cable), key(end(8), P.cableClose)],
    },
    objects: [
      { id: "map", type: "mapa-mesa", visible: true },
      { id: "submarine", type: "cabo-submarino", visible: true, state: { start: "no leito", end: "aceso" } },
      { id: "ship", type: "navio-cabo", visible: true },
      { id: "packet", type: "pacotes", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "cable.grow", startFrame: 20, endFrame: 120, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "cable.glow", startFrame: 100, endFrame: 170, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "ship.track", startFrame: 30, endFrame: 200, from: 0, to: 1, easing: "linear", unit: "0-1" },
    ],
    badges: [
      { text: "CABOS SUBMARINOS", variant: "info", appearAt: 25, disappearAt: 150 },
      { text: "~99% ENTRE CONTINENTES", variant: "positive", appearAt: 155, disappearAt: 215 },
    ],
    highlights: ["HOJE", "TRÁFEGO", "CONTINENTES", "CABOS", "MAR"],
    captions: [{ text: "Quase tudo passa por cabos no fundo do mar.", from: voLocal("s9"), to: end(8) }],
    audioCues: [narration("s9"), sfx("water", 20, 0.18), sfx("badge", 25, 0.26), sfx("shimmer", 150, 0.2)],
  },
  {
    id: "scene-10-wifi",
    startFrame: sc(9).from,
    durationInFrames: sc(9).durationInFrames,
    voKey: "s10",
    narration: "O wi-fi só troca o cabo por rádio; por baixo, os mesmos pacotes e as mesmas regras.",
    camera: {
      projection: "perspective",
      movement: "orbit",
      keys: [key(0, P.cableClose), key(s(2.2), P.wifi), key(end(9), P.stackClose)],
    },
    objects: [
      { id: "wifi", type: "radio", visible: true, state: { start: "parado", end: "transmitindo" } },
      { id: "packet", type: "pacote", visible: true, state: { start: "no cabo", end: "no ar" } },
      { id: "stack", type: "pilha-camadas", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "radio.waves", startFrame: 20, endFrame: 110, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "packet.hop", startFrame: 80, endFrame: 160, from: 0, to: 1, easing: "linear", unit: "0-1" },
      { type: "interpolate", target: "stack.echo", startFrame: 140, endFrame: 200, from: 0, to: 1, easing: "out", unit: "0-1" },
    ],
    badges: [{ text: "WI-FI = OUTRO CABO", subtitle: "rádio no lugar do fio", variant: "info", appearAt: 25, disappearAt: 215 }],
    highlights: ["WI-FI", "CABO", "RÁDIO", "PACOTES", "REGRAS"],
    captions: [{ text: "Wi-fi é só outro cabo: rádio.", from: voLocal("s10"), to: end(9) }],
    audioCues: [narration("s10"), sfx("blip", 85, 0.18), sfx("badge", 25, 0.26)],
  },
  {
    id: "scene-11-sem-dono",
    startFrame: sc(10).from,
    durationInFrames: sc(10).durationInFrames,
    voKey: "s11",
    narration: "Não existe um dono nem um botão central: são acordos abertos, mantidos por quem usa a rede.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [key(0, P.stackClose), key(s(2.4), P.open), key(end(10), P.open)],
    },
    objects: [
      { id: "map", type: "mapa-mesa", visible: true },
      { id: "mesh", type: "malha-rotas", visible: true },
      { id: "center", type: "botao-central", visible: true, state: { start: "aparece", end: "se desfaz" } },
      { id: "packet", type: "pacotes", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "center.appear", startFrame: 20, endFrame: 70, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "center.vanish", startFrame: 70, endFrame: 120, from: 0, to: 1, easing: "in", unit: "0-1" },
      { type: "interpolate", target: "network.alive", startFrame: 120, endFrame: 200, from: 0, to: 1, easing: "linear", unit: "0-1" },
    ],
    badges: [
      { text: "SEM DONO, SEM BOTÃO CENTRAL", variant: "negative", appearAt: 25, disappearAt: 120 },
      { text: "ACORDOS ABERTOS", variant: "positive", appearAt: 125, disappearAt: 215 },
    ],
    highlights: ["DONO", "BOTÃO", "CENTRAL", "ACORDOS", "ABERTOS"],
    captions: [{ text: "Sem dono e sem botão central.", from: voLocal("s11"), to: end(10) }],
    audioCues: [narration("s11"), sfx("badge", 25, 0.26), sfx("whoosh-big", 70, 0.2), sfx("badge", 125, 0.28)],
  },
  {
    id: "scene-12-final",
    startFrame: sc(11).from,
    durationInFrames: sc(11).durationInFrames,
    voKey: "s12",
    narration: "Pacote, rota, TCP/IP, DNS e web: ninguém mandou, todos concordaram. É a maior máquina já construída.",
    camera: {
      projection: "perspective",
      movement: "dolly-out",
      keys: [key(0, P.open), key(s(3.4), P.final), key(end(11), P.finalOut)],
    },
    objects: [
      { id: "globe", type: "globo", visible: true },
      { id: "submarine", type: "cabo-submarino", visible: true },
      { id: "packet", type: "pacotes", visible: true },
      { id: "mesh", type: "malha-rotas", visible: true },
      { id: "stack", type: "pilha-camadas", visible: true },
      { id: "dns", type: "agenda-distribuida", visible: true },
      { id: "web", type: "paginas", visible: true },
    ],
    animations: [
      { type: "interpolate", target: "recap.packet", startFrame: 6, endFrame: 30, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "recap.route", startFrame: 30, endFrame: 54, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "recap.stack", startFrame: 54, endFrame: 78, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "recap.dns", startFrame: 78, endFrame: 102, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "recap.web", startFrame: 102, endFrame: 126, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "final.glow", startFrame: 190, endFrame: 230, from: 0, to: 1, easing: "out", unit: "0-1" },
      { type: "interpolate", target: "fade", startFrame: 206, endFrame: 225, from: 0, to: 1, easing: "in", unit: "0-1" },
    ],
    badges: [{ text: "A MAIOR MÁQUINA JÁ CONSTRUÍDA", variant: "info", appearAt: 30, disappearAt: 215, size: "large" }],
    highlights: ["PACOTE", "ROTA", "TCP/IP", "DNS", "WEB", "CONCORDARAM"],
    captions: [{ text: "Ninguém mandou: todos concordaram.", from: voLocal("s12"), to: end(11) }],
    audioCues: [narration("s12"), sfx("whoosh-big", 0, 0.3), sfx("shimmer", 110, 0.2), sfx("final", 200, 0.32)],
  },
];

// Verificação de integridade da timeline (executada ao importar): contígua, começa em 0, soma DURATION.
scenes.forEach((cur, i) => {
  const prev = scenes[i - 1];
  if (prev && prev.startFrame + prev.durationInFrames !== cur.startFrame) {
    throw new Error(`Buraco/sobreposição entre ${prev.id} e ${cur.id}`);
  }
});
const total = scenes.reduce((acc, cur) => acc + cur.durationInFrames, 0);
if (total !== DURATION || scenes[0].startFrame !== 0) {
  throw new Error(`As cenas somam ${total} frames (esperado ${DURATION})`);
}
