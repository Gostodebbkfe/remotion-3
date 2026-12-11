#!/usr/bin/env python3
"""Gera scene-plan.ts do vídeo 9 (Machu Picchu). Fonte da verdade: este arquivo.
Fluxo: python3 scripts/gen-plan-machu.py && python3 scripts/validate_plan.py && python3 scripts/sync-plan.py
Mundo (1 u3d = 1 m): x = leste, z = sul, y = cima; y = 0 no platô do sítio (2.430 m reais), rio Urubamba a y -450.
Crista N-S: Huayna Picchu ao norte (z -260, +260), montanha Machu ao sul (z +420, +620). Setor urbano x -90..90 /
z -110..70; praça central x -18..18; Intihuatana (-45,-95); Templo do Sol (45,-70); pedreira (70..120, -60..10);
terraços agrícolas z 70..230 (sul) e z -230..-110 (norte); nascente (-10, +80, +260); canal desce por x -20 até a
escadaria de 16 fontes (x -25, z +50..-70). orbit(alvo, dist, az, elev): az 0 = câmera ao SUL olhando p/ norte."""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
VO = json.loads((ROOT / "src" / "data" / "vo.json").read_text(encoding="utf-8"))

header = '''// scene-plan.ts — vídeo 9 (Machu Picchu, roteiro v4 de 2026-12-10 (mitos vs. engenharia)). Gere com scripts/gen-plan-machu.py.
import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "./src/utils/animation";
import { FPS, HEIGHT, WIDTH, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "./src/utils/timing";
import { QUARRY, SPRING } from "./src/components/siteConstants";

export type VideoConfig = { width: number; height: number; fps: number; durationInFrames: number; theme: string; language: string };
export const VIDEO: VideoConfig = { width: WIDTH, height: HEIGHT, fps: FPS, durationInFrames: 90 * FPS, theme: "low-poly-3d", language: "pt-BR" };

/** Valores espelhados em utils/timing.ts. */
export const TIMING_PLAN = {
  seconds: 90,
  voKeys: ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"] as const,
  plannedSeconds: [11.4, 9.2, 10, 11.5, 11, 10.1, 11, 11.6],
  firstVo: 0.45,
  lead: 0.25,
  gaps: [0.45, 0.45, 0.45, 0.45, 0.45, 0.45, 0.45],
};

export type BadgeVariant = "positive" | "negative" | "info" | "warning";
export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };
export type CameraPlan = { projection: "perspective" | "orthographic"; movement: string; keys: CameraKey[] };
export type SceneObject = { id: string; type: string; visible: boolean; state?: { start: string; end: string } };
export type SceneBadge = { text: string; variant: BadgeVariant; appearAt: number; disappearAt?: number; subtitle?: string; slot?: "center" | "left" | "right"; icon?: "?"; size?: "normal" | "large" };
export type CaptionBlock = { text: string; from: number; to: number };
export type AudioCue = { kind: "narration" | "sfx"; src: string; at: number; volume: number; status: "planned" | "ready" };
export type ScenePlan = {
  id: string; startFrame: number; durationInFrames: number; voKey: VoKey; narration: string;
  camera: CameraPlan; objects: SceneObject[]; animations: TrackAnimation[]; badges: SceneBadge[];
  highlights: string[]; captions: CaptionBlock[]; audioCues: AudioCue[];
};

const sc = (i: number) => SCENE_FRAMES[i];
const end = (i: number) => SCENE_FRAMES[i].durationInFrames;
const W = wordLocal;
const Wp = (k: VoKey, i: number, d: number) => W(k, i) + d;
const key = (at: number, pose: { position: Vec3; target: Vec3 }, easing?: EaseName): CameraKey => ({ at, ...pose, easing });
const narration = (k: VoKey, status: AudioCue["status"]): AudioCue => ({ kind: "narration", src: `audio/vo/${k}.wav`, at: voLocal(k), volume: 1, status });
const sfx = (name: string, at: number, volume: number): AudioCue => ({ kind: "sfx", src: `audio/sfx/${name}.wav`, at, volume, status: "planned" });
const lin = (target: string, startFrame: number, endFrame: number, from: number, to: number, easing: EaseName = "linear"): TrackAnimation =>
  ({ type: "interpolate", target, startFrame, endFrame, from, to, easing, unit: "0-1" });

/** Objetos nomeados do mundo (ids usados pelo motor em src/components/). */
const OBJ = {
  ridge: { id: "ridge", type: "terrain", visible: true },
  river: { id: "river", type: "water", visible: true },
  mist: { id: "mist", type: "atmosphere", visible: true },
  faults: { id: "faults", type: "overlay", visible: true },
  route: { id: "route", type: "overlay", visible: true },
  city: { id: "city", type: "buildings", visible: true },
  roofs: { id: "roofs", type: "buildings", visible: true },
  underground: { id: "underground", type: "cutaway", visible: true },
  terraces: { id: "terraces", type: "terrain", visible: true },
  quarry: { id: "quarry", type: "terrain", visible: true },
  water: { id: "water", type: "water", visible: true },
  forest: { id: "forest", type: "vegetation", visible: true },
  people: { id: "people", type: "figures", visible: true },
  rain: { id: "rain", type: "atmosphere", visible: true },
};
'''

