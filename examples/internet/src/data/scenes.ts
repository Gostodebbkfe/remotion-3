import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { FPS, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "../utils/timing";

// Roteiro do vídeo como dados: as 12 cenas de "Como nasceu a internet", com câmera,
// objetos visíveis, trilhas de animação, badges, palavras-chave da legenda e áudio.
// Frames de animações, badges, câmera e efeitos são LOCAIS à cena; startFrame é global.
// Os cortes vêm de utils/timing.ts (derivados da duração real da narração).

export type BadgeVariant = "positive" | "negative" | "info" | "warning";

export type CameraPreset = {
  position: Vec3;
  target: Vec3;
  zoom: number;
  movement: "dolly-in" | "dolly-out" | "vertical" | "orbit" | "tracking" | "split";
};

export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };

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

export type SfxCue = { src: string; at: number; volume: number };

export type SceneConfig = {
  id: string;
  startFrame: number;
  durationInFrames: number;
  narration: string;
  camera: CameraPreset;
  cameraKeys: CameraKey[];
  visibleObjects: string[];
  animations: TrackAnimation[];
  badges: SceneBadge[];
  highlights: string[];
  audio: { voKey: VoKey; narrationSrc: string; narrationAt: number; sfx: SfxCue[] };
};

const key = (at: number, pose: { position: Vec3; target: Vec3 }, easing?: EaseName): CameraKey => ({ at, ...pose, easing });
const preset = (k: CameraKey, movement: CameraPreset["movement"]): CameraPreset => ({ position: k.position, target: k.target, zoom: k.zoom ?? 1, movement });

const W = wordLocal;
const sc = (i: number) => SCENE_FRAMES[i];
const end = (i: number) => SCENE_FRAMES[i].durationInFrames;
const vo = (k: VoKey) => ({ voKey: k, narrationSrc: `audio/vo/${k}.wav`, narrationAt: voLocal(k) });

const WORLD = ["board", "nodes"];

/** Poses-chave reaproveitadas. FOV 24° ⇒ largura visível ≈ 0,24 × distância. */
const P = {
  wideMap: orbit([0, 1.0, 0], 31, 26, 34),
  hook: orbit([-3.6, 0.9, 1.5], 12.5, 18, 26),
  hookWide: orbit([-3.5, 0.9, 1.4], 17, 24, 32),
  islands: orbit([-3.0, 0.9, 1.0], 21, -14, 32),
  islandsWide: orbit([-2.6, 1.0, 0.9], 24, -24, 38),
  message: orbit([-2.9, 1.1, 0.9], 14, 30, 26),
  messageClose: orbit([-2.9, 1.25, 0.95], 12, 36, 24),
  route: orbit([0.3, 0.9, 0.8], 17, 4, 34),
  routeClose: orbit([0.2, 0.85, 0.7], 13, -6, 30),
  mesh: orbit([-1.0, 1.0, 0.4], 21, 34, 36),
  meshWide: orbit([-0.8, 1.2, 0.2], 26, 46, 42),
  stack: orbit([0, 1.6, 0.2], 14, 14, 20),
  stackClose: orbit([0, 1.7, 0.2], 11, 18, 16),
  names: orbit([0, 0.7, 0.3], 12, -12, 26),
  namesClose: orbit([0, 0.85, 0.3], 9.5, -18, 22),
  pages: orbit([0, 1.4, 0], 15, 24, 18),
  pagesClose: orbit([0, 1.5, 0], 12, 30, 15),
  cable: orbit([0, 0.4, -1.4], 18, -26, 34),
  cableClose: orbit([0, 0.4, -1.4], 13.5, -32, 28),
  wifi: orbit([0, 1.0, 0.4], 12, 42, 22),
  open: orbit([0, 0.7, 0], 22, 20, 36),
  globe: orbit([0, 2.6, 0], 18, 22, 20),
  final: orbit([0, 2.6, 0], 30, 26, 24),
  finalOut: orbit([0, 2.7, 0], 37, 32, 28),
};

