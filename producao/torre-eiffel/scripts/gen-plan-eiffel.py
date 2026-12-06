"""Gerador pontual do scene-plan.ts do vídeo 4 (Torre Eiffel, Fase 1). Não faz parte do pipeline: o plano gerado é a
fonte da verdade e deve ser editado à mão a partir daqui (como no vídeo 3 v2). Uso: python3 scripts/gen-plan-eiffel.py

Lê scripts/narration.json e o cabeçalho de tipos/utilitários do plano do vídeo 3 v2 (producao/muralha-da-china-2),
troca os imports das constantes do mundo e escreve as 8 cenas (câmera, objetos, trilhas, badges, destaques,
legendas em blocos <= 17 caracteres e cues de áudio). Depois: python3 scripts/sync-plan.py && python3 scripts/validate_plan.py
&& npx tsx scripts/plan-probe.ts.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
N = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))
OLD = (ROOT.parent / "muralha-da-china-2" / "scene-plan.ts").read_text(encoding="utf-8")

PLANNED = [10, 10.5, 11, 11.5, 10.5, 13, 11.5, 12]
assert abs(sum(PLANNED) - 90) < 1e-9, sum(PLANNED)
FRAMES = [round(x * 30) for x in PLANNED]
assert sum(FRAMES) == 2700, FRAMES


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


# ---------------------------------------------------------------- cabeçalho (tipos + utilitários) do plano do vídeo 3 v2
header = OLD[:OLD.index("/** Poses de câmera em comum")]
header = header.replace('import { CUT_TARGET, GATE_TARGET } from "./src/components/wallConstants";',
                        'import { RIVET_TARGET, TOWER_MID, TOWER_TOP, YARD_TARGET } from "./src/components/towerConstants";')
assert 'towerConstants' in header
header = re.sub(r"// scene-plan\.ts — Fase 1 \(roteiro v2, 2026-12-04\)\..*?Frames de animações/badges/\n// câmera/áudio são LOCAIS à cena; startFrame é global\.",
                "// scene-plan.ts — Fase 1 (roteiro, 2026-12-05). Contrato de dados; src/data/scenes.ts é a cópia em sincronia\n"
                "// (gere com `python3 scripts/sync-plan.py`). Vídeo 4 (\"A Torre Eiffel: como foi construída — e por que ainda está lá\").\n"
                "// Os imports apontam para utils/ do projeto e utils/timing.ts deve ser configurado com TIMING_PLAN abaixo. Frames de animações/badges/\n"
                "// câmera/áudio são LOCAIS à cena; startFrame é global.", header, flags=re.S)
assert "Vídeo 4" in header
header = re.sub(r"plannedSeconds: \[.*?\], // soma 90 s → .*? = 2700 frames",
                "plannedSeconds: [10, 10.5, 11, 11.5, 10.5, 13, 11.5, 12], // soma 90 s → %s = 2700 frames" % "·".join(str(x) for x in FRAMES), header)
assert "plannedSeconds: [10, 10.5, 11, 11.5" in header
header = header.replace('theme: "low-poly-3d"', 'theme: "low-poly-3d"')

# ---------------------------------------------------------------- poses, objetos
poses = '''/** Poses de câmera em comum entre cenas (a última chave de uma cena = primeira da seguinte). Tudo de DIA.
 *  Mundo: centro da base da torre na origem; 1 u3d = 2,5 m (torre 120 u3d; base ±25). Sena ao NORTE (−z), Trocadéro
 *  além do rio, Champ de Mars ao SUL (+z, pavilhões da Exposição de 1889). Azimute 180° = câmera no lado do Sena. */
const P = {
  // s1 — gancho: a torre completa em 1889, do Trocadéro (norte); dolly-in e o olhar sobe até o topo
  hookFar: orbit([0, 58, 0], 350, 168, 6),
  hookTilt: orbit([0, 78, 0], 250, 176, 3),
  // s2 — por quê (1): do Champ de Mars (sul), a torre como arco de entrada da Exposição; depois por baixo do arco
  fairWide: orbit([0, 42, 24], 300, 38, 8),
  underArch: orbit([0, 20, 0], 42, 182, -24),
  // s3 — por quê (2): o protesto — do lado do Sena, a torre volta a ser só as 4 bases (janeiro de 1887) sob o jornal
  protestView: orbit([0, 8, 0], 220, 200, 8),
  // s4 — como (1): as bases — os pilares do lado do rio; corte do solo com a cápsula de ar comprimido
  foundWide: orbit([0, 5, -20], 230, 200, 10),
  caissonClose: orbit([-18, -3.5, -17], 30, 212, 7),
  // s5 — como (2): as peças — pátio a sul da torre (pilhas de peças, desenhos); close com a planta
  yardWide: orbit(YARD_TARGET, 58, 6, 14),
  yardClose: orbit([-6, 5, 30], 38, 18, 10),
  // s6 — como (3): a montagem — a torre sobe vista do Trocadéro; close da turma de rebites na viga do 1º andar
  assemblyWide: orbit([0, 36, 0], 300, 206, 8),
  assemblyHigh: orbit([0, 70, 0], 330, 214, 7),
  rivetClose: orbit(RIVET_TARGET, 26, 64, 9),
  // s7 — como (4): o topo em março de 1889; depois a torre inteira de lado, com o vento
  topView: orbit(TOWER_TOP, 74, 150, 5),
  windView: orbit(TOWER_MID, 330, 96, 4),
  // s8 — por que ainda está lá: 1909 → hoje; a antena cresce, a Exposição some, Paris moderna
  todayFar: orbit([0, 62, 0], 340, 166, 6),
  endFar: orbit([0, 54, 0], 300, 158, 5),
};

const OBJ = {
  ground: { id: "ground", type: "champ-de-mars-sena-trocadero-base-do-diorama", visible: true },
  city: { id: "city", type: "paris-low-poly-blocos-haussmannianos", visible: true },
  river: { id: "river", type: "sena-com-pont-diena", visible: true },
  tower: { id: "tower", type: "torre-eiffel-herói-treliça-3-andares", visible: true },
  fair: { id: "fair", type: "pavilhões-da-exposição-universal-1889", visible: true },
  foundations: { id: "foundations", type: "4-bases-de-alvenaria-corte-do-solo-com-cápsula", visible: true },
  factory: { id: "factory", type: "fábrica-de-levallois-perret-esquemática", visible: true },
  yard: { id: "yard", type: "pátio-de-peças-pré-fabricadas-e-desenhos", visible: true },
  cranes: { id: "cranes", type: "guindastes-trepadores-nas-pernas", visible: true },
  scaffold: { id: "scaffold", type: "andaimes-de-madeira-do-1º-andar", visible: true },
  crew: { id: "crew", type: "turma-de-rebites-4-homens-e-fornalha", visible: true },
  wind: { id: "wind", type: "linhas-de-vento-esquemáticas", visible: true },
  flag: { id: "flag", type: "bandeira-francesa-no-topo-1889", visible: true },
  haze: { id: "haze", type: "névoa-de-altitude-esquemática", visible: true },
};

'''

ids = ["scene-01-gancho", "scene-02-exposicao", "scene-03-protesto", "scene-04-bases", "scene-05-pecas", "scene-06-montagem", "scene-07-topo", "scene-08-fecho"]
titles = [
    "1 · gancho: 300 metros em 1889, com 20 anos de prazo",
    "2 · por quê (1): a Exposição Universal e o concurso",
    "3 · por quê (2): o protesto dos artistas e o contrato de 20 anos",
    "4 · como (1): as bases — cápsulas de ar comprimido sob o Sena",
    "5 · como (2): 18.038 peças prontas da fábrica",
    "6 · como (3): dois anos de montagem, guindastes e rebites",
    "7 · como (4): o topo — as curvas calculadas para o vento",
    "8 · por que ainda está lá: 1909, telégrafo sem fio → hoje",
]
cams = [
    'key(0, P.hookFar), key(%s + 6, P.hookTilt, "soft"), key(end(0), P.hookTilt, "linear"),' % W("s1", 5),
    'key(0, P.hookTilt), key(%s + 6, P.fairWide, "soft"), key(%s + 8, P.underArch, "soft"), key(end(1), P.underArch, "linear"),' % (W("s2", 3), W("s2", 15)),
    'key(0, P.underArch), key(%s + 8, P.protestView, "soft"), key(end(2), P.protestView, "linear"),' % W("s3", 1),
    'key(0, P.protestView), key(%s + 6, P.foundWide, "soft"), key(%s + 8, P.foundWide, "linear"), key(%s + 4, P.caissonClose, "soft"), key(end(3), P.caissonClose, "linear"),' % (W("s4", 1), W("s4", 9), W("s4", 12)),
    'key(0, P.caissonClose), key(%s + 8, P.yardWide, "soft"), key(%s + 6, P.yardClose, "soft"), key(end(4), P.yardClose, "linear"),' % (W("s5", 1), W("s5", 15)),
    'key(0, P.yardClose), key(6, P.assemblyWide, "soft"), key(%s + 6, P.assemblyHigh, "soft"), key(%s + 4, P.assemblyHigh, "linear"), key(%s + 4, P.rivetClose, "soft"), key(end(5), P.rivetClose, "linear"),' % (W("s6", 9), W("s6", 20), W("s6", 23)),
    'key(0, P.rivetClose), key(6, P.topView, "soft"), key(%s + 4, P.windView, "soft"), key(end(6), P.windView, "linear"),' % W("s7", 16),
    'key(0, P.windView), key(%s + 6, P.todayFar, "soft"), key(Math.min(%s + 4, end(7) - 12), P.endFar, "soft"), key(end(7), P.endFar, "linear"),' % (W("s8", 1), W("s8", 17)),
]
movements = ["dolly-in", "dolly-in", "dolly-out", "dolly-in", "dolly-out", "dolly-out", "dolly-out", "dolly-in"]


def O(oid, state=None):
    return (oid, state)


def X(oid, typ, a, b):
    return (oid, typ, a, b)


objects = [
    [O("ground"), O("city"), O("river"), O("tower"), O("fair"), X("ruler", "régua-vertical-300-m-2D", "oculta", "300 m · 1889 desenhados ao lado da torre")],
    [O("ground"), O("city"), O("river"), O("tower"), O("fair"), X("card1889", "ficha-1889-EXPOSIÇÃO-UNIVERSAL-2D", "oculta", "visível no início da cena"),
     X("contest", "painel-do-concurso-2D", "oculto", "107 projetos → 1 vencedor: Gustave Eiffel")],
    [O("ground"), O("city"), O("river"), O("tower", ("torre completa (1889)", "só as 4 bases de alvenaria (jan. 1887)")), O("fair", ("pavilhões da Exposição", "Champ de Mars vazio")),
     X("paper", "painel-jornal-LE-TEMPS-1887-2D", "oculto", "inútil e monstruosa (Le Temps) · assinaturas"), X("contract", "ficha-contrato-20-ANOS-2D", "oculta", "20 anos · depois, desmontada")],
    [O("ground"), O("city"), O("river"), O("tower", ("bases enterradas", "4 pilares de alvenaria no mesmo nível")), O("foundations", ("valas", "corte do solo: laje de concreto, cápsula, argila")),
     X("dimsFound", "cotas-do-corte-2D", "ocultas", "ABAIXO DO RIO · CÁPSULA DE AR COMPRIMIDO · ARGILA FIRME")],
    [O("ground"), O("city"), O("tower"), O("yard", ("pátio vazio", "pilhas de peças + rolos de desenho")), O("factory", ("ao fundo", "fábrica com fumaça e guindaste")),
     X("blueprint", "planta-dos-furos-2D", "oculta", "18.038 peças · 5.300 desenhos · furos com 0,1 mm")],
    [O("ground"), O("city"), O("river"), O("tower", ("bases", "torre completa: pernas → 1º → 2º → topo")), O("cranes", ("ausentes", "guindastes sobem junto")), O("scaffold", ("ausente", "andaime no 1º andar, some no fim")),
     O("crew"), X("timeline", "linha-do-tempo-1887→1889-2D", "vazia", "preenchida: 2 anos, 2 meses e 5 dias"), X("diagram", "esquema-da-turma-de-rebites-2D", "oculto", "um aquece · um segura · dois martelam")],
    [O("ground"), O("city"), O("river"), O("tower"), O("fair", ("sem pavilhões", "pavilhões prontos (mar. 1889)")), O("flag", ("sem bandeira", "bandeira sobe no topo")), O("wind", ("sem vento", "linhas de vento na torre inteira")),
     X("dimsHeight", "cota-300-m-2D", "oculta", "300 m · a mais alta do mundo"), X("calloutSway", "chamada-do-balanço-2D", "oculta", "6–9 cm de balanço no topo (exagerado)")],
    [O("ground"), O("city", ("Paris de 1889", "Paris de hoje")), O("river"), O("tower"), O("fair", ("pavilhões da Exposição", "Champ de Mars vazio")), O("flag", ("bandeira de 1889", "sem bandeira")), X("antenna", "antena-no-topo", "ausente", "antena de 330 m"),
     X("waves", "ondas-de-rádio-2D", "ocultas", "arcos concêntricos a partir da antena"), X("glow", "brilho-do-fecho", "sem brilho", "dourado suave")],
]


def obj_line(o):
    if o[1] is None:
        return "      OBJ.%s," % o[0]
    if len(o) == 2:
        return '      { ...OBJ.%s, state: { start: "%s", end: "%s" } },' % (o[0], o[1][0], o[1][1])
    return '      { id: "%s", type: "%s", visible: true, state: { start: "%s", end: "%s" } },' % o


anims = [
    [lin("tower.build", 0, 2, 1, 1), lin("fair.on", 0, 2, 1, 1), lin("antenna.on", 0, 2, 0, 0), lin("wind.amount", 0, 2, 0, 0), lin("haze.amount", 0, 2, 0, 0), lin("ruler.reveal", W("s1", 7), W("s1", 10), 0, 1, "inOut")],
    [lin("tower.build", 0, 2, 1, 1), lin("fair.on", 0, 2, 1, 1), lin("ruler.reveal", 0, 2, 0, 0), lin("card.1889", 0, 6, 0, 1), lin("card.1889", W("s2", 10), W("s2", 10) + " + 12", 1, 0, "inOut"),
     lin("panel.contest", W("s2", 11), W("s2", 15), 0, 1, "inOut"), lin("panel.contest", "end(1) - 12", "end(1) - 2", 1, 0, "inOut")],
    [lin("fair.on", 0, W("s3", 3), 1, 0, "inOut"), lin("tower.build", 0, W("s3", 3) + " + 8", 1, 0.04, "inOut"), lin("paper.protest", W("s3", 3), W("s3", 7), 0, 1, "inOut"),
     lin("paper.protest", W("s3", 15), W("s3", 15) + " + 8", 1, 0, "inOut"), lin("card.contract", W("s3", 19), W("s3", 21), 0, 1, "inOut")],
    [lin("tower.build", 0, W("s4", 1), 0.04, 0.04), lin("tower.build", W("s4", 1), W("s4", 6), 0.04, 0.08, "inOut"), lin("caisson.sink", W("s4", 12), W("s4", 20), 0, 1, "inOut"),
     lin("dims.found", W("s4", 13), W("s4", 17), 0, 1, "inOut")],
    [lin("tower.build", 0, 2, 0.08, 0.08), lin("yard.pieces", W("s5", 6), W("s5", 14), 0, 1, "inOut"), lin("blueprint.open", W("s5", 15), W("s5", 19), 0, 1, "inOut")],
    [lin("tower.build", W("s6", 1), W("s6", 9), 0.08, 1, "inOut"), lin("cranes.on", W("s6", 1), W("s6", 3), 0, 1, "inOut"), lin("cranes.on", W("s6", 9), W("s6", 11), 1, 0, "inOut"),
     lin("scaffold.on", W("s6", 3), W("s6", 7), 0, 1, "inOut"), lin("scaffold.on", W("s6", 7), W("s6", 9), 1, 0, "inOut"), lin("timeline.fill", W("s6", 3), W("s6", 10), 0, 1, "linear"),
     lin("rivet.diagram", W("s6", 23), W("s6", 26), 0, 1, "inOut"), lin("rivet.glow", W("s6", 26), W("s6", 26) + " + 2", 0, 1), lin("rivet.glow", W("s6", 26) + " + 2", W("s6", 26) + " + 10", 1, 0)],
    [lin("tower.build", 0, 2, 1, 1), lin("haze.amount", W("s7", 3), W("s7", 12), 0, 0.3, "inOut"), lin("flag.rise", W("s7", 5), W("s7", 8), 0, 1, "inOut"), lin("fair.on", W("s7", 3), W("s7", 9), 0, 1, "inOut"),
     lin("dims.height", W("s7", 9), W("s7", 13), 0, 1, "inOut"), lin("wind.amount", W("s7", 16), W("s7", 20), 0, 1, "inOut"), lin("callout.sway", W("s7", 25), W("s7", 27), 0, 1, "inOut")],
    [lin("tower.build", 0, 2, 1, 1), lin("wind.amount", 0, 4, 1, 0, "inOut"), lin("fair.on", W("s8", 1), W("s8", 5), 1, 0, "inOut"), lin("antenna.on", W("s8", 10), W("s8", 14), 0, 1, "inOut"),
     lin("radio.waves", W("s8", 14), W("s8", 18), 0, 1, "inOut"), lin("city.modern", W("s8", 17), W("s8", 22), 0, 1, "inOut"), lin("final.glow", W("s8", 24), 'Math.min(W("s8", 24) + 16, end(7) - 1)', 0, 1, "inOut"),
     lin("fade", "end(7) - 18", "end(7)", 0, 1)],
]

badges = [
    '{ text: "300 METROS · 1889", variant: "info", subtitle: "A estrutura mais alta do mundo até 1930", appearAt: %s, disappearAt: end(0) - 4 }' % W("s1", 7),
    '{ text: "EXPOSIÇÃO UNIVERSAL 1889", variant: "info", subtitle: "Cem anos da Revolução Francesa · 107 projetos", appearAt: %s, disappearAt: %s - 4 },\\n      { text: "107 PROJETOS, 1 VENCEDOR", variant: "positive", subtitle: "O arco de entrada de Gustave Eiffel", appearAt: %s, disappearAt: end(1) - 4 }' % (W("s2", 3), W("s2", 11), W("s2", 11)),
    '{ text: "INÚTIL E MONSTRUOSA", variant: "negative", subtitle: "Artistas de Paris, Le Temps, 14 de fev. de 1887", appearAt: %s, disappearAt: %s - 4 },\\n      { text: "20 ANOS DE PRAZO", variant: "negative", subtitle: "Depois disso, a torre seria desmontada", appearAt: %s, disappearAt: end(2) - 4 }' % (W("s3", 3), W("s3", 19), W("s3", 19)),
    '{ text: "AR COMPRIMIDO", variant: "positive", subtitle: "Cápsulas estanques abaixo do nível do Sena", appearAt: %s, disappearAt: end(3) - 4 }' % W("s4", 17),
    '{ text: "TUDO PRÉ-FABRICADO", variant: "positive", subtitle: "18.038 peças · 2,5 milhões de rebites · 0,1 mm", appearAt: %s, disappearAt: end(4) - 4 }' % W("s5", 6),
    '{ text: "2 ANOS, 2 MESES E 5 DIAS", variant: "positive", subtitle: "Janeiro de 1887 a março de 1889 · 300 operários", appearAt: %s, disappearAt: %s - 4 },\\n      { text: "QUATRO HOMENS POR REBITE", variant: "warning", subtitle: "Um aquecia · um segurava · dois martelavam", appearAt: %s, disappearAt: end(5) - 4 }' % (W("s6", 9), W("s6", 23), W("s6", 23)),
    '{ text: "A MAIS ALTA DO MUNDO", variant: "info", subtitle: "300 m · recorde mantido até 1930", appearAt: %s, disappearAt: %s - 4 },\\n      { text: "AS CURVAS SÃO CÁLCULO", variant: "info", subtitle: "Forma desenhada pelo vento · o topo balança 6–9 cm", appearAt: %s, disappearAt: end(6) - 4 }' % (W("s7", 9), W("s7", 18), W("s7", 18)),
    '{ text: "SALVA PELO TELÉGRAFO", variant: "positive", subtitle: "Antena militar · concessão renovada em 1910", appearAt: %s, disappearAt: %s - 4 },\\n      { text: "6 MILHÕES DE VISITAS/ANO", variant: "info", subtitle: "Símbolo de Paris · 330 m com as antenas", appearAt: %s, disappearAt: end(7) - 4 }' % (W("s8", 11), W("s8", 17), W("s8", 17)),
]
highlights = [
    '"1889", "PARIS", "TORRE", "300", "METROS", "20", "DESMONTADA", "COMO", "AINDA", "LÁ"',
    '"EXPOSIÇÃO", "UNIVERSAL", "REVOLUÇÃO", "FRANCESA", "CONCURSO", "ENTRADA", "ARCO", "FERRO", "300", "GUSTAVE", "EIFFEL"',
    '"ARTISTAS", "PARIS", "PROTESTARAM", "INÚTIL", "MONSTRUOSA", "EIFFEL", "BELEZA", "CONTRATO", "VINTE", "ANOS", "DESMONTADA"',
    '"BASES", "QUATRO", "PILARES", "PEDRA", "SENA", "CÁPSULAS", "AR", "COMPRIMIDO", "NÍVEL"',
    '"FERRO", "FÁBRICA", "DEZOITO", "MIL", "PEÇAS", "DOIS", "MILHÕES", "MEIO", "REBITES", "FURO", "DÉCIMOS", "MILÍMETRO"',
    '"DOIS", "ANOS", "MESES", "CINCO", "DIAS", "300", "OPERÁRIOS", "GUINDASTES", "REBITE", "QUATRO", "AQUECIA", "SEGURAVA", "MARTELAVAM"',
    '"1889", "TOPO", "300", "METROS", "ALTA", "MUNDO", "VENTO", "CURVAS", "PERNAS", "CÁLCULO", "CENTÍMETROS"',
    '"1909", "PRAZO", "VENCEU", "DESMONTADA", "ANTENA", "TELÉGRAFO", "FIO", "SEIS", "MILHÕES", "VISITAS", "ANO", "AGORA", "SABE"',
]
cues = [
    [narr("s1"), sfx("whoosh-soft", 0, 0.25), sfx("wind", 0, 0.14), sfx("crowd", W("s1", 2), 0.12), sfx("paper", W("s1", 7), 0.2), sfx("badge", W("s1", 7), 0.28)],
    [narr("s2"), sfx("whoosh-soft", 0, 0.25), sfx("paper", 0, 0.18), sfx("badge", W("s2", 3), 0.28), sfx("crowd", W("s2", 2), 0.18), sfx("whoosh-big", W("s2", 3) + " + 6", 0.3),
     sfx("paper", W("s2", 11), 0.2), sfx("badge", W("s2", 11), 0.28), sfx("whoosh-soft", W("s2", 15) + " + 8", 0.22)],
    [narr("s3"), sfx("whoosh-soft", 0, 0.25), sfx("crumble", 10, 0.16), sfx("paper", W("s3", 3), 0.22), sfx("badge", W("s3", 3), 0.28), sfx("ding", W("s3", 19), 0.18), sfx("badge", W("s3", 19), 0.28)],
    [narr("s4"), sfx("whoosh-soft", 0, 0.25), sfx("rack", W("s4", 2), 0.2), sfx("thud", W("s4", 6), 0.2), sfx("whoosh-soft", W("s4", 12) + " + 4", 0.22), sfx("hiss", W("s4", 14), 0.22),
     sfx("pressure", W("s4", 17), 0.18), sfx("badge", W("s4", 17), 0.28), sfx("thud", W("s4", 21), 0.2)],
    [narr("s5"), sfx("whoosh-soft", 0, 0.25), sfx("steam", W("s5", 4), 0.2), sfx("clank", W("s5", 6), 0.22), sfx("badge", W("s5", 6), 0.28), sfx("rack", W("s5", 8), 0.2),
     sfx("paper", W("s5", 15), 0.2), sfx("tick", W("s5", 19), 0.2), sfx("tick", W("s5", 23), 0.2)],
    [narr("s6"), sfx("whoosh-soft", 0, 0.25), sfx("whoosh-big", 6, 0.3), sfx("crane", W("s6", 1) + " + 2", 0.2), sfx("rack", W("s6", 5), 0.18), sfx("crane", W("s6", 7), 0.2), sfx("badge", W("s6", 9), 0.28),
     sfx("clank", W("s6", 13), 0.2), sfx("crane", W("s6", 13) + " + 6", 0.18), sfx("badge", W("s6", 23), 0.28), sfx("hammer", W("s6", 26), 0.26), sfx("hiss", W("s6", 26), 0.14),
     sfx("hammer", W("s6", 28), 0.26), sfx("hammer", W("s6", 30), 0.26)],
    [narr("s7"), sfx("whoosh-soft", 0, 0.25), sfx("whoosh-big", 6, 0.3), sfx("wind", W("s7", 1), 0.2), sfx("badge", W("s7", 9), 0.28), sfx("paper", W("s7", 9), 0.2), sfx("wind", W("s7", 16) + " + 4", 0.26),
     sfx("badge", W("s7", 18), 0.28), sfx("shimmer", W("s7", 25), 0.18)],
    [narr("s8"), sfx("whoosh-soft", 0, 0.25), sfx("crumble", W("s8", 1) + " + 6", 0.16), sfx("rack", W("s8", 10), 0.2), sfx("badge", W("s8", 11), 0.28), sfx("radio-beep", W("s8", 14), 0.24),
     sfx("radio-beep", W("s8", 14) + " + 10", 0.2), sfx("badge", W("s8", 17), 0.28), sfx("shimmer", W("s8", 17), 0.2), sfx("final", W("s8", 24), 0.4), sfx("shimmer", W("s8", 24), 0.2)],
]

BSEP = "\\n      "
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
print("ok", {k: len(v.split()) for k, v in N.items()}, "total", sum(len(v.split()) for v in N.values()), "frames", FRAMES)