# ---------------------------------------------------------------- poses
poses = '''
/** Poses compartilhadas (a última chave de uma cena = primeira da seguinte). v4: cada cena termina num
    "turn" de maquete (pose T = mesmo alvo/dist/elev, az +30..40 graus) — o diorama gira devagar sob a narração.
    Arco de luz: sun.low 1 (amanhecer) no s1, dia claro no meio, storm no s7, sun.low 1 (crepúsculo) no s8. */
const P = {
  hookWide: orbit([0, 14, -15], 300, 75, 13),      // close do monumento construído (gancho)
  hookWideT: orbit([0, 14, -15], 300, 45, 13),     // turn do gancho (az 75 -> 45, sem cruzar a pedreira)
  ridgeHighT: orbit([0, 40, 0], 760, 290, 20),    // turn leve do wide da crista (fundo do diagrama de subida da s2)
  ridgeHigh: orbit([0, 40, 0], 760, 270, 20),      // alto e afastado: a crista inteira
  cityFull: orbit([0, 26, -20], 200, 300, 16),     // a cidade completa, do noroeste, CLOSE
  cityFullT: orbit([0, 26, -20], 200, 335, 16),    // turn da cidade (NNO)
  quarryClose: { ...orbit([QUARRY[0], 6, QUARRY[1]], 110, 40, 22), zoom: 0.85 },   // a pedreira inteira, do sudeste
  quarryCloseT: { ...orbit([QUARRY[0], 6, QUARRY[1]], 110, 75, 22), zoom: 0.85 },  // turn da pedreira
  cutEast: orbit([80, -6, -20], 160, 60, 10),      // testemunho do subsolo, do leste, CLOSE
  cutEastT: orbit([80, -6, -20], 160, 55, 10),     // turn do corte (mantém o corte no quadro)
  terrSide: { ...orbit([0, -10, 160], 165, 350, 24), zoom: 0.72 },   // escadaria de terraços + cidade ao fundo
  terrSideT: { ...orbit([0, -10, 160], 170, 6, 22), zoom: 0.72 },     // turn dos terraços
  wallClose: orbit([-40, 4, -55], 42, 25, 10),     // close de um muro urbano
  wallCloseT: orbit([-40, 4, -55], 42, 45, 10),    // turn do muro (DEPOIS do sismo)
  springView: { ...orbit([SPRING[0] - 6, 48, SPRING[2] - 65], 130, 15, 16), zoom: 0.8 },   // CLOSE: nascente + canal descendo
  springViewT: { ...orbit([SPRING[0] - 6, 48, SPRING[2] - 65], 130, 340, 16), zoom: 0.8 }, // turn acompanhando o canal
  fountClose: { ...orbit([-25, 1, -10], 40, 5, 16), zoom: 0.75 },  // a escadaria de fontes em close
  todayWide: orbit([0, 24, -10], 240, 275, 14),    // cartão final, CLOSE
  todayWideT: orbit([0, 24, -10], 240, 310, 14),   // turn do crepúsculo
  ghostCut: orbit([95, 2, -20], 190, 62, 12),      // vista explodida CLOSE: o que há debaixo das pedras
  trailClose: { ...orbit([262, -86, 25], 85, 340, 30), zoom: 0.85 },  // etapa 1: vão do rio: a coluna de cargueiros na trilha
  trailMid: { ...orbit([248, -76, 15], 90, 340, 30), zoom: 0.9 },      // deriva subindo com a coluna
  slopeHigh: { ...orbit([40, -20, 60], 150, 350, 32), zoom: 0.8 },    // ponte haul->terraços: encosta + terraços, sem quadro vazio
  haulClose: { ...orbit([150, -20, 10], 110, 355, 26), zoom: 0.85 },  // etapa 3: arrasto/rampa no terço alto da encosta
  terrClose: { ...orbit([0, -10, 160], 170, 6, 22), zoom: 0.72 },     // etapa 4: escadaria de terraços + cidade no topo
  cityClose: { ...orbit([45, 4, -70], 40, 200, 8), zoom: 0.85 },      // etapa 5: a cidade nascendo no topo, eixo do templo
};
'''