export const scenes: SceneConfig[] = [
  {
    id: "scene-01-gancho",
    startFrame: sc(0).from,
    durationInFrames: sc(0).durationInFrames,
    narration: "Uma mensagem sai do seu celular e chega inteira. Em 1969, a primeira viagem parou na segunda letra.",
    camera: preset(key(0, P.wideMap), "dolly-in"),
    cameraKeys: [key(0, P.wideMap), key(W("s1", 9), P.hookWide), key(end(0), P.hook)],
    visibleObjects: [...WORLD, "wires", "packets", "packetLabel"],
    animations: [
      { type: "interpolate", target: "nodes.count", startFrame: 0, endFrame: 1, from: 2, to: 2, easing: "linear" },
      { type: "interpolate", target: "wires.count", startFrame: 0, endFrame: 1, from: 1, to: 1, easing: "linear" },
      { type: "interpolate", target: "packet.travel", startFrame: 0, endFrame: W("s1", 13), from: 0, to: 0.86, easing: "linear" },
      { type: "interpolate", target: "link.fail", startFrame: W("s1", 13), endFrame: W("s1", 15) + 8, from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "COMO ISSO CHEGA INTEIRO?", variant: "warning", icon: "?", appearAt: 16, disappearAt: W("s1", 12) },
      { text: "LO", subtitle: "caiu na segunda letra", variant: "negative", appearAt: W("s1", 13) + 4, disappearAt: end(0) - 8 },
    ],
    highlights: ["MENSAGEM", "INTEIRA", "1969", "SEGUNDA", "LETRA"],
    audio: {
      ...vo("s1"),
      sfx: [
        { src: "whoosh-soft", at: 0, volume: 0.26 },
        { src: "tick", at: 40, volume: 0.16 },
        { src: "clunk", at: W("s1", 13) + 6, volume: 0.22 },
        { src: "badge", at: W("s1", 13) + 4, volume: 0.26 },
      ],
    },
  },
  {
    id: "scene-02-ilhas",
    startFrame: sc(1).from,
    durationInFrames: sc(1).durationInFrames,
    narration: "Computadores de marcas diferentes falavam línguas diferentes: cada rede era uma ilha fechada.",
    camera: preset(key(0, P.hook), "dolly-out"),
    cameraKeys: [key(0, P.hook), key(W("s2", 6), P.islands), key(end(1), P.islandsWide)],
    visibleObjects: [...WORLD, "islands"],
    animations: [
      { type: "interpolate", target: "nodes.count", startFrame: 0, endFrame: 1, from: 4, to: 4, easing: "linear" },
      { type: "interpolate", target: "wires.count", startFrame: 0, endFrame: 1, from: 0, to: 0, easing: "linear" },
      { type: "interpolate", target: "islands.spread", startFrame: 10, endFrame: 90, from: 0, to: 1, easing: "inOut" },
      { type: "interpolate", target: "islands.walls", startFrame: 55, endFrame: 125, from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "CADA REDE, UMA LÍNGUA", variant: "negative", appearAt: W("s2", 2), disappearAt: W("s2", 9) },
      { text: "NINGUÉM SE FALA", variant: "negative", appearAt: W("s2", 9), disappearAt: end(1) - 8 },
    ],
    highlights: ["MARCAS", "LÍNGUAS", "REDE", "ILHA"],
    audio: {
      ...vo("s2"),
      sfx: [
        { src: "whoosh-soft", at: 0, volume: 0.24 },
        { src: "badge", at: W("s2", 2), volume: 0.26 },
        { src: "buzz", at: W("s2", 9), volume: 0.16 },
        { src: "badge", at: W("s2", 9), volume: 0.24 },
      ],
    },
  },
  {
    id: "scene-03-pacotes",
    startFrame: sc(2).from,
    durationInFrames: sc(2).durationInFrames,
    narration: "A saída foi picar a mensagem em pacotes pequenos, cada um com o endereço de destino.",
    camera: preset(key(0, P.islandsWide), "orbit"),
    cameraKeys: [key(0, P.islandsWide), key(W("s3", 5), P.message), key(end(2), P.messageClose)],
    visibleObjects: [...WORLD, "wires", "message", "packets", "packetLabel"],
    animations: [
      { type: "interpolate", target: "nodes.count", startFrame: 0, endFrame: 1, from: 4, to: 4, easing: "linear" },
      { type: "interpolate", target: "wires.count", startFrame: 0, endFrame: 1, from: 1, to: 1, easing: "linear" },
      { type: "interpolate", target: "islands.spread", startFrame: 0, endFrame: 1, from: 1, to: 1, easing: "linear" },
      { type: "interpolate", target: "islands.walls", startFrame: 0, endFrame: 1, from: 1, to: 1, easing: "linear" },
      { type: "interpolate", target: "message.split", startFrame: W("s3", 3), endFrame: W("s3", 9), from: 0, to: 1, easing: "inOut" },
      { type: "interpolate", target: "packet.label", startFrame: W("s3", 9), endFrame: W("s3", 13) + 6, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "packet.launch", startFrame: W("s3", 13) + 6, endFrame: end(2), from: 0, to: 1, easing: "linear" },
    ],
    badges: [
      { text: "PACOTES DE DADOS", variant: "positive", appearAt: W("s3", 3), disappearAt: W("s3", 12) },
      { text: "CADA UM COM ENDEREÇO", variant: "info", appearAt: W("s3", 12), disappearAt: end(2) - 8 },
    ],
    highlights: ["PICAR", "PACOTES", "PEQUENOS", "ENDEREÇO", "DESTINO"],
    audio: {
      ...vo("s3"),
      sfx: [
        { src: "clunk", at: W("s3", 3), volume: 0.2 },
        { src: "tick", at: W("s3", 10), volume: 0.16 },
        { src: "pop-high", at: W("s3", 14), volume: 0.18 },
      ],
    },
  },
  {
    id: "scene-04-rota",
    startFrame: sc(3).from,
    durationInFrames: sc(3).durationInFrames,
    narration: "Mas quem escolhe o caminho? Um roteador olha a vizinhança e manda cada pacote pelo lado mais livre.",
    camera: preset(key(0, P.messageClose), "orbit"),
    cameraKeys: [key(0, P.messageClose), key(W("s4", 5), P.route), key(end(3), P.routeClose)],
    visibleObjects: [...WORLD, "wires", "packets", "router", "packetLabel"],
    animations: [
      { type: "interpolate", target: "nodes.count", startFrame: 0, endFrame: 1, from: 9, to: 9, easing: "linear" },
      { type: "interpolate", target: "wires.count", startFrame: 0, endFrame: 40, from: 1, to: 6, easing: "out" },
      { type: "interpolate", target: "router.on", startFrame: W("s4", 4), endFrame: W("s4", 7), from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "route.pick", startFrame: W("s4", 7), endFrame: W("s4", 13), from: 0, to: 1, easing: "linear" },
      { type: "interpolate", target: "route.congest", startFrame: W("s4", 9), endFrame: W("s4", 14), from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "QUEM ESCOLHE O CAMINHO?", variant: "warning", icon: "?", appearAt: 12, disappearAt: W("s4", 6) },
      { text: "ROTEADOR", subtitle: "escolhe pelo lado mais livre", variant: "positive", appearAt: W("s4", 6), disappearAt: end(3) - 8 },
    ],
    highlights: ["CAMINHO", "ROTEADOR", "VIZINHANÇA", "LIVRE"],
    audio: {
      ...vo("s4"),
      sfx: [
        { src: "badge", at: 12, volume: 0.24 },
        { src: "pop-high", at: W("s4", 6), volume: 0.2 },
        { src: "tick", at: W("s4", 9), volume: 0.16 },
      ],
    },
  },
  {
    id: "scene-05-sem-centro",
    startFrame: sc(4).from,
    durationInFrames: sc(4).durationInFrames,
    narration: "E se um nó cair? A rede não tem centro: cada ponto fala com os vizinhos e o pacote contorna.",
    camera: preset(key(0, P.routeClose), "orbit"),
    cameraKeys: [key(0, P.routeClose), key(W("s5", 4), P.mesh), key(end(4), P.meshWide)],
    visibleObjects: [...WORLD, "wires", "packets", "router", "packetLabel"],
    animations: [
      { type: "interpolate", target: "nodes.count", startFrame: 0, endFrame: 1, from: 9, to: 9, easing: "linear" },
      { type: "interpolate", target: "wires.count", startFrame: 0, endFrame: 1, from: 9, to: 9, easing: "linear" },
      { type: "interpolate", target: "router.on", startFrame: 0, endFrame: 1, from: 1, to: 1, easing: "linear" },
      { type: "interpolate", target: "node.drop", startFrame: W("s5", 3), endFrame: W("s5", 5), from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "packet.detour", startFrame: W("s5", 5), endFrame: W("s5", 11), from: 0, to: 1, easing: "linear" },
      { type: "interpolate", target: "mesh.reroute", startFrame: W("s5", 7), endFrame: W("s5", 13), from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "UM NÓ CAIU", variant: "negative", appearAt: W("s5", 2), disappearAt: W("s5", 6) },
      { text: "SEM CENTRO", subtitle: "cada ponto fala com os vizinhos", variant: "positive", appearAt: W("s5", 6), disappearAt: end(4) - 8 },
    ],
    highlights: ["CAIR", "CENTRO", "VIZINHOS", "CONTORNA"],
    audio: {
      ...vo("s5"),
      sfx: [
        { src: "clunk", at: W("s5", 4), volume: 0.22 },
        { src: "badge", at: W("s5", 2), volume: 0.24 },
        { src: "tick", at: W("s5", 7), volume: 0.16 },
      ],
    },
  },
  {
    id: "scene-06-tcp-ip",
    startFrame: sc(5).from,
    durationInFrames: sc(5).durationInFrames,
    narration: "Duas regras fecham o acordo: o IP dá o endereço, o TCP confere e remonta fora de ordem.",
    camera: preset(key(0, P.meshWide), "vertical"),
    cameraKeys: [key(0, P.meshWide), key(W("s6", 4), P.stack), key(end(5), P.stackClose)],
    visibleObjects: ["board", "stack", "bench", "packets"],
    animations: [
      { type: "interpolate", target: "stack.build", startFrame: W("s6", 2), endFrame: W("s6", 8), from: 0, to: 1, easing: "inOut" },
      { type: "interpolate", target: "packet.reorder", startFrame: W("s6", 7), endFrame: W("s6", 12), from: 0, to: 1, easing: "inOut" },
      { type: "spring", target: "stack.stamp", startFrame: W("s6", 13), endFrame: W("s6", 15) + 6, from: 0, to: 1, damping: 11 },
    ],
    badges: [
      { text: "IP + TCP", subtitle: "endereço e conferência", variant: "positive", appearAt: W("s6", 1), disappearAt: W("s6", 9) },
      { text: "1º JAN 1983", subtitle: "a rede inteira trocou no mesmo dia", variant: "info", appearAt: W("s6", 9), disappearAt: end(5) - 8 },
    ],
    highlights: ["REGRAS", "IP", "ENDEREÇO", "TCP", "ORDEM"],
    audio: {
      ...vo("s6"),
      sfx: [
        { src: "badge", at: W("s6", 1), volume: 0.24 },
        { src: "clunk", at: W("s6", 13), volume: 0.22 },
        { src: "shimmer", at: W("s6", 14), volume: 0.16 },
      ],
    },
  },
  {
    id: "scene-07-dns",
    startFrame: sc(6).from,
    durationInFrames: sc(6).durationInFrames,
    narration: "Faltava o nome. Ninguém decora quatro números, então uma agenda distribuída traduz nomes em endereços: o DNS.",
    camera: preset(key(0, P.stackClose), "dolly-in"),
    cameraKeys: [key(0, P.stackClose), key(W("s7", 5), P.names), key(end(6), P.namesClose)],
    visibleObjects: ["board", "book", "cards"],
    animations: [
      { type: "interpolate", target: "book.flip", startFrame: W("s7", 2), endFrame: W("s7", 6), from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "book.explode", startFrame: W("s7", 5), endFrame: W("s7", 9), from: 0, to: 1, easing: "inOut" },
      { type: "interpolate", target: "dns.lookup", startFrame: W("s7", 10), endFrame: W("s7", 14), from: 0, to: 1, easing: "out" },
    ],
    badges: [
      { text: "NINGUÉM DECORA NÚMEROS", variant: "negative", appearAt: W("s7", 2), disappearAt: W("s7", 8) },
      { text: "DNS", subtitle: "nome → número", variant: "positive", appearAt: W("s7", 8), disappearAt: end(6) - 8 },
    ],
    highlights: ["NOME", "NÚMEROS", "AGENDA", "ENDEREÇOS", "DNS"],
    audio: {
      ...vo("s7"),
      sfx: [
        { src: "badge", at: W("s7", 2), volume: 0.24 },
        { src: "shimmer", at: W("s7", 8), volume: 0.18 },
        { src: "badge", at: W("s7", 8), volume: 0.26 },
      ],
    },
  },
  {
    id: "scene-08-web",
    startFrame: sc(7).from,
    durationInFrames: sc(7).durationInFrames,
    narration: "Em 1989, páginas com links deram rosto à rede: a web, e o primeiro clique.",
    camera: preset(key(0, P.namesClose), "orbit"),
    cameraKeys: [key(0, P.namesClose), key(W("s8", 4), P.pages), key(end(7), P.pagesClose)],
    visibleObjects: ["board", "pages", "link", "cursor"],
    animations: [
      { type: "interpolate", target: "web.rise", startFrame: W("s8", 2), endFrame: W("s8", 7), from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "link.highlight", startFrame: W("s8", 7), endFrame: W("s8", 10), from: 0, to: 1, easing: "out" },
      { type: "spring", target: "web.click", startFrame: W("s8", 10), endFrame: W("s8", 13), from: 0, to: 1, damping: 12 },
    ],
    badges: [
      { text: "A WEB", variant: "positive", appearAt: W("s8", 2), disappearAt: W("s8", 9) },
      { text: "WWW — CERN, 1989", subtitle: "páginas e links", variant: "info", appearAt: W("s8", 9), disappearAt: end(7) - 8 },
    ],
    highlights: ["PÁGINAS", "LINKS", "ROSTO", "WEB", "CLIQUE"],
    audio: {
      ...vo("s8"),
      sfx: [
        { src: "shimmer", at: W("s8", 2), volume: 0.2 },
        { src: "click", at: W("s8", 10), volume: 0.24 },
        { src: "badge", at: W("s8", 9), volume: 0.24 },
      ],
    },
  },
  {
    id: "scene-09-cabos",
    startFrame: sc(8).from,
    durationInFrames: sc(8).durationInFrames,
    narration: "Hoje, quase todo o tráfego entre continentes viaja em cabos no fundo do mar.",
    camera: preset(key(0, P.pagesClose), "tracking"),
    cameraKeys: [key(0, P.pagesClose), key(W("s9", 4), P.cable), key(end(8), P.cableClose)],
    visibleObjects: ["board", "cable", "ship", "packets"],
    animations: [
      { type: "interpolate", target: "cable.grow", startFrame: W("s9", 2), endFrame: W("s9", 7), from: 0, to: 1, easing: "linear" },
      { type: "interpolate", target: "cable.glow", startFrame: W("s9", 6), endFrame: W("s9", 11), from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "ship.track", startFrame: W("s9", 2), endFrame: end(8), from: 0, to: 1, easing: "linear" },
    ],
    badges: [
      { text: "CABOS SUBMARINOS", variant: "info", appearAt: W("s9", 2), disappearAt: W("s9", 9) },
      { text: "~99% ENTRE CONTINENTES", variant: "positive", appearAt: W("s9", 9), disappearAt: end(8) - 8 },
    ],
    highlights: ["HOJE", "TRÁFEGO", "CONTINENTES", "CABOS", "MAR"],
    audio: {
      ...vo("s9"),
      sfx: [
        { src: "flow", at: W("s9", 2), volume: 0.18 },
        { src: "badge", at: W("s9", 2), volume: 0.24 },
        { src: "shimmer", at: W("s9", 8), volume: 0.18 },
      ],
    },
  },
  {
    id: "scene-10-wifi",
    startFrame: sc(9).from,
    durationInFrames: sc(9).durationInFrames,
    narration: "O wi-fi só troca o cabo por rádio; por baixo, os mesmos pacotes e as mesmas regras.",
    camera: preset(key(0, P.cableClose), "orbit"),
    cameraKeys: [key(0, P.cableClose), key(W("s10", 4), P.wifi), key(end(9), P.stackClose)],
    visibleObjects: ["board", "phone", "wifi", "packets", "stack"],
    animations: [
      { type: "interpolate", target: "radio.waves", startFrame: W("s10", 2), endFrame: W("s10", 8), from: 0, to: 1, easing: "linear" },
      { type: "interpolate", target: "packet.hop", startFrame: W("s10", 6), endFrame: W("s10", 12), from: 0, to: 1, easing: "linear" },
      { type: "interpolate", target: "stack.echo", startFrame: W("s10", 11), endFrame: W("s10", 15), from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "stack.build", startFrame: 0, endFrame: 1, from: 1, to: 1, easing: "linear" },
      { type: "interpolate", target: "stack.stamp", startFrame: 0, endFrame: 1, from: 1, to: 1, easing: "linear" },
    ],
    badges: [{ text: "WI-FI = OUTRO CABO", subtitle: "rádio no lugar do fio", variant: "info", appearAt: W("s10", 2), disappearAt: end(9) - 8 }],
    highlights: ["WI-FI", "CABO", "RÁDIO", "PACOTES", "REGRAS"],
    audio: {
      ...vo("s10"),
      sfx: [
        { src: "badge", at: W("s10", 2), volume: 0.24 },
        { src: "pop-high", at: W("s10", 7), volume: 0.16 },
      ],
    },
  },
  {
    id: "scene-11-sem-dono",
    startFrame: sc(10).from,
    durationInFrames: sc(10).durationInFrames,
    narration: "Não existe um dono nem um botão central: são acordos abertos, mantidos por quem usa a rede.",
    camera: preset(key(0, P.stackClose), "dolly-out"),
    cameraKeys: [key(0, P.stackClose), key(W("s11", 5), P.open), key(end(10), P.open)],
    visibleObjects: [...WORLD, "wires", "packets", "center", "router"],
    animations: [
      { type: "interpolate", target: "nodes.count", startFrame: 0, endFrame: 1, from: 9, to: 9, easing: "linear" },
      { type: "interpolate", target: "wires.count", startFrame: 0, endFrame: 1, from: 9, to: 9, easing: "linear" },
      { type: "interpolate", target: "router.on", startFrame: 0, endFrame: 1, from: 1, to: 1, easing: "linear" },
      { type: "interpolate", target: "center.appear", startFrame: W("s11", 2), endFrame: W("s11", 5), from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "center.vanish", startFrame: W("s11", 5), endFrame: W("s11", 8), from: 0, to: 1, easing: "in" },
      { type: "interpolate", target: "network.alive", startFrame: W("s11", 8), endFrame: W("s11", 13), from: 0, to: 1, easing: "linear" },
    ],
    badges: [
      { text: "SEM DONO, SEM BOTÃO CENTRAL", variant: "negative", appearAt: W("s11", 2), disappearAt: W("s11", 8) },
      { text: "ACORDOS ABERTOS", variant: "positive", appearAt: W("s11", 8), disappearAt: end(10) - 8 },
    ],
    highlights: ["DONO", "BOTÃO", "CENTRAL", "ACORDOS", "ABERTOS"],
    audio: {
      ...vo("s11"),
      sfx: [
        { src: "badge", at: W("s11", 2), volume: 0.24 },
        { src: "whoosh-big", at: W("s11", 6), volume: 0.2 },
        { src: "badge", at: W("s11", 8), volume: 0.26 },
      ],
    },
  },
  {
    id: "scene-12-final",
    startFrame: sc(11).from,
    durationInFrames: sc(11).durationInFrames,
    narration: "Pacote, rota, TCP/IP, DNS e web: ninguém mandou, todos concordaram. É a maior máquina já construída.",
    camera: preset(key(0, P.open), "dolly-out"),
    cameraKeys: [key(0, P.open), key(W("s12", 6), P.globe), key(W("s12", 12), P.final), key(end(11) - 3, P.finalOut)],
    visibleObjects: ["board", "globe", "recap"],
    animations: [
      { type: "interpolate", target: "recap.packet", startFrame: W("s12", 0), endFrame: W("s12", 1) + 6, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "recap.route", startFrame: W("s12", 1) + 6, endFrame: W("s12", 2) + 6, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "recap.stack", startFrame: W("s12", 2) + 6, endFrame: W("s12", 4), from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "recap.dns", startFrame: W("s12", 4), endFrame: W("s12", 6), from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "recap.web", startFrame: W("s12", 6), endFrame: W("s12", 8), from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "final.glow", startFrame: W("s12", 13), endFrame: W("s12", 16) + 10, from: 0, to: 1, easing: "out" },
      { type: "interpolate", target: "fade", startFrame: end(11) - 44, endFrame: end(11) - 8, from: 0, to: 1, easing: "in" },
    ],
    badges: [{ text: "MAIOR MÁQUINA DO MUNDO", variant: "info", appearAt: W("s12", 12), disappearAt: end(11) - 74, size: "large" }],
    highlights: ["PACOTE", "ROTA", "TCP/IP", "DNS", "WEB", "CONCORDARAM"],
    audio: {
      ...vo("s12"),
      sfx: [
        { src: "whoosh-big", at: 0, volume: 0.28 },
        { src: "shimmer", at: W("s12", 7), volume: 0.2 },
        { src: "final", at: W("s12", 14), volume: 0.3 },
      ],
    },
  },
];

