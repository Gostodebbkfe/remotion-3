"""Gerador pontual do scene-plan.ts do vídeo 8 (Taj Mahal, Fase 1). Não faz parte do pipeline: o plano gerado é a fonte da
verdade e, a partir daqui, mudanças são feitas AQUI (nunca em scene-plan.ts à mão) e o gerador é re-rodado.
Uso: python3 scripts/gen-plan-taj.py && python3 scripts/sync-plan.py && python3 scripts/validate_plan.py
&& npx tsx scripts/plan-probe.ts && npx tsc --noEmit && npx eslint src

Lê scripts/narration.json e o cabeçalho de tipos/utilitários do plano do vídeo 4 (producao/chichen-itza), troca os imports
das constantes do mundo e escreve as 8 cenas (câmera, objetos, trilhas, badges, destaques, legendas em blocos <= 17
caracteres e cues de áudio). Os quadros das palavras W("sN", i) vêm do vo.json REAL (utils/timing.ts).
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
N = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))
OLD = (ROOT.parent / "chichen-itza" / "scene-plan.ts").read_text(encoding="utf-8")

PLANNED = [11.5, 10, 13, 11.5, 11, 10, 12, 11]
assert abs(sum(PLANNED) - 90) < 1e-9, sum(PLANNED)
FRAMES = [round(x * 30) for x in PLANNED]
assert sum(FRAMES) == 2700, FRAMES

# Quebras manuais de legenda (índice da 1ª palavra, texto) — sempre <= 17 caracteres.
MANUAL = {
    "s1": [(0, "Agra, Índia:"), (2, "um túmulo"), (4, "de mármore"), (6, "de setenta"), (8, "e três metros"), (11, "na margem"),
           (13, "de um rio."), (16, "Quatro séculos"), (18, "de enchentes,"), (20, "terremotos"), (21, "e poluição —"),
           (24, "e ele continua"), (27, "de pé."), (29, "Como?")],
    "s2": [(0, "Em 1631,"), (2, "Mumtaz Mahal"), (4, "morre ao dar"), (7, "à luz o décimo"), (11, "quarto filho."),
           (13, "Shah Jahan"), (15, "manda erguer"), (17, "o túmulo"), (19, "mais caro"), (21, "do império"),
           (23, "na margem"), (25, "do Yamuna.")],
    "s3": [(0, "O solo"), (2, "da margem"), (4, "é macio."), (6, "Os engenheiros"), (8, "cavam poços"), (10, "até a camada"),
           (13, "firme,"), (14, "enchem-nos"), (15, "de pedra"), (17, "e cal"), (19, "e erguem"), (21, "uma plataforma"),
           (23, "de arenito"), (25, "vermelho;"), (26, "sobre ela,"), (28, "o pedestal"), (30, "de mármore.")],
    "s4": [(0, "O mármore"), (2, "vem de Makrana,"), (5, "a quatrocentos"), (7, "quilômetros:"), (8, "mil elefantes"),
           (10, "e uma rampa"), (13, "de terra"), (15, "de dezesseis"), (17, "quilômetros."), (18, "O corpo"),
           (20, "do edifício"), (22, "é de tijolo;"), (25, "o mármore é só"), (29, "o revestimento.")],
    "s5": [(0, "Nesse mármore,"), (2, "quarenta e três"), (5, "pedras diferentes"), (7, "viram flores."), (9, "Versos do Alcorão"),
           (12, "em caligrafia"), (14, "contornam"), (15, "os portais."), (17, "E quatro"), (19, "minaretes"), (20, "emolduram"),
           (21, "o domo.")],
    "s6": [(0, "O jardim"), (2, "é um"), (4, "charbagh:"), (5, "quatro"), (6, "quadrantes"), (7, "cortados por"), (9, "um espelho"),
           (11, "d'água."), (12, "A mesquita"), (14, "de um lado,"), (17, "o jawab"), (19, "do outro —"), (22, "a simetria"),
           (24, "vale mais"), (26, "que a"), (28, "função.")],
    "s7": [(0, "O domo"), (2, "é duplo:"), (4, "duas cascas,"), (6, "uma dentro"), (8, "da outra."), (10, "Os minaretes"),
           (12, "foram erguidos"), (14, "com uma leve"), (17, "inclinação"), (18, "para fora:"), (20, "se um"),
           (22, "terremoto"), (23, "os derrubar,"), (25, "caem longe"), (27, "do túmulo.")],
    "s8": [(0, "Hoje, a"), (2, "poluição amarela"), (4, "o mármore"), (6, "e uma lama"), (9, "de argila"), (11, "o limpa."),
           (13, "Patrimônio"), (14, "da humanidade"), (16, "em 1983,"), (18, "sete milhões"), (20, "de visitas"),
           (22, "por ano."), (24, "Agora"), (25, "você sabe.")],
}


def caps(key, i):
    words = N[key].split()
    chunks_idx = MANUAL[key]
    rebuilt = []
    for n, (idx, text) in enumerate(chunks_idx):
        assert len(text) <= 17, (key, text)
        nxt = chunks_idx[n + 1][0] if n + 1 < len(chunks_idx) else len(words)
        assert " ".join(words[idx:nxt]) == text, (key, text, " ".join(words[idx:nxt]))
        rebuilt.append(text)
    chunks = [c.split() for c in rebuilt]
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


def Wp(k, i, n=0):
    return 'W("%s", %d)%s' % (k, i, (" + %d" % n) if n else "")


def lin(t, a, b, fa, fb, e="linear"):
    return 'lin("%s", %s, %s, %s, %s, "%s")' % (t, a, b, fa, fb, e)


def sfx(n, at, v):
    return 'sfx("%s", %s, %s)' % (n, at, v)


def narr(k):
    return 'narration("%s", "planned")' % k


# ---------------------------------------------------------------- cabeçalho (tipos + utilitários) do plano do vídeo 4
header = OLD[:OLD.index("/** Poses de câmera em comum")]
header = header.replace('import { CENOTE_CENTER, CENOTE_INNER, PYRAMID_HALF, QUARRY_TARGET } from "./src/components/siteConstants";',
                        'import { QUARRY, SHAH, TOMB } from "./src/components/siteConstants";')
assert "siteConstants" in header
header = re.sub(r"// scene-plan\.ts — Fase 1 \(roteiro, 2026-12-05\)\..*?câmera/áudio são LOCAIS à cena; startFrame é global\.",
                "// scene-plan.ts — Fase 1 (roteiro de 2026-12-08, vídeo 8). Contrato de dados; src/data/scenes.ts é a cópia em\n"
                "// sincronia (gere com `python3 scripts/sync-plan.py`). Vídeo 8 (\"Taj Mahal: como foi construído — e por que ele\n"
                "// ainda está de pé\"). Os imports apontam para utils/ do projeto e utils/timing.ts deriva os cortes do vo.json medido.\n"
                "// Frames de animações/badges/câmera/áudio são LOCAIS à cena; startFrame é global.", header, flags=re.S)
assert "Vídeo 8" in header
header = re.sub(r"plannedSeconds: \[.*?// soma 90 s → .*? = 2700 frames",
                "plannedSeconds: [11.5, 10, 13, 11.5, 11, 10, 12, 11], // soma 90 s → %s = 2700 frames (nominal; os cortes reais vêm do vo.json)" % "·".join(str(x) for x in FRAMES), header)
assert "plannedSeconds: [11.5" in header

# ---------------------------------------------------------------- poses + objetos
poses = '''/** Poses de câmera em comum entre as cenas (a última chave de uma cena = primeira da seguinte). Vídeo de DIA claro.
 *  Mundo (1 u3d = 1 m): x = leste, z = sul, y = cima. O rio Yamuna corre de leste a oeste em z −260…−140. O conjunto fica na
 *  margem sul: terraço de arenito vermelho x −160…160 / z −140…10 (topo y = 7); pedestal de mármore x −50…50 / z −110…−10
 *  (topo y = 8); o túmulo no centro (0, −60), com o domo até 73 m e quatro minaretes de 40 m nos cantos do pedestal
 *  (±44, −104) e (±44, −16). Jardim charbagh x −150…150 / z 10…310, com o espelho d'água em x ±7 / z 20…300 e o canal
 *  transversal em z = 160. Portão em (0, 310); mesquita em (−185, −60) e jawab em (185, −60); cidade de Agra ao sul
 *  (z > 330); pedreira de Makrana representada a oeste (x −700, z −60). Convenção orbit: az 0 = câmera no SUL (+z)
 *  olhando para o norte, az 90 = LESTE (+x), az 180 = NORTE (−z), az 270 = OESTE; elevação positiva = de cima. Quadro 9:16
 *  com FOV 24°: largura visível ≈ 0,24 × dist, altura ≈ 0,43 × dist — planos gerais a 500–1100 m, closes a 90–200 m. */
const P = {
  riverFront: orbit([0, 36, TOMB.z], 330, 180, 2), // na margem norte (Mehtab Bagh), ao nível do rio: o Taj inteiro, o rio em primeiro plano
  ganchoHigh: orbit([0, 25, 40], 520, 180, 18), // grua sobre o rio: o conjunto inteiro, o jardim e a cidade atrás
  siteWide: orbit([0, 30, 150], 700, 0, 26), // do sul, sobre a cidade: o terreno vazio, o rio e o forte
  shahView: orbit([1.5, 2.8, SHAH[2] + 1.3], 27, 268, 10), // de perfil, do oeste: o imperador aponta para a direita, sobre o terreno da obra
  softClose: orbit([0, 1.8, -60], 30, 318, 20), // close do terreno da obra: a pedra de prova afunda no solo macio
  terraceTop: orbit([0, 5, -30], 400, 160, 34), // de cima, do nordeste: as faixas do terraço subindo do rio para o sul e o pedestal
  quarryClose: orbit([QUARRY[0] + 4, 6, QUARRY[2]], 330, 30, 26), // a pedreira de Makrana de perto: blocos, elefantes e pedreiros
  foundationCut: orbit([0, -2, -70], 420, 180, 30), // no rio, olhando a margem de cima: o corte do solo e a grade de poços
  terraceClose: orbit([0, 18, TOMB.z], 280, 180, 6), // do rio: o terraço de arenito em primeiro plano e, sobre ele, o pedestal de mármore
  makranaMap: orbit([QUARRY[0] / 2, 1, QUARRY[2]], 1300, 0, 38), // plano geral do oeste, de cima: a pedreira, a rota e a obra (esquemático)
  rampView: orbit([0, 16, 5], 175, 300, 22), // do oeste, de cima: a rampa de terra encostada na face sul
  coreClose: orbit([-18, 25, TOMB.z], 200, 180, 6), // de norte, no corpo (deslocada para oeste): a seção mostra o núcleo de tijolo e a borda de mármore
  portalClose: orbit([0, 25, TOMB.z], 240, 0, 4), // do jardim, de frente para o portal sul: o arco, a caligrafia e as flores
  minaretsWide: orbit([0, 36, TOMB.z], 420, 20, 8), // do sudeste: os quatro minaretes emoldurando o domo
  symmetryView: orbit([0, 24, 30], 1000, 0, 22), // do sul, bem recuado: mesquita e jawab idênticos dos dois lados do pedestal
  gardenView: orbit([0, 20, 160], 380, 0, 14), // do sul, ao longo do espelho d'água: o Taj no fundo
  domeXray: orbit([0, 40, TOMB.z], 260, 180, 4), // de norte, no domo: a seção das duas cascas (corte em raio-x) e a borda de mármore do corpo
  tiltView: orbit([0, 30, TOMB.z], 400, 180, 10), // de norte, recuado: os minaretes e a inclinação
  todayView: orbit([0, 30, TOMB.z + 20], 380, 0, 9), // do sul do jardim (sobre o portão): o Taj de hoje em cima, os selos e o contador embaixo
};

const OBJ = {
  terrain: { id: "terrain", type: "planície-de-agra-e-margem-do-yamuna", visible: true },
  river: { id: "river", type: "rio-yamuna-correndo-de-leste-a-oeste", visible: true },
  terrace: { id: "terrace", type: "terraço-de-arenito-vermelho-95-m-×-95-m", visible: true },
  plinth: { id: "plinth", type: "pedestal-de-mármore-100-m-×-100-m", visible: true },
  tomb: { id: "tomb", type: "túmulo-planta-quadrada-cantos-chanfrados-núcleo-de-tijolo-revestimento-de-mármore", visible: true },
  dome: { id: "dome", type: "domo-duplo-casca-interna-de-24-m-e-casca-externa-bulbosa-73-m-pináculo-dourado", visible: true },
  minarets: { id: "minarets", type: "quatro-minaretes-de-40-m-nos-cantos-do-pedestal", visible: true },
  garden: { id: "garden", type: "charbagh-300-m-×-300-m-quatro-quadrantes-canais-e-espelho-d'água", visible: true },
  mosque: { id: "mosque", type: "mesquita-de-arenito-vermelho-a-oeste", visible: true },
  jawab: { id: "jawab", type: "jawab-espelho-da-mesquita-a-leste", visible: true },
  gateway: { id: "gateway", type: "portão-darwaza-de-arenito-vermelho-ao-sul", visible: true },
  people: { id: "people", type: "gente-do-diorama-operários-elefantes-turistas", visible: true },
  quarry: { id: "quarry", type: "pedreira-de-makrana-a-oeste-com-blocos-de-mármore", visible: true },
  scaffold: { id: "scaffold", type: "andaimes-de-madeira-da-obras", visible: true },
};

'''

ids = ["scene-01-gancho", "scene-02-local", "scene-03-fundacao", "scene-04-marmore", "scene-05-detalhe", "scene-06-jardim",
       "scene-07-pe", "scene-08-hoje"]
titles = [
    "1 · gancho: um túmulo de mármore de 73 m na margem do Yamuna; quatro séculos de enchentes, terremotos e poluição — Como?",
    "2 · por quê (ali): 1631, Mumtaz Mahal morre; Shah Jahan escolhe a margem do rio, em frente ao palácio",
    "3 · como (1): a fundação em poços de alvenaria, a plataforma de arenito e o pedestal de mármore",
    "4 · como (2): o mármore de Makrana (400 km, mil elefantes, rampa de 16 km), o núcleo de tijolo e o revestimento",
    "5 · como (3): pietra dura (43 pedras), caligrafia do Alcorão e os quatro minaretes de 40 m",
    "6 · como (4): o charbagh de 300 m, o espelho d'água, a mesquita e o jawab — a simetria",
    "7 · por que ainda está de pé: domo duplo, minaretes inclinados para fora e o rio na fundação",
    "8 · hoje: a poluição que amarela o mármore, a lama de argila, 1983 e 7 milhões de visitas — agora você sabe",
]

cams = [
    # s1: do rio, baixo (o Taj refletido); sobe em grua no "Quatro séculos" (W16) e fica no plano geral até o "Como?"
    'key(0, P.riverFront), key(10, P.riverFront, "linear"), key(%s, P.ganchoHigh, "soft"), key(end(0) - 1, P.ganchoHigh, "linear"),'
    % (W("s1", 16),),
    # s2: close do imperador na margem (W0→W16; ele aponta para o terreno em "manda erguer"); recuo para o terreno vazio visto do sul
    'key(0, P.ganchoHigh), key(6, P.shahView, "soft"), key(%s, P.shahView, "linear"), key(%s, P.siteWide, "inOut"), key(end(1) - 1, P.siteWide, "linear")'
    % (W("s2", 16), W("s2", 20)),
    # s3: o solo macio de perto (W0→W6), o corte do solo no rio (W8→W17), o terraço de perto (W18) e o pedestal (W26)
    'key(0, P.siteWide), key(6, P.softClose, "soft"), key(%s, P.softClose, "linear"), key(%s, P.foundationCut, "inOut"), key(%s, P.foundationCut, "linear"), key(%s, P.terraceTop, "soft"), key(end(2) - 1, P.terraceTop, "linear")'
    % (W("s3", 6), W("s3", 8), W("s3", 15), W("s3", 18)),
    # s4: a pedreira de perto (W0→W5), o mapa Makrana → Agra (W5→W11), a rampa (W13→W18), o núcleo de tijolo e o revestimento (W21)
    'key(0, P.terraceTop), key(6, P.quarryClose, "soft"), key(%s, P.quarryClose, "linear"), key(%s, P.makranaMap, "inOut"), key(%s, P.makranaMap, "linear"), key(%s, P.rampView, "inOut"), key(%s, P.rampView, "linear"), key(%s, P.coreClose, "soft"), key(end(3) - 1, P.coreClose, "linear")'
    % (W("s4", 5), W("s4", 9), W("s4", 11), W("s4", 13), W("s4", 18), W("s4", 21)),
    # s5: o portal de frente (W0→W8), as flores (W6→W14), a caligrafia (W15) e os minaretes (W22)
    'key(0, P.coreClose), key(6, P.portalClose, "soft"), key(%s, P.portalClose, "linear"), key(%s, P.minaretsWide, "soft"), key(end(4) - 1, P.minaretsWide, "linear"),'
    % (W("s5", 15), W("s5", 17)),
    # s6: o jardim de cima, ao longo do espelho d'água (W4); a mesquita e o jawab (W14/W17) no plano geral da simetria
    'key(0, P.minaretsWide), key(6, P.gardenView, "soft"), key(%s, P.gardenView, "linear"), key(%s, P.symmetryView, "soft"), key(end(5) - 1, P.symmetryView, "linear"),'
    % (W("s6", 13), W("s6", 17)),
    # s7: o domo em raio-x (W6), os minaretes e a inclinação (W17), o terremoto (W24)
    'key(0, P.symmetryView), key(6, P.domeXray, "soft"), key(%s, P.domeXray, "linear"), key(%s, P.tiltView, "soft"), key(end(6) - 1, P.tiltView, "linear"),'
    % (W("s7", 16), W("s7", 17)),
    # s8: o Taj de hoje, do jardim (W0), a lama de argila (W8) e o fecho
    'key(0, P.tiltView), key(6, P.todayView, "soft"), key(end(7) - 1, P.todayView, "linear"),',
]
movements = ["vertical", "orbit", "dolly-in", "orbit", "orbit", "dolly-in", "orbit", "dolly-in"]

BASE = [(o, None) for o in ["terrain", "river", "terrace", "plinth", "tomb", "dome", "minarets", "garden", "mosque", "jawab", "gateway", "people", "quarry", "scaffold"]]


def O(oid, state=None):
    return (oid, state)


objects = [
    BASE,  # s1 — hoje: tudo erguido
    BASE,  # s2 — 1631: o terreno vazio (as trilhas é que escondem a obra)
    BASE,  # s3 — a fundação e o terraço
    BASE,  # s4 — Makrana, a rampa, o núcleo e o revestimento
    BASE,  # s5 — pietra dura, caligrafia e minaretes
    BASE,  # s6 — o charbagh, a mesquita e o jawab
    BASE,  # s7 — o domo em raio-x e o terremoto
    BASE,  # s8 — hoje
]

# trilhas: (alvo, valor no início de cada cena) — o estado "hoje" é o padrão; cada cena sobrescreve
Z = [("foundation.wells", "1", "1"), ("foundation.fill", "1", "1"), ("terrace.build", "1", "1"), ("plinth.build", "1", "1"),
     ("core.build", "1", "1"), ("veneer.build", "1", "1"), ("dome.build", "1", "1"), ("minarets.build", "1", "1"),
     ("decor.flowers", "1", "1"), ("decor.calligraphy", "1", "1"), ("garden.canals", "1", "1"), ("garden.pool", "1", "1"),
     ("mosque.on", "1", "1"), ("jawab.on", "1", "1"), ("gateway.build", "1", "1"), ("quarry.on", "0", "0"),
     ("dome.xray", "0", "0"), ("minarets.tilt", "0", "0"), ("quake.on", "0", "0"), ("minarets.fall", "0", "0"),
     ("ramp.on", "0", "0"), ("pollution.tint", "0.25", "0.25"), ("mudpack.on", "0", "0"), ("counter.visits", "0", "0"),
     ("ruler.reveal", "0", "0"), ("today.on", "1", "1"), ("fade", "0", "0"),
     ("flood.on", "0", "0"), ("dust.on", "0", "0"), ("soft.probe", "0", "0"), ("shah.point", "0", "0"), ("caravan.on", "0", "0"), ("shah.on", "0", "0")]


def state(**kw):
    """Trilhas de estado no início da cena (0→2 frames), com sobreposições nomeadas (underscore → ponto)."""
    d = {t: (a, b) for t, a, b in Z}
    for k, v in kw.items():
        d[k.replace("_", ".")] = (str(v), str(v))
    return [(t, "0", "2", a, b) for t, (a, b) in d.items()]


anims = [
    # s1 — hoje: a régua 73 m sobe no "setenta e três metros" (W7→W10)
    state() + [("ruler.reveal", W("s1", 7), W("s1", 10), "0", "1", "inOut"),
     # os três desastres do gancho: a enchente sobe no "enchentes" (W18), o chão treme com poeira no "terremotos" (W20), o mármore
     # amarela na "poluição" (W21) e volta a ser branco no "e ele continua de pé" (W24)
     ("flood.on", W("s1", 18), W("s1", 19), "0", "1", "inOut"), ("flood.on", W("s1", 20), W("s1", 21), "1", "0", "inOut"),
     ("quake.on", W("s1", 20), Wp("s1", 20, 15), "0", "1", "linear"), ("quake.on", W("s1", 21), Wp("s1", 21, 15), "1", "0", "linear"),
     ("dust.on", W("s1", 20), Wp("s1", 20, 15), "0", "1", "linear"), ("dust.on", Wp("s1", 21, 15), W("s1", 23), "1", "0", "linear"),
     ("pollution.tint", W("s1", 21), W("s1", 23), "0.25", "0.95", "linear"), ("pollution.tint", W("s1", 24), W("s1", 26), "0.95", "0.25", "linear")],
    # s2 — 1631: o terreno vazio; o selo 1631 (W2) e o terreno da obra acendem no "margem do Yamuna" (W20)
    state(foundation_wells=0, foundation_fill=0, terrace_build=0, plinth_build=0, core_build=0, veneer_build=0, dome_build=0,
          minarets_build=0, decor_flowers=0, decor_calligraphy=0, garden_canals=0, garden_pool=0, mosque_on=0, jawab_on=0,
          gateway_build=0, pollution_tint=0, today_on=0) +
    [("shah.on", 1, 8, "0", "1", "linear"), ("shah.point", W("s2", 13), W("s2", 15), "0", "1", "inOut")],
    # s3 — os poços (W8→W12), o aterro (W12→W15), a plataforma (W18→W24) e o pedestal (W26→W29)
    state(foundation_wells=0, foundation_fill=0, terrace_build=0, plinth_build=0, core_build=0, veneer_build=0, dome_build=0,
          minarets_build=0, decor_flowers=0, decor_calligraphy=0, garden_canals=0, garden_pool=0, mosque_on=0, jawab_on=0,
          gateway_build=0, pollution_tint=0, today_on=0) +
    [("foundation.wells", W("s3", 8), W("s3", 12), "0", "1", "linear"), ("foundation.fill", W("s3", 12), W("s3", 15), "0", "1", "linear"),
     ("terrace.build", W("s3", 18), W("s3", 24), "0", "1", "linear"), ("plinth.build", W("s3", 26), W("s3", 29), "0", "1", "inOut"),
     ("soft.probe", W("s3", 1), W("s3", 5), "0", "1", "linear")],
    # s4 — a pedreira (W3→W6), a rampa (W13→W18), o núcleo (W18→W24) e o revestimento (W24→W29)
    state(core_build=0, veneer_build=0, dome_build=0, dome_xray=0, minarets_build=0, decor_flowers=0, decor_calligraphy=0, garden_canals=0,
          garden_pool=0, mosque_on=0, jawab_on=0, gateway_build=0, pollution_tint=0, today_on=0, ramp_on=0) +
    [("quarry.on", 1, W("s4", 4), "0", "1", "linear"), ("quarry.on", W("s4", 12), W("s4", 14), "1", "0", "linear"),
     ("caravan.on", W("s4", 8), W("s4", 13), "0", "1", "linear"),   # a fila de elefantes cruza o terraço até a rampa
     ("ramp.on", W("s4", 13), W("s4", 18), "0", "1", "linear"),
     ("core.build", W("s4", 18), W("s4", 24), "0", "1", "linear"), ("veneer.build", W("s4", 24), W("s4", 29), "0", "1", "linear"),
     ("dome.build", W("s4", 29), "end(3) - 1", "0", "1", "linear"),
     # "o mármore é só o revestimento": um corte no corpo mostra o núcleo de tijolo sob a pele de mármore (seção)
     ("dome.xray", W("s4", 24), W("s4", 26), "0", "1", "inOut"), ("dome.xray", W("s4", 30), "end(3) - 1", "1", "0", "inOut")],
    # s5 — as flores (W6→W14), a caligrafia (W15→W21) e os minaretes (W22→W28)
    state(dome_build=1, minarets_build=0, decor_flowers=0, decor_calligraphy=0, garden_canals=0, garden_pool=0, mosque_on=0,
          jawab_on=0, gateway_build=0, pollution_tint=0, today_on=0, ramp_on=0) +
    [("decor.flowers", W("s5", 6), W("s5", 14), "0", "1", "linear"), ("decor.calligraphy", W("s5", 15), W("s5", 21), "0", "1", "linear"),
     ("minarets.build", W("s5", 17), W("s5", 22), "0", "1", "linear")],
    # s6 — os canais (W4→W10), o espelho d'água (W9→W13), a mesquita (W14) e o jawab (W17)
    state(dome_build=1, minarets_build=1, decor_flowers=1, decor_calligraphy=1, garden_canals=0, garden_pool=0, mosque_on=0,
          jawab_on=0, gateway_build=0, pollution_tint=0, today_on=0) +
    [("garden.canals", W("s6", 4), W("s6", 10), "0", "1", "linear"), ("garden.pool", W("s6", 9), W("s6", 13), "0", "1", "inOut"),
     ("mosque.on", W("s6", 14), W("s6", 17), "0", "1", "inOut"), ("jawab.on", W("s6", 17), W("s6", 20), "0", "1", "inOut")],
    # s7 — o domo em raio-x (W6→W14), a inclinação (W17→W23), o terremoto (W24→W30) e os minaretes caindo (W26→W32)
    state(dome_build=1, minarets_build=1, garden_canals=1, garden_pool=1, mosque_on=1, jawab_on=1, gateway_build=1, pollution_tint=0, today_on=0) +
    [("dome.xray", W("s7", 6), W("s7", 14), "0", "1", "inOut"), ("dome.xray", W("s7", 16), W("s7", 18), "1", "0", "inOut"),
     ("minarets.tilt", W("s7", 17), W("s7", 23), "0", "1", "inOut"), ("quake.on", W("s7", 24), W("s7", 28), "0", "1", "linear"),
     ("minarets.fall", W("s7", 26), W("s7", 28), "0", "1", "inOut")],
    # s8 — a poluição (W2→W8), a lama de argila (W8→W14) e o contador de visitas (W18→W22)
    state(dome_xray=0, minarets_tilt=0, quake_on=0, minarets_fall=0, pollution_tint=0.25, today_on=1) +
    [("pollution.tint", W("s8", 2), W("s8", 8), "0.25", "0.85", "linear"), ("mudpack.on", W("s8", 8), W("s8", 14), "0", "1", "inOut"),
     ("mudpack.on", W("s8", 14), W("s8", 16), "1", "0", "inOut"), ("counter.visits", W("s8", 18), W("s8", 22), "0", "1", "linear")],
]

badges = [
    [("TAJ MAHAL · 73 M", "info", "Mausoléu de Mumtaz Mahal · Agra, Índia · 1632–1653", Wp("s1", 2, 1), "end(0) - 4")],
    [("1631", "info", "Mumtaz Mahal morre em Burhanpur", Wp("s2", 2, 1), W("s2", 8)),
     ("SHAH JAHAN · IMPERADOR", "info", "Manda erguer o túmulo mais caro do império", Wp("s2", 12, 1), W("s2", 19)),
     ("O LOCAL", "info", "Margem sul do Yamuna, em Agra", Wp("s2", 20, 1), "end(1) - 4")],
    [("SOLO MACIO", "negative", "A margem do rio cede: não aguenta o peso", Wp("s3", 1, 1), W("s3", 7)),
     ("POÇOS DE ALVENARIA", "info", "Enchidos de pedra e cal até a camada firme", Wp("s3", 8, 1), W("s3", 17)),
     ("TERRAÇO DE ARENITO", "positive", "Contém a margem: o conjunto fica em cima", Wp("s3", 18, 1), W("s3", 25)),
     ("PEDESTAL · 95 M", "info", "Mármore, 7 m de altura: a base do edifício", Wp("s3", 26, 1), "end(2) - 4")],
    [("MAKRANA · 400 KM", "info", "Mármore branco levado por elefantes", Wp("s4", 3, 1), W("s4", 12)),
     ("RAMPA DE TERRA · 16 KM", "positive", "Para erguer os blocos até o domo", Wp("s4", 13, 1), W("s4", 18)),
     ("NÚCLEO DE TIJOLO", "info", "O mármore é revestimento, não estrutura", Wp("s4", 19, 1), "end(3) - 4")],
    [("PIETRA DURA · 43 PEDRAS", "info", "Lápis-lazúli, jade, turquesa, cornalina", Wp("s5", 6, 1), W("s5", 14)),
     ("CALIGRAFIA", "info", "Versos do Alcorão em mármore negro", Wp("s5", 15, 1), W("s5", 21)),
     ("4 MINARETES · 40 M", "positive", "Afastados do túmulo, nos cantos", Wp("s5", 17, 1), "end(4) - 4")],
    [("CHARBAGH · 300 M", "info", "Quatro quadrantes, quatro canais", Wp("s6", 4, 1), W("s6", 13)),
     ("MESQUITA + JAWAB", "info", "Idênticos dos dois lados: a simetria manda", Wp("s6", 14, 1), "end(5) - 4")],
    [("DOMO DUPLO", "info", "A de dentro é mais baixa (24 m); a de fora dá o perfil", Wp("s7", 6, 1), W("s7", 16)),
     ("MINARETES INCLINADOS", "positive", "Se caírem, caem longe do túmulo", Wp("s7", 17, 1), W("s7", 23)),
     ("RESISTIU", "positive", "Terremotos e enchentes: o túmulo fica", Wp("s7", 24, 1), "end(6) - 4")],
    [("POLUIÇÃO", "negative", "O mármore branco vira amarelo", Wp("s8", 2, 1), W("s8", 8)),
     ("LAMA DE ARGILA", "positive", "Mud pack: a limpeza tradicional do Taj", Wp("s8", 8, 1), W("s8", 14)),
     ("PATRIMÔNIO 1983", "info", "UNESCO · 7 milhões de visitas por ano", Wp("s8", 15, 1), "end(7) - 4")],
]

highlights = [
    ["AGRA", "ÍNDIA", "MÁRMORE", "RIO", "SÉCULOS", "ENCHENTES", "TERREMOTOS", "POLUIÇÃO", "PÉ", "COMO"],
    ["MUMTAZ", "MAHAL", "SHAH", "JAHAN", "YAMUNA", "IMPÉRIO", "TÚMULO"],
    ["SOLO", "MARGEM", "ENGENHEIROS", "POÇOS", "CAMADA", "FIRME", "PEDRA", "CAL", "PLATAFORMA", "ARENITO", "PEDESTAL", "MÁRMORE"],
    ["MAKRANA", "QUILÔMETROS", "ELEFANTES", "RAMPA", "TERRA", "CORPO", "TIJOLO", "REVESTIMENTO"],
    ["MÁRMORE", "PEDRAS", "FLORES", "ALCORÃO", "CALIGRAFIA", "PORTAIS", "MINARETES", "DOMO"],
    ["JARDIM", "CHARBAGH", "QUADRANTES", "ESPELHO", "MESQUITA", "JAWAB", "SIMETRIA"],
    ["DOMO", "CASCAS", "MINARETES", "INCLINAÇÃO", "TERREMOTO", "TÚMULO"],
    ["POLUIÇÃO", "AMARELA", "MÁRMORE", "LAMA", "ARGILA", "PATRIMÔNIO", "1983", "MILHÕES", "VISITAS", "AGORA", "SABE"],
]

audio = [
    [narr("s1"), sfx("whoosh", 0, 0.3), sfx("river-lap", 2, 0.22), sfx("badge", Wp("s1", 2, 1), 0.28),
     sfx("ruler-rise", W("s1", 7), 0.26), sfx("whoosh-soft", W("s1", 16), 0.24), sfx("badge", Wp("s1", 16, 1), 0.22),
     sfx("question", W("s1", 29), 0.3)],
    [narr("s2"), sfx("whoosh-soft", 0, 0.25), sfx("card", W("s2", 0), 0.26), sfx("badge", Wp("s2", 2, 1), 0.28),
     sfx("river-lap", W("s2", 20), 0.22), sfx("badge", Wp("s2", 20, 1), 0.28)],
    [narr("s3"), sfx("whoosh-soft", 0, 0.25), sfx("hammer", W("s3", 8), 0.26), sfx("badge", Wp("s3", 8, 1), 0.28),
     sfx("fill", W("s3", 12), 0.26), sfx("stone-drop", W("s3", 14), 0.28), sfx("build-rumble", W("s3", 18), 0.24),
     sfx("badge", Wp("s3", 18, 1), 0.28), sfx("stone-drop", W("s3", 22), 0.26), sfx("badge", Wp("s3", 26, 1), 0.28),
     sfx("shimmer", W("s3", 28), 0.22)],
    [narr("s4"), sfx("whoosh-soft", 0, 0.25), sfx("badge", Wp("s4", 2, 1), 0.28), sfx("elephant-steps", W("s4", 8), 0.3),
     sfx("elephant-call", W("s4", 10), 0.22), sfx("wood-beam", W("s4", 12), 0.26), sfx("badge", Wp("s4", 12, 1), 0.28),
     sfx("build-rumble", W("s4", 18), 0.24), sfx("badge", Wp("s4", 19, 1), 0.28), sfx("stone-drop", W("s4", 24), 0.26),
     sfx("shimmer", W("s4", 25), 0.26)],
    [narr("s5"), sfx("whoosh-soft", 0, 0.25), sfx("chisel", W("s5", 2), 0.22), sfx("badge", Wp("s5", 2, 1), 0.28),
     sfx("shimmer", W("s5", 5), 0.22), sfx("badge", Wp("s5", 9, 1), 0.28), sfx("chisel-2", W("s5", 11), 0.22),
     sfx("chisel-2", W("s5", 13), 0.22), sfx("wood-beam", W("s5", 17), 0.26), sfx("badge", Wp("s5", 17, 1), 0.28), sfx("ding", W("s5", 21), 0.22)],
    [narr("s6"), sfx("whoosh-soft", 0, 0.25), sfx("water-flow", W("s6", 4), 0.22), sfx("badge", Wp("s6", 4, 1), 0.28),
     sfx("fill", W("s6", 9), 0.24), sfx("badge", Wp("s6", 12, 1), 0.28), sfx("ding", W("s6", 12), 0.22),
     sfx("ding", W("s6", 17), 0.22), sfx("badge", Wp("s6", 17, 1), 0.28)],
    [narr("s7"), sfx("whoosh-soft", 0, 0.25), sfx("ding", W("s7", 4), 0.22), sfx("ding", W("s7", 6), 0.22),
     sfx("badge", Wp("s7", 4, 1), 0.28), sfx("wind", W("s7", 14), 0.2), sfx("badge", Wp("s7", 17, 1), 0.28),
     sfx("quake", W("s7", 22), 0.36), sfx("stone-crash", W("s7", 25), 0.32), sfx("badge", Wp("s7", 22, 1), 0.28)],
    [narr("s8"), sfx("whoosh-soft", 0, 0.25), sfx("crowd-today", W("s8", 0), 0.18), sfx("badge", Wp("s8", 2, 1), 0.28),
     sfx("plaster-sweep", W("s8", 8), 0.24), sfx("badge", Wp("s8", 8, 1), 0.28), sfx("badge", Wp("s8", 15, 1), 0.28),
     sfx("camera-click", W("s8", 18), 0.22), sfx("shimmer", W("s8", 24), 0.22), sfx("final", W("s8", 25), 0.3)],
]

# ---------------------------------------------------------------- montagem
out = [header, poses, "const scenes: ScenePlan[] = [\n"]
for i in range(8):
    k = "s%d" % (i + 1)
    out.append("  // ---------------------------------------------------------------- %s\n" % titles[i])
    out.append("  {\n    id: \"%s\",\n    startFrame: sc(%d).from,\n    durationInFrames: sc(%d).durationInFrames,\n    voKey: \"%s\",\n    narration: \"%s\",\n" % (ids[i], i, i, k, N[k]))
    out.append("    camera: {\n      projection: \"perspective\", movement: \"%s\",\n      keys: [\n        %s\n      ],\n    },\n" % (movements[i], cams[i]))
    objs = []
    for o in objects[i]:
        if len(o) == 1 or o[1] is None:
            objs.append("OBJ.%s" % o[0])
        elif len(o) == 2:
            objs.append('{ ...OBJ.%s, state: { start: "%s", end: "%s" } }' % (o[0], o[1][0], o[1][1]))
        else:
            objs.append('{ id: "%s", type: "%s", visible: true, state: { start: "%s", end: "%s" } }' % o)
    out.append("    objects: [\n      %s,\n    ],\n" % ",\n      ".join(objs))
    lines = []
    for a in anims[i]:
        t, s0, s1, f0, f1 = a[:5]
        e = a[5] if len(a) > 5 else "linear"
        lines.append(lin(t, s0, s1, f0, f1, e))
    out.append("    animations: [\n      %s,\n    ],\n" % ",\n      ".join(lines))
    bl = []
    for text, variant, sub, ap, dis in badges[i]:
        bl.append('{ text: "%s", variant: "%s", subtitle: "%s", appearAt: %s, disappearAt: %s }' % (text, variant, sub, ap, dis))
    out.append("    badges: [\n      %s,\n    ],\n" % ",\n      ".join(bl))
    out.append("    highlights: [%s],\n" % ", ".join('"%s"' % h for h in highlights[i]))
    out.append("    captions: [\n      %s,\n    ],\n" % ",\n      ".join(caps(k, i)))
    out.append("    audioCues: [\n      %s,\n    ],\n" % ",\n      ".join(audio[i]))
    out.append("  },\n")
out.append("];\n\n")
tail_start = OLD.rindex("// Verificação de integridade da timeline (executada ao importar)")
out.append(OLD[tail_start:])
text = "".join(out)
(ROOT / "scene-plan.ts").write_text(text, encoding="utf-8")
nb = sum(len(b) for b in badges)
for b in badges:
    for bb in b:
        assert len(bb[0]) <= 24, bb[0]
print("scene-plan.ts gerado:", len(text.splitlines()), "linhas ·", sum(len(v.split()) for v in N.values()), "palavras ·", nb, "badges")