titles = ["1 · mitos", "2 · mãos humanas", "3 · subsolo", "4 · terraços", "5 · encaixe", "6 · água", "7 · floresta", "8 · verdade"]
ids = ["01-gancho", "02-pachacuti", "03-subsolo", "04-terracos", "05-pedras", "06-agua", "07-abandono", "08-hoje"]
movements = ["orbit", "dolly-in", "tracking", "orbit", "orbit", "tracking", "dolly-out", "orbit"]

cams = [
    # s1: hold no monumento construído; turn lento de maquete enquanto os mitos desfilam
    'key(0, P.hookWide), key(%s, P.hookWide, "linear"), key(%s, P.hookWideT, "linear"), key(end(0) - 1, P.hookWideT, "linear")'
    % ('W("s1", 4)', 'W("s1", 14)'),
    # s2: desce p/ cityFull quando Pachacuti chega; entra na pedreira em "a pedreira fica aqui mesmo" + turn
    'key(0, P.hookWideT), key(%s, P.trailClose, "inOut"), key(%s, P.trailMid, "inOut"), key(%s, P.trailMid, "linear"), key(%s, P.quarryClose, "inOut"), key(%s, P.haulClose, "inOut"), key(%s, P.slopeHigh, "inOut"), key(%s, P.terrClose, "inOut"), key(end(1) - 1, P.terrClose, "linear")'
    % ('W("s2", 6)', 'W("s2", 16)', 'W("s2", 22)', 'W("s2", 29)', 'W("s2", 39)', 'W("s2", 44)', 'W("s2", 49)'),
    # s3: sai da pedreira p/ o corte em "enterrada"; turn lento sobre o testemunho
    'key(0, P.terrClose), key(%s, P.cutEast, "inOut"), key(%s, P.cutEast, "linear"), key(%s, P.cutEastT, "linear"), key(end(2) - 1, P.cutEastT, "linear")'
    % ('W("s3", 4)', 'W("s3", 5)', 'W("s3", 13)'),
    # s4: sobe p/ os terraços em "alimentam"; turn acompanhando os degraus
    'key(0, P.cutEastT), key(%s, P.terrSide, "inOut"), key(%s, P.terrSideT, "inOut"), key(end(3) - 1, P.terrSideT, "linear")'
    % ('W("s4", 4)', 'W("s4", 9)'),
    # s5: close no muro em "não há cola"; turn durante o sismo (muros dançam)
    'key(0, P.terrSideT), key(%s, P.wallClose, "inOut"), key(%s, P.wallClose, "linear"), key(end(4) - 1, P.wallCloseT, "inOut")'
    % ('W("s5", 4)', 'W("s5", 21)'),
    # s6: nascente em "hidráulica"; turn seguindo o canal; desce à escadaria em "fontes"
    'key(0, P.wallCloseT), key(%s, P.springView, "inOut"), key(%s, P.springViewT, "linear"), key(%s, P.fountClose, "inOut"), key(end(5) - 1, P.fountClose, "linear")'
    % ('W("s6", 5)', 'W("s6", 12)', 'W("s6", 18)'),
    # s7: abre p/ cityFull; turn enquanto a floresta cobre; pull-out p/ ridgeHigh no fecho
    'key(0, P.fountClose), key(%s, P.cityFull, "inOut"), key(%s, P.cityFull, "linear"), key(%s, P.cityFullT, "inOut"), key(end(6) - 1, P.cityFullT, "linear")'
    % ('W("s7", 3)', 'W("s7", 9)', 'W("s7", 14)'),
    # s8: todayWide + turn de crepúsculo; explodida em "abre o subsolo"; volta p/ o cartão final
    'key(0, P.cityFullT), key(%s, P.todayWide, "inOut"), key(%s, P.todayWideT, "linear"), key(%s, P.ghostCut, "inOut"), key(%s, P.ghostCut, "soft"), key(end(7) - 1, P.todayWideT, "linear")'
    % ('W("s8", 2)', 'W("s8", 8)', 'W("s8", 12)', 'W("s8", 16)'),
]