/** Cena que contém o frame global. */
export const sceneAt = (frame: number) =>
  scenes.find((sc) => frame >= sc.startFrame && frame < sc.startFrame + sc.durationInFrames) ?? scenes[scenes.length - 1];

/** Arrays de uma cena só (estáveis, para o cache interno de evaluateTrack). */
const SOLO = scenes.map((sc) => [sc]);

/** Valor de uma trilha (ex.: "packet.travel") no frame global, DENTRO da cena atual.
 *
 *  Avaliar só a cena atual evita o vazamento entre cortes: uma trilha que terminou em 1
 *  na cena 1 (o pacote que falhou) continuava valendo 1 na cena 3 e o cubo vermelho de
 *  erro aparecia no meio do plano dos pacotes. Cada cena declara o estado que quer ver. */
export const track = (target: string, frame: number, fallback = 0) => {
  const i = Math.max(0, scenes.indexOf(sceneAt(frame)));
  return evaluateTrack(SOLO[i], target, frame, FPS, fallback);
};

/** Visibilidade de um objeto no frame (a partir de visibleObjects das cenas). */
export const isVisible = (name: string, frame: number) =>
  scenes.some((sc) => frame >= sc.startFrame && frame < sc.startFrame + sc.durationInFrames && sc.visibleObjects.includes(name));
