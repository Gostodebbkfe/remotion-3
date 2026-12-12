#!/usr/bin/env python3
"""Gera scene-plan-v6.ts do vídeo 9 v6 (Machu Picchu). Fonte da verdade: este arquivo.
Fluxo: python3 scripts/gen-plan-v6.py && python3 scripts/validate_plan.py scene-plan-v6.ts && python3 scripts/sync-plan-v6.py

v6 = reconstrução do mundo: o diorama único contínuo do v5 (raiz dos bugs de enquadramento,
objetos flutuando e teleportes de módulo) vira OITO SETS FECHADOS — cada cena monta seu próprio
mini-mundo centrado na origem, com chão próprio, e a câmera só anda num trilho curto DENTRO do
set. Entre cenas: crossfade curto (não há continuidade de pose — e por isso não há teleport).
Mesmo tema, roteiro, narração (VO), tabelas de badges/legendas/destaques/áudio do v5.
Cada set: 1 u3d = 1 m; y = 0 no chão do set; x = leste, z = sul."""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
VO = json.loads((ROOT / "src" / "data" / "vo.json").read_text(encoding="utf-8"))


def narration(k):
    return 'narration("%s", "planned")' % k


def sfx(name, at, volume):
    return 'sfx("%s", %s, %s)' % (name, at, volume)


exec(open("/tmp/tables_v6.py").read())
exec(open("/tmp/audios_v6.py").read())

header = '''// scene-plan-v6.ts — vídeo 9 v6 (Machu Picchu, sets fechados por cena). Gere com scripts/gen-plan-v6.py.
import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "./src/utils/animation";
import { FPS, HEIGHT, WIDTH, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "./src/utils/timing";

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

/** Crossfade entre cenas (DOM/Remotion): o set seguinte entra FADER quadros antes do corte. */
export const FADE6 = 12;

export type BadgeVariant = "positive" | "negative" | "info" | "warning";
export type CameraKey = { at: number; position: Vec3; target: Vec3; zoom?: number; easing?: EaseName };
export type CameraPlan = { projection: "perspective" | "orthographic"; movement: string; keys: CameraKey[] };
export type SceneObject = { id: string; type: string; visible: boolean; state?: { start: string; end: string } };
export type SceneBadge = { text: string; variant: BadgeVariant; appearAt: number; disappearAt?: number; subtitle?: string; slot?: "center" | "left" | "right"; icon?: "?" ; size?: "normal" | "large" };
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

/** Peças nomeadas dos sets (ids usados por src/scenes6/). */
const OBJ = {
  base: { id: "base", type: "terrain", visible: true },
  ridge: { id: "ridge", type: "terrain", visible: true },
  city: { id: "city", type: "buildings", visible: true },
  roofs: { id: "roofs", type: "buildings", visible: true },
  faults: { id: "faults", type: "overlay", visible: true },
  mist: { id: "mist", type: "atmosphere", visible: true },
  trail: { id: "trail", type: "terrain", visible: true },
  porters: { id: "porters", type: "figures", visible: true },
  quarry: { id: "quarry", type: "terrain", visible: true },
  ramps: { id: "ramps", type: "terrain", visible: true },
  workers: { id: "workers", type: "figures", visible: true },
  terraces: { id: "terraces", type: "terrain", visible: true },
  cutaway: { id: "cutaway", type: "cutaway", visible: true },
  drains: { id: "drains", type: "water", visible: true },
  crops: { id: "crops", type: "vegetation", visible: true },
  wall: { id: "wall", type: "buildings", visible: true },
  canal: { id: "canal", type: "water", visible: true },
  fountains: { id: "fountains", type: "water", visible: true },
  forest: { id: "forest", type: "vegetation", visible: true },
  people: { id: "people", type: "figures", visible: true },
  tourists: { id: "tourists", type: "figures", visible: true },
  ghost: { id: "ghost", type: "buildings", visible: true },
};

'''

