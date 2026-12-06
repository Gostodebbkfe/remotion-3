"""Gerador pontual do scene-plan.ts v2 (Fase 1 do vídeo 3 v2). Não faz parte do pipeline: o plano gerado é a fonte da
verdade e deve ser editado à mão a partir daqui. Uso: python3 /tmp/gen_plan_v2.py <raiz do projeto>"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(sys.argv[1])
N = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))
OLD = (ROOT.parent / "muralha-da-china" / "scene-plan.ts").read_text(encoding="utf-8")


def caps(key, i):
    words = N[key].split()
    chunks, cur = [], []
    for w in words:
        if cur and len(" ".join(cur + [w])) > 17:
            chunks.append(cur)
            cur = [w]
        else:
            cur.append(w)
    chunks.append(cur)
    out, idx = [], 0
    for ci, ch in enumerate(chunks):
        text = " ".join(ch)
        assert len(text) <= 17, text
        fr = 'W("%s", %d)' % (key, idx)
        idx += len(ch)
        to = ("end(%d)" % i) if ci == len(chunks) - 1 else ('W("%s", %d)' % (key, idx))
        out.append('{ text: "%s", from: %s, to: %s }' % (text, fr, to))
    assert idx == len(words)
    return out


def W(k, i):
    return 'W("%s", %d)' % (k, i)


def lin(t, a, b, fa, fb, e="linear"):
    return 'lin("%s", %s, %s, %s, %s, "%s")' % (t, a, b, fa, fb, e)


def sfx(n, at, v):
    return 'sfx("%s", %s, %s)' % (n, at, v)


def narr(k):
    return 'narration("%s", "planned")' % k


header = OLD[:OLD.index("/** Poses de câmera em comum")]
header = header.replace("roteiro v1, 2026-12-04", "roteiro v2, 2026-12-04")
header = header.replace('Vídeo 3 ("A Muralha da China à noite"). Os imports', 'Vídeo 3 v2 ("A Muralha da China: como e por que foi construída" — reformulação pedida pelo usuário após a v1, "muito aleatória"). Os imports')
header = header.replace('import { CUT_TARGET, FIRE_TARGET, GATE_TARGET, SENTRY_TARGET, TODAY_TARGET } from "./src/components/wallConstants";', 'import { CUT_TARGET, GATE_TARGET } from "./src/components/wallConstants";')
header = re.sub(r'import \{[^}]*\} from "\\.\\/src\\/components\\/wallConstants";', 'import { CUT_TARGET, GATE_TARGET } from "./src/components/wallConstants";', header)
assert 'import { CUT_TARGET, GATE_TARGET } from "./src/components/wallConstants";' in header
header = re.sub(r"plannedSeconds: \[.*?\], // soma 90 s → .*? = 2700 frames", "plannedSeconds: [10, 9, 10, 12.5, 10.5, 13, 12, 13], // soma 90 s → 300·270·300·375·315·390·360·390 = 2700 frames", header)
assert "plannedSeconds: [10, 9, 10, 12.5" in header
header = header.replace('import { FPS, HEIGHT, WIDTH, s, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "./src/utils/timing";', 'import { FPS, HEIGHT, WIDTH, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "./src/utils/timing";')
assert 'WIDTH, SCENE_FRAMES, voLocal' in header

obj_src = OLD[OLD.index("const OBJ = {"):OLD.index("// Verificação de integridade")]
obj_body = obj_src[obj_src.index("{") + 1:obj_src.index("};")].strip()
obj_body = obj_body.replace('type: "céu-estrelas-e-lua"', 'type: "céu-dia"').replace('type: "coluna-de-cavaleiros-no-horizonte"', 'type: "coluna-de-cavaleiros-na-estepe"')

poses = '''/** Poses de câmera em comum entre cenas (a última chave de uma cena = primeira da seguinte). Tudo de DIA. */
const P = {
  // s1 — gancho: plano geral da cordilheira com a muralha correndo na crista → ao longo da crista (tijolo Ming)
  hookFar: orbit([0, 10, 0], 110, 24, 20),
  hookRidge: orbit([-14, 12, 0], 58, -28, 12),
  // s2 — por quê (1): do NORTE, a estepe e a horda diante da face norte da muralha; depois entre os cavaleiros
  steppeSide: orbit([4, 8, -14], 70, 200, 14),
  steppeClose: orbit([8, 6, -30], 26, 160, 10),
  // s3 — por quê (2): o portão fortificado (Shanhaiguan), de dia, abrindo — fronteira, comércio, impostos
  gateDay: orbit(GATE_TARGET, 30, 16, 8),
  gateClose: orbit(GATE_TARGET, 20, 8, 5),
  // s4 — quem: 221 a.C., Qin: o tijolo vira terra socada; trabalhadores na crista
  qinWide: orbit([0, 12, 0], 60, -24, 14),
  earthWall: orbit([-2, 13, 0], 34, -35, 8),
  // s5 — como (1): close da terra socada em camadas, com os trabalhadores socando
  hangtuClose: orbit([-12, 14.5, 0], 14, -60, 12),
  // s6 — como (2): corte transversal da muralha Ming (pedra · tijolo · miolo) + lupa da argamassa de arroz
  cutAway: orbit(CUT_TARGET, 22, 72, 4),
  mortarClose: orbit(CUT_TARGET, 13, 66, 2),
  // s7 — como (3): do lado sul, em baixo, a muralha no alto da crista; carregadores, burros, torre, fogueira
  slopeUp: orbit([-8, 12, 6], 26, 40, 4),
  // s8 — resultado: plano geral (a muralha serpenteando nas montanhas) → fecho
  resultFar: orbit([20, 7, 18], 100, 28, 15),
  endFar: orbit([-4, 10, 0], 120, 26, 20),
};

const OBJ = {
''' + obj_body + '''
};

'''

ids = ["scene-01-pergunta", "scene-02-estepe", "scene-03-fronteira", "scene-04-qin", "scene-05-hangtu", "scene-06-ming", "scene-07-serra", "scene-08-fecho"]
titles = [
    "1 · gancho: a mesma parede por dois mil anos",
    "2 · por quê (1): a estepe e os cavaleiros",
    "3 · por quê (2): fronteira, comércio, impostos",
    "4 · quem: Qin Shi Huang, 221 a.C., 300 mil homens",
    "5 · como (1): terra socada (hangtu)",
    "6 · como (2): pedra, tijolo e argamassa de arroz",
    "7 · como (3): tudo nas cristas — costas, cestas, burros, torres",
    "8 · resultado: 8.850 km no Ming, 21.196 km no total",
]
cams = [
    'key(0, P.hookFar), key(%s + 6, P.hookRidge, "soft"), key(end(0), P.hookRidge, "linear"),' % W("s1", 9),
    'key(0, P.hookRidge), key(%s + 4, P.steppeSide, "soft"), key(%s + 2, P.steppeClose, "soft"), key(end(1), P.steppeClose, "linear"),' % (W("s2", 2), W("s2", 12)),
    'key(0, P.steppeClose), key(%s + 6, P.gateDay, "soft"), key(%s + 4, P.gateClose, "soft"), key(end(2), P.gateClose, "linear"),' % (W("s3", 3), W("s3", 14)),
    'key(0, P.gateClose), key(%s + 8, P.qinWide, "soft"), key(%s + 10, P.earthWall, "soft"), key(end(3), P.earthWall, "linear"),' % (W("s4", 4), W("s4", 19)),
    'key(0, P.earthWall), key(%s + 8, P.hangtuClose, "soft"), key(end(4), P.hangtuClose, "linear"),' % W("s5", 4),
    'key(0, P.hangtuClose), key(%s + 6, P.cutAway, "soft"), key(%s + 6, P.mortarClose, "soft"), key(end(5), P.mortarClose, "linear"),' % (W("s6", 1), W("s6", 22)),
    'key(0, P.mortarClose), key(%s + 6, P.slopeUp, "soft"), key(end(6), P.slopeUp, "linear"),' % W("s7", 3),
    'key(0, P.slopeUp), key(%s + 8, P.resultFar, "soft"), key(Math.min(%s + 4, end(7) - 8), P.endFar, "soft"), key(end(7), P.endFar, "linear"),' % (W("s8", 3), W("s8", 25)),
]
movements = ["dolly-in", "orbit", "dolly-in", "dolly-out", "dolly-in", "dolly-in", "dolly-out", "dolly-out"]


BSEP = "\n      "


def O(oid, state=None):
    return (oid, state)


def X(oid, typ, a, b):
    return (oid, typ, a, b)


objects = [
    [O("ridge"), O("wall"), O("towers"), O("sky"), O("sea"), O("gate"), O("capital"), X("ruler", "régua-21.196-km-2D", "oculta", "21.196 km · todas as dinastias")],
    [O("ridge"), O("wall"), O("towers"), O("sky"), O("horde"), X("steppeLabels", "rótulos-A-ESTEPE-e-CAVALEIROS-NÔMADES-2D", "ocultos", "legíveis")],
    [O("gate"), O("ridge"), O("wall"), O("sky"), O("sea"), X("borderPanel", "painel-FRONTEIRA-VIVA-2D", "oculto", "defesa · comércio/impostos · quem entra e sai")],
    [O("ridge"), O("wall", ("tijolo Ming", "terra socada (Qin)")), O("towers", ("torres de tijolo", "torres de terra")), O("sky"), O("sea"),
     X("workers", "trabalhadores-na-crista", "ausentes", "centenas de figuras ao longo do muro"), X("cardQin", "ficha-221-a.C.-QIN-SHI-HUANG", "oculta", "visível no início da cena")],
    [O("wall", ("terra socada lisa", "camadas de terra socada visíveis")), O("ridge"), X("workers", "trabalhadores-socando-a-terra", "parados", "pilões sobem e descem"),
     X("hangtuPanel", "painel-TERRA-SOCADA-HANGTU-2D", "oculto", "formas · pilões · camadas")],
    [O("wall", ("terra socada", "corte transversal Ming: pedra · tijolo · miolo")), O("ridge"), O("towers"), O("sky"),
     X("loupe", "lupa-argamassa-de-arroz-2D", "fechada", "cristais pequenos e compactos"), X("dims", "cotas-do-corte-2D", "ocultas", "PEDRA · BASE / TIJOLO / TERRA E PEDRA · MIOLO")],
    [O("ridge"), O("wall"), O("towers"), O("sky"), O("capital"), X("carriers", "carregadores-com-cestas-e-burros-na-encosta", "ausentes", "fila subindo a trilha até a crista"),
     X("beacon", "fogueira-na-torre-acendendo", "apagada", "acesa, fumaça")],
    [O("ridge"), O("wall"), O("towers"), O("sky"), O("sea"), O("gate"), O("capital"), X("haze", "névoa-esquemática", "sem névoa", "leve"),
     X("ruler", "régua-8.850-km-Ming-2D", "oculta", "8.850 km · Ming (21.196 km no total)"), X("glow", "brilho-do-fecho", "sem brilho", "dourado suave")],
]


def obj_line(o):
    if len(o) == 1 or o[1] is None:
        return "      OBJ.%s," % o[0]
    if len(o) == 2:
        return '      { ...OBJ.%s, state: { start: "%s", end: "%s" } },' % (o[0], o[1][0], o[1][1])
    return '      { id: "%s", type: "%s", visible: true, state: { start: "%s", end: "%s" } },' % o


anims = [
    [lin("night.amount", 0, 2, 0, 0), lin("wall.era", 0, 2, 1, 1), lin("beacon.on", 0, 2, 0, 0), lin("ruler.reveal", W("s1", 14), W("s1", 17), 0, 1, "inOut")],
    [lin("night.amount", 0, 2, 0, 0), lin("beacon.on", 0, 2, 0, 0), lin("horde.approach", W("s2", 9), W("s2", 13), 0, 1, "inOut")],
    [lin("beacon.on", 0, 2, 0, 0), lin("gate.open", W("s3", 6), W("s3", 13), 0, 1, "inOut")],
    [lin("beacon.on", 0, 2, 0, 0), lin("gate.open", 0, 2, 1, 1), lin("card.qin", 0, 6, 0, 1), lin("card.qin", W("s4", 6), W("s4", 6) + " + 12", 1, 0, "inOut"),
     lin("wall.era", W("s4", 4), W("s4", 4) + " + 26", 1, 0, "inOut"), lin("workers.count", W("s4", 12), W("s4", 16), 0, 1, "inOut")],
    [lin("beacon.on", 0, 2, 0, 0), lin("workers.count", 0, 2, 1, 1), lin("wall.era", 0, 2, 0, 0), lin("earth.layers", W("s5", 5), W("s5", 9), 0, 1, "inOut")],
    [lin("beacon.on", 0, 2, 0, 0), lin("workers.count", 0, 2, 1, 1), lin("earth.layers", 0, W("s6", 1), 1, 0, "inOut"), lin("wall.era", W("s6", 1), W("s6", 1) + " + 24", 0, 1, "inOut"),
     lin("cut.reveal", W("s6", 8), W("s6", 14), 0, 1, "inOut"), lin("loupe.open", W("s6", 22), W("s6", 26), 0, 1, "inOut"), lin("crystals.shrink", W("s6", 28), W("s6", 28) + " + 12", 0, 1, "inOut"), lin("loupe.open", "Math.min(W(\"s6\", 28) + 14, end(5) - 14)", "end(5) - 2", 1, 0, "inOut")],
    [lin("beacon.on", 0, 2, 0, 0), lin("workers.count", 0, 2, 1, 1), lin("wall.era", 0, 2, 1, 1), lin("cut.reveal", 2, 14, 1, 0, "inOut"), lin("carriers.walk", 0, "end(6)", 0, 1),
     lin("smoke.amount", W("s7", 22), W("s7", 26), 0, 1, "inOut"), lin("beacon.on", W("s7", 26), W("s7", 26) + " + 10", 0, 1, "inOut")],
    [lin("wall.era", 0, 2, 1, 1), lin("workers.count", 0, 2, 1, 1), lin("haze.amount", W("s8", 3), W("s8", 10), 0, 0.5, "inOut"), lin("ruler.reveal", 0, 2, 0, 0),
     lin("ruler.reveal", W("s8", 6), W("s8", 11), 0, 1, "inOut"), lin("final.glow", W("s8", 25), "Math.min(W(\"s8\", 25) + 16, end(7) - 1)", 0, 1, "inOut"), lin("fade", "end(7) - 18", "end(7)", 0, 1)],
]

badges = [
    '{ text: "21.196 KM DE MURALHA", variant: "info", subtitle: "Somando todas as dinastias (medição de 2012)", appearAt: %s, disappearAt: end(0) - 4 }' % W("s1", 14),
    '{ text: "FRONTEIRA DA ESTEPE", variant: "negative", subtitle: "Cavaleiros nômades: xiongnu, depois mongóis", appearAt: %s, disappearAt: end(1) - 4 }' % W("s2", 4),
    '{ text: "MAIS QUE DEFESA", variant: "info", subtitle: "Rota da Seda · impostos · quem entra e sai", appearAt: %s, disappearAt: end(2) - 4 }' % W("s3", 6),
    '{ text: "300 MIL HOMENS", variant: "warning", subtitle: "Soldados, camponeses e condenados", appearAt: %s, disappearAt: end(3) - 4 }' % W("s4", 22),
    '{ text: "TERRA SOCADA · HANGTU", variant: "positive", subtitle: "Formas de madeira · pilões · camada por camada", appearAt: %s, disappearAt: end(4) - 4 }' % W("s5", 4),
    '{ text: "PEDRA E TIJOLO · MING", variant: "positive", subtitle: "Argamassa de cal + sopa de arroz glutinoso", appearAt: %s, disappearAt: end(5) - 4 }' % W("s6", 1),
    '{ text: "TUDO NAS CRISTAS", variant: "warning", subtitle: "Costas, cestas, burros · torres de vigia e fogueiras", appearAt: %s, disappearAt: end(6) - 4 }' % W("s7", 3),
    '{ text: "8.850 KM · MING", variant: "info", subtitle: "Hushan → Jiayuguan · 21.196 km no total", appearAt: %s, disappearAt: %s - 4 },\n      { text: "DEFENDER E CONTROLAR", variant: "positive", subtitle: "A fronteira norte da China, por dois mil anos", appearAt: %s, disappearAt: end(7) - 4 }' % (W("s8", 6), W("s8", 17), W("s8", 17)),
]
highlights = [
    '"DOIS", "MIL", "ANOS", "VINTE", "UM", "QUILÔMETROS", "MURALHA", "QUÊ", "COMO"',
    '"NORTE", "ESTEPE", "CAVALEIROS", "NÔMADES", "MONGÓIS", "PARAR"',
    '"DEFESA", "PORTÕES", "ROTA", "SEDA", "IMPOSTOS", "ENTRAVA", "SAÍA"',
    '"221", "CRISTO", "QIN", "SHI", "HUANG", "UNIFICOU", "NORTE", "300", "MIL", "SOLDADOS", "CAMPONESES", "CONDENADOS"',
    '"TERRA", "SOCADA", "BRITA", "PILÕES", "CAMADA", "FORMAS", "MADEIRA", "DURA", "PEDRA"',
    '"MING", "PEDRA", "TIJOLO", "ARGAMASSA", "CAL", "ARROZ", "GLUTINOSO"',
    '"CRISTAS", "MONTANHAS", "TIJOLO", "PEDRA", "CAL", "COSTAS", "CESTAS", "MÃO", "BURROS", "TORRES", "VIGIA", "FOGUEIRAS"',
    '"DOIS", "MIL", "ANOS", "OBRA", "8850", "QUILÔMETROS", "MING", "DINASTIAS", "DEFENDER", "CHINA", "CONTROLAR", "FRONTEIRA", "SABE"',
]
cues = [
    [narr("s1"), sfx("whoosh-soft", 0, 0.25), sfx("wind", 0, 0.16), sfx("paper", W("s1", 14), 0.2), sfx("badge", W("s1", 14), 0.28)],
    [narr("s2"), sfx("whoosh-soft", 0, 0.25), sfx("whoosh-big", W("s2", 2) + " + 4", 0.3), sfx("gallop", W("s2", 4), 0.26), sfx("badge", W("s2", 4), 0.28), sfx("gallop", W("s2", 9) + " + 6", 0.22)],
    [narr("s3"), sfx("whoosh-soft", 0, 0.25), sfx("gate", W("s3", 6), 0.3), sfx("badge", W("s3", 6), 0.28), sfx("ding", W("s3", 13), 0.2), sfx("paper", W("s3", 15), 0.18)],
    [narr("s4"), sfx("whoosh-soft", 0, 0.25), sfx("crumble", W("s4", 4) + " + 10", 0.2), sfx("rack", W("s4", 12) + " + 4", 0.2), sfx("rack", W("s4", 12) + " + 12", 0.2), sfx("badge", W("s4", 22), 0.28), sfx("thud", W("s4", 26), 0.18)],
    [narr("s5"), sfx("whoosh-soft", 0, 0.25), sfx("badge", W("s5", 4), 0.28), sfx("crumble", W("s5", 9), 0.16), sfx("thud", W("s5", 11), 0.24), sfx("thud", W("s5", 13), 0.24), sfx("thud", W("s5", 15), 0.24)],
    [narr("s6"), sfx("whoosh-soft", 0, 0.25), sfx("badge", W("s6", 1), 0.28), sfx("clank", W("s6", 8), 0.2), sfx("rack", W("s6", 16) + " + 4", 0.2), sfx("paper", W("s6", 22), 0.2), sfx("shimmer", W("s6", 26), 0.26), sfx("bubbles", W("s6", 28), 0.16)],
    [narr("s7"), sfx("whoosh-soft", 0, 0.25), sfx("wind", 0, 0.14), sfx("badge", W("s7", 3), 0.28), sfx("rack", W("s7", 10), 0.2), sfx("rack", W("s7", 14), 0.2), sfx("ignite", W("s7", 26), 0.26), sfx("crackle", W("s7", 26) + " + 8", 0.14)],
    [narr("s8"), sfx("whoosh-soft", 0, 0.25), sfx("badge", W("s8", 6), 0.28), sfx("paper", W("s8", 11), 0.2), sfx("badge", W("s8", 17), 0.28), sfx("shimmer", W("s8", 17), 0.22), sfx("final", W("s8", 25), 0.4), sfx("shimmer", W("s8", 25), 0.2)],
]

blocks = []
for i in range(8):
    k = "s%d" % (i + 1)
    J = "\n".join
    blocks.append(
        "  // ---------------------------------------------------------------- %s\n"
        "  {\n"
        '    id: "%s",\n'
        "    startFrame: sc(%d).from,\n"
        "    durationInFrames: sc(%d).durationInFrames,\n"
        '    voKey: "%s",\n'
        '    narration: "%s",\n'
        "    camera: {\n"
        '      projection: "perspective", movement: "%s",\n'
        "      keys: [\n"
        "        %s\n"
        "      ],\n"
        "    },\n"
        "    objects: [\n%s\n    ],\n"
        "    animations: [\n%s\n    ],\n"
        "    badges: [\n%s\n    ],\n"
        "    highlights: [%s],\n"
        "    captions: [\n%s\n    ],\n"
        "    audioCues: [\n%s\n    ],\n"
        "  },\n"
        % (titles[i], ids[i], i, i, k, N[k], movements[i], cams[i], J(obj_line(o) for o in objects[i]), J("      %s," % a for a in anims[i]),
           J("      %s," % b.rstrip(",") for b in badges[i].split(BSEP)), highlights[i], J("      %s," % c for c in caps(k, i)), J("      %s," % c for c in cues[i]))
    )

tail = OLD[OLD.index("\n\n// Verificação de integridade", OLD.index("const scenes: ScenePlan[]")):]
plan = header + poses + "// Verificação de integridade da timeline (executada ao importar): contígua, começa em 0, soma DURATION.\nconst scenes: ScenePlan[] = [\n" + "\n".join(blocks) + "];" + tail
(ROOT / "scene-plan.ts").write_text(plan, encoding="utf-8")
print("ok", {k: len(v.split()) for k, v in N.items()}, "total", sum(len(v.split()) for v in N.values()))