objects = [
    [("ridge",), ("river",), ("mist", ("mist.on", "mist.part")), ("city",), ("rain", ("rain", "rain"))],
    [("ridge",), ("river",), ("city", ("city.rise", "city.rise")), ("quarry", ("quarry.on", "quarry.on")), ("terraces",), ("people",)],
    [("ridge",), ("river",), ("quarry",), ("city",), ("underground", ("cut.open", "cut.open")), ("people",)],
    [("ridge",), ("river",), ("terraces",), ("underground", ("cut.layers", "cut.off")), ("city",), ("people",)],
    [("ridge",), ("quarry",), ("city",), ("terraces",), ("people",)],
    [("ridge",), ("river",), ("city",), ("terraces",), ("water", ("water.on", "water.on")), ("people",)],
    [("ridge",), ("river",), ("city",), ("roofs", ("roofs.on", "roofs.off")), ("forest", ("forest.none", "forest.full")), ("people",), ("mist", ("mist.low", "mist.low")), ("rain", ("rain", "rain"))],
    [("ridge",), ("river",), ("city",), ("forest",), ("underground", ("ghost.on", "ghost.on")), ("mist", ("mist.low", "mist.low")), ("rain", ("rain", "rain")), ("people",)],
]

anims = [
    [("mist.on", 0, 'W("s1", 8)', 0.5, 0, "inOut"), ("sun.low", 0, 'W("s1", 10)', 1, 0, "inOut"),
     ("rain", 'W("s1", 17)', 'W("s1", 19)', 0, 0.5), ("rain", 'W("s1", 20)', 'W("s1", 23)', 0.5, 0),
     ("quake.flash", 'W("s1", 18)', 'W("s1", 19)', 0, 1), ("quake.flash", 'W("s1", 19)', 'W("s1", 21)', 1, 0),
     ("terraces.on", 0, "end(0) - 1", 1, 1), ("city.rise", 0, "end(0) - 1", 1, 1), ("roofs.on", 0, "end(0) - 1", 1, 1),
     ("forest.on", 0, "end(0) - 1", 1, 1), ("water.on", 0, "end(0) - 1", 1, 1), ("people.today", 0, "end(0) - 1", 1, 1),
     ("people.build", 0, "end(0) - 1", 0, 0)],
    [("city.rise", 0, 4, 1, 0), ("terraces.on", 0, 3, 1, 0), ("roofs.on", 0, 3, 1, 0), ("water.on", 0, 3, 1, 0),
     ("people.today", 0, 3, 1, 0), ("forest.on", 0, 4, 1, 0.2, "inOut"),
     ("people.build", 'W("s2", 39)', 'W("s2", 45)', 0, 0.6), ("climb.draw", 'W("s2", 1)', 'W("s2", 8)', 0, 1),
     ("climb.walk", 'W("s2", 1)', "end(1) - 1", 0, 0.16),
     ("quarry.on", 'W("s2", 27)', 'W("s2", 31)', 0, 1, "inOut"), ("terraces.on", 'W("s2", 47)', 'W("s2", 51)', 0, 1, "inOut"),
     ("city.rise", 'W("s2", 51)', "end(1) - 1", 0, 1, "inOut"), ("roofs.on", 'W("s2", 53)', "end(1) - 1", 0, 1)],
    [("cut.open", 'W("s3", 11)', 'W("s3", 14)', 0, 1, "inOut"), ("drains.build", 'W("s3", 15)', 'W("s3", 21)', 0, 1),
     ("cut.layers", 'W("s3", 21)', 'W("s3", 23)', 0, 0.55), ("quarry.on", 0, "end(2) - 1", 1, 1),
     ("people.build", 0, "end(2) - 1", 1, 1)],
    [("terraces.on", 0, 'W("s4", 3)', 0, 1, "inOut"), ("cut.layers", 'W("s4", 6)', 'W("s4", 8)', 0.55, 1, "inOut"),
     ("crops.on", 'W("s4", 9)', 'W("s4", 13)', 0, 1), ("filter.flow", 'W("s4", 13)', 'W("s4", 15)', 0, 1),
     ("cut.off", 'W("s4", 16)', 'W("s4", 18)', 1, 0), ("people.build", 0, "end(3) - 1", 1, 1)],
    [("walls.fit", 'W("s5", 7)', 'W("s5", 12)', 0, 1), ("quake.on", 'W("s5", 15)', 'W("s5", 17)', 0, 1, "inOut"),
     ("stones.dance", 'W("s5", 17)', 'W("s5", 19)', 0, 1), ("quake.on", 'W("s5", 19)', 'W("s5", 21)', 1, 0, "inOut"),
     ("people.build", 0, "end(4) - 1", 1, 1)],
    [("water.on", 'W("s6", 5)', 'W("s6", 6)', 0, 1, "inOut"), ("canal.draw", 'W("s6", 5)', 'W("s6", 12)', 0, 1),
     ("fountains.on", 'W("s6", 18)', 'W("s6", 20)', 0, 1), ("people.build", 0, "end(5) - 1", 1, 1)],
    [("storm.amount", 'W("s7", 3)', 'W("s7", 7)', 0, 1, "inOut"), ("rain", 'W("s7", 3)', 'W("s7", 7)', 0, 1),
     ("people.leave", 'W("s7", 9)', 'W("s7", 17)', 0, 1), ("people.build", 0, 'W("s7", 13)', 1, 0),
     ("roofs.on", 'W("s7", 13)', 'W("s7", 16)', 1, 0, "inOut"), ("forest.on", 'W("s7", 14)', 'W("s7", 19)', 0.2, 1, "inOut"),
     ("mist.low", 'W("s7", 16)', 'W("s7", 19)', 0, 1)],
    [("storm.amount", 0, 'W("s8", 2)', 1, 0, "inOut"), ("rain", 0, 'W("s8", 2)', 1, 0),
     ("sun.low", 'W("s8", 4)', 'W("s8", 7)', 0, 1, "inOut"), ("ghost.on", 'W("s8", 12)', 'W("s8", 15)', 0, 1, "inOut"),
     ("ghost.on", 'W("s8", 15)', 'W("s8", 17)', 1, 0.35, "inOut"), ("mist.low", 0, "end(7) - 1", 1, 0.35),
     ("people.today", 0, 4, 0, 1)],
]