poses = '''/** Poses de câmera — UMA POR SET (ou por parada dentro do set). O trilho de cada cena só anda
    entre poses do próprio set; de uma cena para a outra há crossfade, não movimento contínuo.
    distâncias curtas (14–58 m) e alvos baixos: o set inteiro cabe no quadro em 9:16 o tempo todo. */
const P = {
  // set 1 · maquete da cidade sobre a crista (set ~52 m de largura: câmera a 130–170 m)
  hookWide: orbit([0, 2, 1], 105, 18, 22),
  hookPush: orbit([0, 2, 0], 84, 18, 18),
  // set 2 · quatro zonas lado a lado; uma parada por etapa (cada zona ~14–18 m de largura)
  trailPose: orbit([-13, 2, 0], 58, -14, 11),
  quarryPose: orbit([2, 2, -4], 44, 18, 13),
  rampPose: orbit([12, 3.5, 0], 48, -10, 10),
  topPose: orbit([24, 4, -6], 46, -14, 13),
  // set 3 · corte do subsolo (26 m de largura, 15 m de profundidade visível)
  cutFront: orbit([0, 0, 0], 92, 0, 8),
  cutLow: orbit([0, -2, 0], 78, 0, 3),
  // set 4 · escadaria de terraços (30 m de largura, 13 m de altura)
  terrWide: orbit([0, 5, 2], 105, 0, 14),
  terrHigh: orbit([0, 8, 0], 95, 0, 20),
  // set 5 · painel de muro poligonal (17 m de largura)
  wallWide: orbit([0, 3.5, 0], 52, 0, 9),
  wallPush: orbit([0, 3.5, 0], 40, 0, 8),
  // set 6 · escadaria das 16 fontes (34 m de comprimento no eixo z)
  fountWide: orbit([0, 1.5, -2], 60, 0, 14),
  fountClose: orbit([0, 0.5, 2], 22, 0, 6),
  // set 7/8 · ruínas + floresta (60 m de diâmetro com as árvores)
  ruinWide: orbit([0, 2, 1], 100, 14, 18),
  ruinHigh: orbit([0, 2.5, 0], 115, 14, 24),
  todayWide: orbit([0, 2, 1], 100, -10, 18),
  todayPush: orbit([-2, 2, 7], 48, -6, 10),
  todayEnd: orbit([0, 2.5, 0], 90, -8, 14),
};
'''

titles = ["1 · mitos", "2 · mãos humanas", "3 · subsolo", "4 · terraços", "5 · encaixe", "6 · água", "7 · floresta", "8 · verdade"]
ids = ["01-gancho", "02-pachacuti", "03-subsolo", "04-terracos", "05-pedras", "06-agua", "07-abandono", "08-hoje"]
movements = ["dolly-in", "quatro paradas", "tilt-down", "rise", "push-in", "tilt-down", "pull-out", "dolly-in"]

# Cada cena anda só entre poses do PRÓPRIO set. As paradas do set 2 casam com as palavras da narração
# (etapa 1 trilha, etapa 2 pedreira, etapa 3 rampas, etapa 4 terraços).
cams = [
    'key(0, P.hookWide), key(end(0) - 1, P.hookPush, "linear")',
    'key(0, P.trailPose), key(%s, P.trailPose, "linear"), key(%s, P.quarryPose, "inOut"), key(%s, P.quarryPose, "linear"), '
    'key(%s, P.rampPose, "inOut"), key(%s, P.rampPose, "linear"), key(%s, P.topPose, "inOut"), key(end(1) - 1, P.topPose, "linear")'
    % ('W("s2", 29)', 'W("s2", 33)', 'W("s2", 39)', 'W("s2", 41)', 'W("s2", 46)', 'W("s2", 48)'),
    'key(0, P.cutFront), key(%s, P.cutLow, "inOut"), key(end(2) - 1, P.cutLow, "linear")' % 'W("s3", 16)',
    'key(0, P.terrWide), key(end(3) - 1, P.terrHigh, "linear")',
    'key(0, P.wallWide), key(%s, P.wallWide, "linear"), key(%s, P.wallPush, "inOut"), key(end(4) - 1, P.wallPush, "linear")'
    % ('W("s5", 14)', 'W("s5", 17)'),
    'key(0, P.fountWide), key(%s, P.fountWide, "linear"), key(%s, P.fountClose, "inOut"), key(end(5) - 1, P.fountClose, "linear")'
    % ('W("s6", 13)', 'W("s6", 18)'),
    'key(0, P.ruinWide), key(end(6) - 1, P.ruinHigh, "linear")',
    'key(0, P.todayWide), key(%s, P.todayWide, "linear"), key(%s, P.todayPush, "inOut"), key(%s, P.todayPush, "linear"), key(end(7) - 1, P.todayEnd, "linear")'
    % ('W("s8", 12)', 'W("s8", 15)', 'W("s8", 18)'),
]

objects = [
    ["base", "ridge", "city", "roofs", "faults", "mist"],
    ["base", "trail", "porters", "quarry", "workers", "ramps", "terraces"],
    ["base", "cutaway", "wall", "drains"],
    ["base", "terraces", "crops", "wall"],
    ["base", "wall", "workers"],
    ["base", "canal", "fountains", "wall"],
    ["base", "ridge", "city", "roofs", "forest", "people", "mist"],
    ["base", "ridge", "city", "forest", "tourists", "ghost"],
]