badges = [
    [("LENDAS: DEUSES E ALIENS", "negative", 'W("s1", 2)', None, "é o que dizem", "center"),
     ("5 SÉCULOS DE CHUVA", "warning", 'W("s1", 14)', None, "e sismos · 2.000 mm/ano · nenhum muro caiu", "center"),
     ("A ENGENHARIA EXPLICA", "positive", 'W("s1", 24)', None, None, "center")],
    [("MITO 1: OUTRO MUNDO", "negative", 'W("s2", 0)', None, None, "center"),
     ("MÃOS HUMANAS · ~1450", "positive", 'W("s2", 6)', None, "Pachacuti, o nono inca", "center"),
     ("A OBRA SOBE EM 4 ETAPAS", "info", 'W("s2", 15)', None, "trilha · pedreira · rampas · topo", "center")],
    [("MITO 2: MAGIA NOS MUROS", "negative", 'W("s3", 0)', None, None, "center"),
     ("60% DA OBRA: SUBSOLO", "positive", 'W("s3", 5)', None, "fundações + drenos (Wright)", "center"),
     ("O QUE NINGUÉM VÊ", "info", 'W("s3", 16)', None, "fundações, drenos e camadas de filtro", "center")],
    [("MITO 3: SÓ PLANTIO", "negative", 'W("s4", 0)', None, None, "center"),
     ("~700 TERRAÇOS SEGUROS", "positive", 'W("s4", 4)', None, "encosta segura + 4,9 ha de plantio", "center"),
     ("CAMADAS-FILTRO", "info", 'W("s4", 13)', None, "pedra, cascalho e areia bebem a chuva", "center")],
    [("MITO 4: COLA SECRETA", "negative", 'W("s5", 0)', None, None, "center"),
     ("ENCAIXE POLIDO, SEM COLA", "positive", 'W("s5", 7)', None, "blocos trapezoidais", "center"),
     ("OS MUROS DANÇAM E VOLTAM", "positive", 'W("s5", 15)', None, "alvenaria seca anti-sismo", "center")],
    [("MITO 5: ÁGUA POR MILAGRE", "negative", 'W("s6", 0)', None, None, "center"),
     ("CANAL: 749 M · 3%", "info", 'W("s6", 10)', None, "da nascente, 3% de queda, gravidade", "center"),
     ("16 FONTES EM ESCADA", "positive", 'W("s6", 18)', None, "a 1ª é do imperador", "center")],
    [("MITO 6: ACASO", "negative", 'W("s7", 0)', None, None, "center"),
     ("~1550: ESVAZIADA", "warning", 'W("s7", 6)', None, "de propósito, com o império em guerra", "center"),
     ("A PEDRA ESPERA", "positive", 'W("s7", 17)', None, "a floresta cobre · espanhóis: nenhum saque", "center")],
    [("1911: GUIAS LOCAIS", "info", 'W("s8", 0)', None, "Bingham chegou com quem sempre soube", "center"),
     ("UNESCO · 1983", "positive", 'W("s8", 12)', None, "Patrimônio da Humanidade", "center"),
     ("DUAS FALHAS GEOLÓGICAS", "info", 'W("s8", 12)', None, "sobre duas falhas · 60% no subsolo", "center"),
     ("NÃO FOI MAGIA", "positive", 'W("s8", 15)', None, None, "center")],
]

captions = [
    [("NENHUM MURO CAIU", 'W("s1", 21)', 'W("s1", 24)'), ("COMO?", 'W("s1", 24)', "end(0) - 2")],
    [("MÃOS HUMANAS", 'W("s2", 6)', 'W("s2", 15)'), ("QUATRO ETAPAS", 'W("s2", 15)', 'W("s2", 29)'), ("PEDREIRA E RAMPAS", 'W("s2", 29)', 'W("s2", 49)'), ("TERRAÇOS E TOPO", 'W("s2", 49)', "end(1) - 2")],
    [("60% DA OBRA", 'W("s3", 5)', 'W("s3", 11)'), ("O QUE NINGUÉM VÊ", 'W("s3", 11)', 'W("s3", 16)'), ("FILTRO E DRENOS", 'W("s3", 16)', "end(2) - 2")],
    [("700 TERRAÇOS", 'W("s4", 4)', 'W("s4", 13)'), ("BEBEM A CHUVA", 'W("s4", 13)', "end(3) - 2")],
    [("SEM COLA", 'W("s5", 4)', 'W("s5", 9)'), ("HÁ ENCAIXE", 'W("s5", 9)', 'W("s5", 14)'), ("OS MUROS DANÇAM", 'W("s5", 14)', "end(4) - 2")],
    [("749 M DE CANAL", 'W("s6", 5)', 'W("s6", 13)'), ("3% DE QUEDA", 'W("s6", 13)', 'W("s6", 18)'), ("16 FONTES", 'W("s6", 18)', "end(5) - 2")],
    [("ESVAZIADA", 'W("s7", 9)', 'W("s7", 14)'), ("DE PROPÓSITO", 'W("s7", 14)', 'W("s7", 17)'), ("A PEDRA ESPERA", 'W("s7", 17)', "end(6) - 2")],
    [("GUIAS SABIAM", 'W("s8", 2)', 'W("s8", 12)'), ("NÃO FOI MAGIA", 'W("s8", 12)', 'W("s8", 17)'), ("AGORA VOCÊ SABE", 'W("s8", 17)', "end(7) - 2")],
]

def narration(k):
    return 'narration("%s", "planned")' % k


def sfx(name, at, volume):
    return 'sfx("%s", %s, %s)' % (name, at, volume)