anims = [
    [("mist.on", 0, 'W("s1", 6)', 0, 0.7, "inOut"), ("mist.on", 'W("s1", 6)', 'W("s1", 12)', 0.7, 0.22),
     ("quake.flash", 'W("s1", 18)', 'W("s1", 19)', 0, 1), ("quake.flash", 'W("s1", 19)', 'W("s1", 21)', 1, 0)],
    [("col.walk", 0, 'W("s2", 29)', 0, 1),
     ("block.out", 'W("s2", 34)', 'W("s2", 40)', 0, 1),
     ("block.up", 'W("s2", 41)', 'W("s2", 46)', 0, 1),
     ("crops.on", 'W("s2", 48)', "end(1) - 1", 0, 1)],
    [("drains.build", 'W("s3", 15)', 'W("s3", 21)', 0, 1), ("cut.layers", 'W("s3", 21)', 'W("s3", 23)', 0, 1)],
    [("crops.on", 'W("s4", 9)', 'W("s4", 13)', 0, 1), ("filter.flow", 'W("s4", 13)', 'W("s4", 15)', 0, 1)],
    [("quake.on", 'W("s5", 15)', 'W("s5", 17)', 0, 1), ("stones.dance", 'W("s5", 17)', 'W("s5", 19)', 0, 1),
     ("quake.on", 'W("s5", 19)', 'W("s5", 21)', 1, 0)],
    [("canal.draw", 'W("s6", 5)', 'W("s6", 12)', 0, 1), ("fountains.on", 'W("s6", 18)', 'W("s6", 20)', 0, 1)],
    [("storm", 'W("s7", 3)', 'W("s7", 7)', 0, 1), ("storm", 'W("s7", 7)', 'W("s7", 11)', 1, 0.25), ("storm", 'W("s7", 17)', 'W("s7", 19)', 0.25, 0),
     ("people.leave", 'W("s7", 9)', 'W("s7", 17)', 0, 1),
     ("roofs.out", 'W("s7", 13)', 'W("s7", 16)', 0, 1), ("trees.on", 'W("s7", 14)', 'W("s7", 19)', 0, 1)],
    [("ghost.on", 'W("s8", 12)', 'W("s8", 15)', 0, 1), ("ghost.on", 'W("s8", 15)', 'W("s8", 17)', 1, 0.35),
     ("fade", 'W("s8", 18)', "end(7) - 1", 0, 1, "inOut")],
]

out = [header, poses, "const scenes: ScenePlan[] = [\n"]
for i in range(8):
    k = "s%d" % (i + 1)
    out.append("  // ---------------------------------------------------------------- %s\n" % titles[i])
    out.append("  {\n    id: \"%s\",\n    startFrame: sc(%d).from,\n    durationInFrames: sc(%d).durationInFrames,\n    voKey: \"%s\",\n    narration: %s,\n" % (ids[i], i, i, k, json.dumps(VO[k]["text"], ensure_ascii=False)))
    out.append("    camera: {\n      projection: \"perspective\", movement: \"%s\",\n      keys: [\n        %s,\n      ],\n    },\n" % (movements[i], cams[i]))
    out.append("    objects: [\n      %s,\n    ],\n" % ",\n      ".join("OBJ.%s" % o for o in objects[i]))
    lines = []
    for a in anims[i]:
        t, s0, s1, f0, f1 = a[:5]
        e = a[5] if len(a) > 5 else "linear"
        lines.append('lin("%s", %s, %s, %s, %s, "%s")' % (t, s0, s1, f0, f1, e))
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
    out.append("    audioCues: [\n      %s,\n    ],\n  },\n" % ",\n      ".join(audios[i]))
out.append("];\n\nexport const SCENES = scenes;\nexport default SCENES;\n")
out.append(
    "export const ALL_AUDIO_CUES = scenes.flatMap((sc) => sc.audioCues.map((c) => ({ ...c, at: c.at + sc.startFrame })));\n\n"
    '/** Valor de uma trilha de animação (ex., "trees.on") no frame global. */\n'
    "export const track = (target: string, frame: number, fallback = 0) => evaluateTrack(scenes, target, frame, FPS, fallback);\n\n"
    "/** Cena ativa no frame global. */\n"
    "export const sceneAt = (frame: number) => {\n"
    "  for (let i = scenes.length - 1; i >= 0; i--) if (frame >= scenes[i].startFrame) return scenes[i];\n"
    "  return scenes[0];\n"
    "};\n"
    "export const isVisible = (id: string, frame: number) => sceneAt(frame).objects.some((o) => o.id === id && o.visible);\n"
)

(ROOT / "scene-plan-v6.ts").write_text("".join(out), encoding="utf-8")
print("scene-plan-v6.ts ok:", sum(len(a) for a in audios), "cues")