audios = [
    [narration("s1"), sfx("whoosh-soft", 0, 0.25), sfx("wind", 0, 0.16), sfx("badge", 'Wp("s1", 2, 1)', 0.28),
     sfx("rain", 'W("s1", 17)', 0.2), sfx("quake", 'W("s1", 18)', 0.34), sfx("badge", 'Wp("s1", 14, 1)', 0.28),
     sfx("badge", 'Wp("s1", 24, 1)', 0.3)],
    [narration("s2"), sfx("whoosh-soft", 0, 0.25), sfx("badge", 'Wp("s2", 0, 1)', 0.28), sfx("wind", 0, 0.14),
     sfx("stone-set", 'W("s2", 6)', 0.24), sfx("badge", 'Wp("s2", 6, 1)', 0.28), sfx("badge", 'Wp("s2", 15, 1)', 0.28),
     sfx("dig", 'W("s2", 29)', 0.24), sfx("stone-set", 'W("s2", 40)', 0.22), sfx("shimmer", 'W("s2", 49)', 0.2)],
    [narration("s3"), sfx("whoosh-soft", 0, 0.25), sfx("badge", 'Wp("s3", 0, 1)', 0.28), sfx("dig", 'W("s3", 2)', 0.26),
     sfx("stone-set", 'W("s3", 15)', 0.24), sfx("badge", 'Wp("s3", 5, 1)', 0.28), sfx("shimmer", 'W("s3", 21)', 0.2),
     sfx("badge", 'Wp("s3", 16, 1)', 0.28), sfx("drain", 'W("s3", 16)', 0.26)],
    [narration("s4"), sfx("whoosh-soft", 0, 0.25), sfx("badge", 'Wp("s4", 0, 1)', 0.28), sfx("stone-set", 'W("s4", 5)', 0.24),
     sfx("dig", 'W("s4", 8)', 0.22), sfx("water-flow", 'W("s4", 13)', 0.2), sfx("badge", 'Wp("s4", 13, 1)', 0.28),
     sfx("badge", 'Wp("s4", 4, 1)', 0.28), sfx("shimmer", 'W("s4", 19)', 0.2)],
    [narration("s5"), sfx("whoosh-soft", 0, 0.25), sfx("badge", 'Wp("s5", 0, 1)', 0.28), sfx("chisel", 'W("s5", 5)', 0.24),
     sfx("stone-set", 'W("s5", 8)', 0.26), sfx("badge", 'Wp("s5", 7, 1)', 0.28), sfx("quake", 'W("s5", 15)', 0.36),
     sfx("stone-set", 'W("s5", 19)', 0.24), sfx("badge", 'Wp("s5", 15, 1)', 0.28)],
    [narration("s6"), sfx("whoosh-soft", 0, 0.25), sfx("badge", 'Wp("s6", 0, 1)', 0.28), sfx("water-flow", 'W("s6", 5)', 0.24),
     sfx("badge", 'Wp("s6", 10, 1)', 0.28), sfx("fountain", 'W("s6", 13)', 0.24), sfx("fountain", 'W("s6", 18)', 0.24),
     sfx("badge", 'Wp("s6", 18, 1)', 0.28)],
    [narration("s7"), sfx("whoosh-soft", 0, 0.25), sfx("badge", 'Wp("s7", 0, 1)', 0.28), sfx("storm", 'W("s7", 3)', 0.3),
     sfx("badge", 'Wp("s7", 6, 1)', 0.28), sfx("steps-away", 'W("s7", 9)', 0.2), sfx("birds", 'W("s7", 14)', 0.18),
     sfx("leaves", 'W("s7", 16)', 0.2), sfx("badge", 'Wp("s7", 17, 1)', 0.28), sfx("wind", 'W("s7", 19)', 0.16)],
    [narration("s8"), sfx("whoosh-soft", 0, 0.25), sfx("badge", 'Wp("s8", 0, 1)', 0.28), sfx("camera-click", 'W("s8", 1)', 0.22),
     sfx("badge", 'Wp("s8", 8, 1)', 0.28), sfx("shimmer", 'W("s8", 12)', 0.22), sfx("badge", 'Wp("s8", 12, 1)', 0.28),
     sfx("badge", 'Wp("s8", 15, 1)', 0.3), sfx("final", 'W("s8", 17)', 0.3)],
]

highlights = [
    ["METROS", "FALHAS", "CHUVA", "MURO"],
    ["MUNDO", "1450", "MÃOS", "ETAPAS"],
    ["MAGIA", "NINGUÉM", "FUNDAÇÕES", "DRENOS"],
    ["PLANTIO", "TERRAÇOS", "ENCOSTA", "ÁGUA"],
    ["COLA", "ENCAIXE", "PEDRA", "DANÇAM"],
    ["MILAGRE", "METROS", "QUEDA", "FONTES"],
    ["ACASO", "1550", "FLORESTA", "PEDRA"],
    ["1911", "1983", "MAGIA", "ENGENHARIA"],
]

out = [header, poses, "const scenes: ScenePlan[] = [\n"]
for i in range(8):
    k = "s%d" % (i + 1)
    out.append("  // ---------------------------------------------------------------- %s\n" % titles[i])
    out.append("  {\n    id: \"%s\",\n    startFrame: sc(%d).from,\n    durationInFrames: sc(%d).durationInFrames,\n    voKey: \"%s\",\n    narration: %s,\n" % (ids[i], i, i, k, json.dumps(VO[k]["text"], ensure_ascii=False)))
    out.append("    camera: {\n      projection: \"perspective\", movement: \"%s\",\n      keys: [\n        %s,\n      ],\n    },\n" % (movements[i], cams[i]))
    objs = []
    for o in objects[i]:
        if len(o) == 1:
            objs.append("OBJ.%s" % o[0])
        else:
            objs.append('{ ...OBJ.%s, state: { start: "%s", end: "%s" } }' % (o[0], o[1][0], o[1][1]))
    out.append("    objects: [\n      %s,\n    ],\n" % ",\n      ".join(objs))
    lines = []
    for a in anims[i]:
        t, s0, s1, f0, f1 = a[:5]
        e = a[5] if len(a) > 5 else "linear"
        lines.append("lin(%s, %s, %s, %s, %s, \"%s\")" % (json.dumps(t), s0, s1, f0, f1, e))
    out.append("    animations: [\n      %s,\n    ],\n" % ",\n      ".join(lines))
    bl = []
    for b in badges[i]:
        text, var, at, dis, sub, slot = b
        dis_s = ", disappearAt: %s" % dis if dis else ""
        sub_s = ", subtitle: %s" % json.dumps(sub, ensure_ascii=False) if sub else ""
        bl.append('{ text: %s, variant: "%s", appearAt: %s%s%s, slot: "%s" }' % (json.dumps(text, ensure_ascii=False), var, at, dis_s, sub_s, slot))
    out.append("    badges: [\n      %s,\n    ],\n" % ",\n      ".join(bl))
    out.append("    highlights: %s,\n" % json.dumps(highlights[i], ensure_ascii=False))
    cp = []
    for c in captions[i]:
        cp.append('{ text: %s, from: %s, to: %s }' % (json.dumps(c[0], ensure_ascii=False), c[1], c[2]))
    out.append("    captions: [\n      %s,\n    ],\n" % ",\n      ".join(cp))
    au = []
    for a in audios[i]:
        if a.startswith("narration(") or a.startswith("sfx("):
            au.append(a)
    out.append("    audioCues: [\n      %s,\n    ],\n  },\n" % ",\n      ".join(audios[i]))
out.append("];\n\nexport const SCENES = scenes;\nexport default SCENES;\n")
out.append(
    'export const ALL_AUDIO_CUES = scenes.flatMap((sc) => sc.audioCues.map((c) => ({ ...c, at: c.at + sc.startFrame })));\n\n'
    '/** Valor de uma trilha de animação (ex., "terraces.build") no frame global. */\n'
    "export const track = (target: string, frame: number, fallback = 0) => evaluateTrack(scenes, target, frame, FPS, fallback);\n\n"
    "/** Cena ativa no frame global. */\n"
    "export const sceneAt = (frame: number) => {\n"
    "  for (let i = scenes.length - 1; i >= 0; i--) if (frame >= scenes[i].startFrame) return scenes[i];\n"
    "  return scenes[0];\n"
    "};\n"
    "export const isVisible = (id: string, frame: number) => sceneAt(frame).objects.some((o) => o.id === id && o.visible);\n"
)

(ROOT / "scene-plan.ts").write_text("".join(out), encoding="utf-8")
print("scene-plan.ts ok:", sum(len(a) for a in audios), "cues")
