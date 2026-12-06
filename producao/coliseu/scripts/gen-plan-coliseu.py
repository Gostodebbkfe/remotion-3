"""Gerador pontual do scene-plan.ts do vídeo 6 (Coliseu de Roma, Fase 1). Não faz parte do pipeline: o plano gerado é a
fonte da verdade e, a partir daqui, mudanças são feitas AQUI (nunca em scene-plan.ts à mão) e o gerador é re-rodado.
Uso: python3 scripts/gen-plan-coliseu.py

Lê scripts/narration.json e o cabeçalho de tipos/utilitários do plano do vídeo 5 (producao/chichen-itza), troca os
imports das constantes do mundo e escreve as 8 cenas (câmera, objetos, trilhas, badges, destaques, legendas em blocos
<= 17 caracteres e cues de áudio). Depois: python3 scripts/sync-plan.py && python3 scripts/validate_plan.py 6
&& npx tsx scripts/plan-probe.ts && npx tsc --noEmit && npx eslint src.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
N = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))
OLD = (ROOT.parent / "chichen-itza" / "scene-plan.ts").read_text(encoding="utf-8")

PLANNED = [11.5, 10.5, 11.5, 11, 9.5, 10.5, 14, 11.5]
assert abs(sum(PLANNED) - 90) < 1e-9, sum(PLANNED)
FRAMES = [round(x * 30) for x in PLANNED]
assert sum(FRAMES) == 2700, FRAMES

# Quebras manuais de legenda (índice da 1ª palavra, texto) — locução inteira no mesmo bloco, sempre <= 17 caracteres.
MANUAL = {
    "s1": [(0, "Roma, ano 80:"), (3, "o maior"), (5, "anfiteatro"), (6, "do mundo,"), (8, "cinquenta mil"), (10, "lugares,"), (11, "quarenta e oito"),
          (14, "metros."), (15, "O anel sul"), (18, "desabou; o resto"), (21, "aguenta há quase"), (24, "dois mil anos."), (27, "Como?")],
    "s2": [(0, "Tudo começa num"), (3, "lago: o lago do"), (7, "palácio de Nero."), (10, "Vespasiano manda"), (12, "drenar e despejar"),
          (15, "um anel de"), (18, "concreto de doze"), (21, "metros."), (22, "A base de tudo.")],
    "s3": [(0, "Depois, dez anos"), (3, "de obra:"), (5, "cem mil metros"), (8, "cúbicos de"), (10, "travertino,"), (11, "de Tívoli. Tufa"),
          (14, "por dentro,"), (16, "concreto nas"), (18, "abóbadas e"), (20, "trezentas"), (21, "toneladas de"), (23, "ferro prendendo"),
          (25, "pedra em pedra.")],
    "s4": [(0, "O segredo está"), (3, "no vazio:"), (5, "oitenta arcos"), (7, "por andar; o peso"), (11, "desce pelos"), (13, "pilares e o"),
          (16, "prédio não racha."), (19, "Abóbadas de"), (21, "concreto com"), (23, "cinza vulcânica:"), (25, "só endurece.")],
    "s5": [(0, "Lá em cima,"), (3, "duzentos e"), (5, "quarenta mastros"), (7, "erguem o velário:"), (10, "lona armada por"),
          (13, "mil marinheiros."), (15, "Sombra para"), (17, "cinquenta mil,"), (19, "sem colunas"), (21, "no meio.")],
    "s6": [(0, "Embaixo da"), (2, "arena, outro"), (4, "mundo: dois"), (6, "andares de"), (8, "túneis e jaulas."), (11, "Guinchos fazem"),
          (13, "subir leões e"), (16, "cenário por"), (18, "alçapões. A"), (20, "arena é um palco"), (24, "com armadilha.")],
    "s7": [(0, "Os jogos acabam;"), (3, "o prédio vira"), (6, "pedreira:"), (7, "arrancam o ferro"), (10, "das juntas."), (12, "Em 1349, um"),
          (15, "terremoto"), (16, "derruba o anel"), (19, "sul, em terreno"), (22, "mais mole."), (24, "A pedra vai para"), (28, "os palácios"),
          (30, "de Roma. O norte"), (34, "aguenta.")],
    "s8": [(0, "Patrimônio da"), (2, "humanidade"), (3, "em 1980,"), (5, "maravilha do"), (7, "mundo em 2007,"), (10, "quinze milhões"),
          (12, "de visitas"), (14, "por ano. Ninguém"), (17, "mais luta aqui."), (20, "Agora você sabe.")],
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


# ---------------------------------------------------------------- cabeçalho (tipos + utilitários) do plano do vídeo 5
header = OLD[:OLD.index("/** Poses de câmera em comum")]
header = header.replace('import { CENOTE_CENTER, CENOTE_INNER, PYRAMID_HALF, QUARRY_TARGET } from "./src/components/siteConstants";',
                        'import { PALACES, QUARRY } from "./src/components/siteConstants";')
assert "siteConstants" in header
header = re.sub(r"// scene-plan\.ts — Fase 1 \(roteiro, 2026-12-05\)\..*?câmera/áudio são LOCAIS à cena; startFrame é global\.",
                "// scene-plan.ts — Fase 1 (roteiro, 2026-12-06). Contrato de dados; src/data/scenes.ts é a cópia em sincronia\n"
                "// (gere com `python3 scripts/sync-plan.py`). Vídeo 6 (\"Coliseu de Roma: como foi construído — e por que ainda está de pé\").\n"
                "// Os imports apontam para utils/ do projeto e utils/timing.ts deve ser configurado com TIMING_PLAN abaixo. Frames de animações/badges/\n"
                "// câmera/áudio são LOCAIS à cena; startFrame é global.", header, flags=re.S)
assert "Vídeo 6" in header
header = re.sub(r"plannedSeconds: \[.*?// soma 90 s → .*? = 2700 frames",
                "plannedSeconds: [11.5, 10.5, 11.5, 11, 9.5, 10.5, 14, 11.5], // soma 90 s → %s = 2700 frames" % "·".join(str(x) for x in FRAMES), header)
assert "plannedSeconds: [11.5, 10.5" in header

# ---------------------------------------------------------------- poses, objetos
poses = '''/** Poses de câmera em comum entre cenas (a última chave de uma cena = primeira da seguinte). Tudo de DIA.
 *  Mundo: centro da arena na origem; 1 u3d = 1 m (elipse 189 × 156 m, muro externo de 48 m; arena 87 × 55 m).
 *  SUL = +z (é o lado onde o anel externo desabou); NORTE = −z (o anel externo que segue de pé). Leste = +x (jazida de
 *  Tívoli e Via Tiburtina); oeste = −x (contraforte de Stern, 1820); palácios de Roma a sudeste (cena 7). Convenção orbit:
 *  az 0 = câmera no SUL olhando para o norte, az 90 = LESTE, az 180 = NORTE, az 270 = OESTE. Câmera longe: o prédio é
 *  grande para um quadro 9:16 (largura visível ≈ 0,24 × dist, altura ≈ 0,43 × dist) — planos gerais a 620–760 m,
 *  closes a 60–340 m. */
const P = {
  // s1 — gancho: o Coliseu como está hoje (anel norte de pé, sul sem o anel externo), do sul-sudeste; dolly-in lento
  todayFar: Object.assign(orbit([6, 20, 0], 790, 34, 10), { zoom: 0.95 }), // sudeste: o anel sul (baixo) à direita, o norte (48 m) atrás
  todayMid: Object.assign(orbit([6, 20, 0], 660, 45, 11), { zoom: 0.92 }), // a régua 48 m fica na ponta LESTE do anel norte (contraforte de Valadier)
  // s2 — por quê: o lago de Nero visto do sul (Domus Aurea na margem norte); depois a seção sudeste do anel de concreto (solo translúcido)
  lagoFar: orbit([0, -2, -70], 330, 0, 30), // do sul, alto: a água embaixo, a Domus Aurea na margem norte
  lagoRing: orbit([30, -4, 25], 170, 40, 26), // dentro do quadrante cortado pelo raio-x, olhando a face externa do anel e as paredes de terra
  // s3 — como (1): a obra — fachada oeste com os guindastes de roda; a jazida de Tívoli; a fachada subindo
  obraWide: orbit([-20, 16, 0], 340, 292, 14),
  quarryView: orbit([QUARRY[0] - 8, 5, QUARRY[2] + 4], 240, 318, 21), // do sudoeste: o morro de travertino em terraços, a rampa e a Via Tiburtina chegando
  obraWide2: orbit([-10, 20, 0], 300, 300, 12),
  // s4 — como (2): as arcadas — frontal da face norte (10 vãos, altura toda); tracking; plano geral alto (plateia)
  arcadeFront: orbit([0, 24, -78], 310, 180, 4),
  arcadeTrack: orbit([40, 24, -78], 300, 165, 8),
  arcadeWide: orbit([0, 14, -30], 420, 200, 30), // el 30°: sem isso o muro externo esconde a cavea
  // s5 — como (3): o velário — close de um mastro no ático nordeste (t = 325°); plano geral alto da lona; os marinheiros puxando as cordas
  mastClose: orbit([76, 49, -44], 110, 125, 10),
  velarioWide: orbit([0, 30, 0], 560, 40, 28),
  sailorClose: orbit([75, 15, -42], 210, 110, 16), // de fora: marinheiros embaixo, ático, mastros e lona em cima
  // s6 — como (4): o hipogeu — alto sobre a arena (o quarto sudeste do piso abre); depois descendo para o alçapão do elevador
  arenaHigh: orbit([10, 0, 10], 160, 160, 48),
  hypoClose: orbit([6, -2.5, 6.5], 62, 330, 52), // de cima, dentro da tigela, no poço do elevador e na jaula do leão (quadrante SE)
  // s7 — por que está assim (1): a pedreira e o terremoto — o lado sul de perto (o anel externo cai); depois os palácios ao sudeste
  ruinSouth: orbit([0, 20, 20], 700, 22, 12),
  ruinWide: orbit([0, 20, 10], 690, 40, 13),
  palacesView: orbit([PALACES[0] * 0.25, 20, PALACES[2] * 0.25], 700, 50, 15), // os palácios a sudeste entram pelo lado direito
  // s8 — hoje: a ponta oeste (contraforte de Stern), o anel norte de pé e o sul aberto; recuo final
  todayWest: Object.assign(orbit([0, 20, 0], 640, 262, 10), { zoom: 0.86 }),
  todayEnd: Object.assign(orbit([6, 12, 14], 360, 345, 12), { zoom: 0.86 }), // push-in final (sul, el 12° para passar por cima do Palatino): a praça, a cerca, os turistas e a carcaça sul de perto
};

const OBJ = {
  valley: { id: "valley", type: "vale-de-roma-entre-o-palatino-o-esquilino-e-o-célio-cidade-ao-redor", visible: true },
  lake: { id: "lake", type: "lago-artificial-de-nero-bacia-drenada-leito-de-argila", visible: true },
  domus: { id: "domus", type: "domus-aurea-pórtico-e-pavilhões-na-margem-norte-do-lago", visible: true },
  foundation: { id: "foundation", type: "anel-de-concreto-de-12-m-sob-o-muro-externo", visible: true },
  colosseum: { id: "colosseum", type: "coliseu-80-vaos-3-arcadas-ático-anel-interno-cavea-arena", visible: true },
  hypogeum: { id: "hypogeum", type: "hipogeu-2-andares-túneis-jaulas-guinchos-elevador-do-leão", visible: true },
  velarium: { id: "velarium", type: "velário-240-mastros-lona-em-24-setores", visible: true },
  crowd: { id: "crowd", type: "plateia-na-cavea", visible: true },
  site: { id: "site", type: "canteiro-de-obras-guindastes-de-roda-andaimes-operários-carroças", visible: true },
  quarry: { id: "quarry", type: "jazida-de-travertino-de-tívoli-a-leste-com-a-via-tiburtina", visible: true },
  rubble: { id: "rubble", type: "entulho-do-anel-externo-sul", visible: true },
  buttresses: { id: "buttresses", type: "contrafortes-de-tijolo-stern-1820-oeste-e-valadier-1826-leste", visible: true },
  palaces: { id: "palaces", type: "palácios-de-roma-que-recebem-a-pedra-do-anel-sul", visible: true },
  today: { id: "today", type: "turistas-de-hoje-piso-térreo-passagem-do-hipogeu-e-plataforma-moderna", visible: true },
};

'''

ids = ["scene-01-gancho", "scene-02-lago", "scene-03-obra", "scene-04-arcos", "scene-05-velario", "scene-06-hipogeu", "scene-07-ruina", "scene-08-hoje"]
titles = [
    "1 · gancho: o maior anfiteatro do mundo, 50 mil lugares, 48 m — o anel sul desabou, o resto aguenta há 2 mil anos",
    "2 · por quê (ali): o lago de Nero é drenado e um anel de concreto de 12 m vira a base de tudo",
    "3 · como (1): dez anos de obra — travertino de Tívoli, tufa, concreto e 300 t de ferro nas juntas",
    "4 · como (2): 80 arcos por andar — o peso desce pelos pilares; abóbadas de concreto com cinza vulcânica",
    "5 · como (3): o velário — 240 mastros, lona armada por mil marinheiros",
    "6 · como (4): o hipogeu — dois andares de túneis e jaulas, guinchos e alçapões",
    "7 · por que está assim (1): pedreira, o terremoto de 1349 derruba o anel sul, a pedra vira palácio, o norte aguenta",
    "8 · hoje: patrimônio 1980, maravilha 2007, 15 milhões de visitas — ninguém mais luta aqui",
]
cams = [
    'key(0, P.todayFar), key(end(0), P.todayMid, "linear"),',
    'key(0, P.todayMid), key(6, P.lagoFar, "soft"), key(%s, P.lagoFar, "linear"), key(%s, P.lagoRing, "soft"), key(end(1), P.lagoRing, "linear"),' % (W("s2", 14), W("s2", 18)),
    'key(0, P.lagoRing), key(6, P.obraWide, "soft"), key(%s, P.obraWide, "linear"), key(%s, P.quarryView, "soft"), key(%s, P.quarryView, "linear"), key(%s, P.obraWide2, "soft"), key(end(2), P.obraWide2, "linear"),' % (W("s3", 10), W("s3", 11), W("s3", 13), W("s3", 15)),
    'key(0, P.obraWide2), key(6, P.arcadeFront, "soft"), key(%s, P.arcadeFront, "linear"), key(%s, P.arcadeTrack, "soft"), key(%s, P.arcadeWide, "soft"), key(end(3), P.arcadeWide, "linear"),' % (W("s4", 8), W("s4", 18), W("s4", 20)),
    'key(0, P.arcadeWide), key(6, P.mastClose, "soft"), key(%s, P.mastClose, "linear"), key(%s, P.velarioWide, "soft"), key(%s, P.sailorClose, "soft"), key(end(4), P.sailorClose, "linear"),' % (W("s5", 8), W("s5", 9), W("s5", 14)),
    'key(0, P.sailorClose), key(6, P.arenaHigh, "soft"), key(%s, P.arenaHigh, "linear"), key(%s, P.hypoClose, "soft"), key(end(5), P.hypoClose, "linear"),' % (W("s6", 5), W("s6", 11)),
    # s7 começa onde a s6 terminou (hipogeu aberto, jaula no alçapão): "Os jogos acabam" fecha o piso e a jaula desce;
    # "o prédio vira pedreira" puxa a câmera para o lado sul (onde o anel cai) — sem corte seco nem chicotada de 6 quadros
    'key(0, P.hypoClose), key(%s, P.hypoClose, "linear"), key(%s, P.ruinSouth, "soft"), key(%s, P.ruinSouth, "linear"), key(%s, P.ruinWide, "soft"), key(%s, P.palacesView, "soft"), key(end(6), P.palacesView, "linear"),' % (W("s7", 2), W("s7", 7), W("s7", 12), W("s7", 16), W("s7", 24)),
    'key(0, P.palacesView), key(6, P.todayWest, "soft"), key(%s, P.todayWest, "linear"), key(end(7), P.todayEnd, "linear"),' % W("s8", 10),
]
movements = ["dolly-in", "dolly-in", "orbit", "tracking", "dolly-out", "dolly-in", "orbit", "dolly-out"]


def O(oid, state=None):
    return (oid, state)


def X(oid, typ, a, b):
    return (oid, typ, a, b)


BASE = [O("valley"), O("colosseum")]
objects = [
    BASE + [O("rubble"), O("buttresses"), O("today", ("sem turistas", "turistas no piso térreo e na plataforma moderna")), X("ruler", "régua-vertical-48-m-2D", "oculta", "48 m desenhados na ponta leste do anel norte"), X("southLabel", "rótulo-2D-ANEL-SUL-DESABOU", "oculto", "em vermelho sobre o lado sul")],
    [O("valley"), O("colosseum", ("sem Coliseu (antes da obra)", "sem Coliseu")), O("lake", ("cheio, com a Domus Aurea na margem", "drenado: leito de argila e emissários")), O("domus", ("Domus Aurea de Nero", "Domus Aurea de Nero")),
     O("foundation", ("sem anel", "anel de concreto de 12 m despejado de baixo para cima")), X("xray", "solo-translúcido-para-ver-o-anel", "opaco", "translúcido"), X("dim12", "cota-2D-12-m-na-seção-sudeste", "oculta", "12 m de profundidade")],
    [O("valley"), O("colosseum", ("só a fundação (build 0)", "fachada completa (build 1)")), O("foundation"), O("site", ("sem canteiro", "guindastes de roda, andaimes, operários e carroças")), O("quarry"), X("materials", "painel-2D-MATERIAIS", "oculto", "4 linhas acendendo com a voz")],
    BASE + [O("site", ("canteiro de obra", "sem canteiro")), O("crowd", ("sem plateia", "plateia enche a cavea"))],
    BASE + [O("velarium", ("sem mastros nem lona", "240 mastros, lona em 24 setores, marinheiros nas cordas")), O("crowd")],
    BASE + [O("hypogeum", ("coberto pelo piso da arena", "quarto sudeste do piso aberto: túneis, jaulas, guinchos; jaula do leão sobe pelo alçapão")), O("crowd")],
    BASE + [O("hypogeum", ("quarto SE do piso aberto, jaula do leão no alçapão", "piso fecha, a jaula desce, plateia vai embora")), O("rubble", ("sem entulho", "anel externo sul caído, entulho na base")), O("palaces", ("sem palácios", "3 palácios se erguem a sudeste com a pedra do anel sul")), X("quake", "terremoto-de-1349-mundo-treme", "parado", "tremendo")],
    BASE + [O("rubble"), O("buttresses", ("sem contrafortes", "contrafortes de Stern (1820) e Valadier (1826)")), O("today", ("sem turistas", "turistas")), X("fade", "fade-para-preto", "0", "1 no fim")],
]

# trilhas: (alvo, início, fim, de, para[, easing])
Z = [("plaza.on", "0", "0"), ("colosseum.build", "1", "1"), ("ruin.on", "0", "0"), ("floor.on", "1", "1"), ("floor.cut", "0", "0"), ("masts.on", "0", "0"), ("velarium.on", "0", "0"), ("crowd.on", "0", "0"),
     ("weed.on", "0", "0"), ("lift.on", "0", "0"), ("show.on", "0", "0"), ("buttress.on", "0", "0"), ("modernFloor.on", "0", "0"), ("lakebed.on", "0", "0"), ("lake.level", "0", "0"),
     ("ground.xray", "0", "0"), ("foundation.on", "1", "1"), ("drains.on", "0", "0"), ("domus.on", "0", "0"), ("city.on", "1", "1"), ("road.on", "0", "0"), ("quarry.on", "0", "0"),
     ("palaces.on", "0", "0"), ("site.on", "0", "0"), ("carts.on", "0", "0"), ("sailors.on", "0", "0"), ("walkers.on", "0", "0"), ("today.on", "0", "0"), ("quake.on", "0", "0"), ("night.amount", "0", "0")]


def state(**kw):
    """Trilhas de estado no início da cena (0→2 frames), com sobreposições nomeadas."""
    d = {t: (a, b) for t, a, b in Z}
    for k, v in kw.items():
        d[k.replace("_", ".")] = (str(v), str(v))
    return [(t, "0", "2", a, b) for t, (a, b) in d.items()]


anims = [
    state(ruin_on=1, buttress_on=1, modernFloor_on=1, weed_on=0, today_on=0.6, plaza_on=1) +
    [("ruler.reveal", W("s1", 11), W("s1", 14), "0", "1", "inOut")],
    state(colosseum_build=0, foundation_on=0, lakebed_on=1, lake_level=1, domus_on=1, city=0.35) +
    [("lake.level", W("s2", 4), W("s2", 11), "1", "0", "inOut"), ("drains.on", W("s2", 12), W("s2", 14), "0", "1", "inOut"),
     ("ground.xray", W("s2", 14), W("s2", 16), "0", "1", "inOut"), ("foundation.on", W("s2", 15), W("s2", 22), "0", "1", "linear")],
    state(colosseum_build=0, foundation_on=1, city=0.35, road_on=1, quarry_on=1, site_on=1) +
    [("carts.on", "2", "end(2)", "0", "1.4", "linear"), ("colosseum.build", W("s3", 4), W("s3", 24), "0", "1", "linear"),
     ("city.on", W("s3", 20), "end(2) - 4", "0.35", "1", "linear")], # a cidade cresce junto com a obra (sem pulo no corte)
    state(road_on=1, quarry_on=1, site_on=1, carts_on=1.4) +
    [("site.on", W("s4", 2) + " - 10", W("s4", 2) + " + 3", "1", "0", "linear"), ("carts.on", W("s4", 2) + " - 10", W("s4", 2) + " + 3", "1.4", "0", "linear"),
     ("crowd.on", W("s4", 20), "end(3) - 2", "0", "1", "linear")],
    state(crowd_on=1, road_on=1, quarry_on=1) +
    [("masts.on", W("s5", 3), W("s5", 7), "0", "1", "linear"), ("velarium.on", W("s5", 8), W("s5", 14), "0", "1", "inOut"), ("sailors.on", W("s5", 11), W("s5", 13), "0", "1", "linear")],
    state(crowd_on=1, road_on=1, quarry_on=1, masts_on=1, velarium_on=1, sailors_on=1) + # S6 abre ainda nos marinheiros da lona: nada pode sumir no corte
    [("floor.cut", W("s6", 2), W("s6", 6), "0", "1", "inOut"), ("lift.on", W("s6", 12), W("s6", 18), "0", "1", "inOut"), ("show.on", W("s6", 19), W("s6", 22), "0", "1", "inOut")],
    state(weed_on=0.6, floor_cut=1, lift_on=1, show_on=1, crowd_on=1, road_on=1, quarry_on=1, masts_on=1, velarium_on=1, sailors_on=1) +
    [("masts.on", "2", "24", "1", "0", "linear"), ("velarium.on", "2", "24", "1", "0", "linear"), ("sailors.on", "2", "24", "1", "0", "linear"), # lona baixa fora de quadro (câmera ainda dentro da tigela)
     ("lift.on", "2", W("s7", 2), "1", "0", "linear"), ("show.on", "2", W("s7", 2), "1", "0", "linear"), ("floor.cut", W("s7", 1), W("s7", 3), "1", "0", "inOut"),
     ("crowd.on", "2", W("s7", 3), "1", "0", "linear"), ("night.amount", W("s7", 13), W("s7", 16), "0", "0.45", "inOut"),
     ("quake.on", W("s7", 14), W("s7", 15), "0", "1", "linear"), ("quake.on", W("s7", 15), W("s7", 19), "1", "0", "linear"),
     ("ruin.on", W("s7", 16), W("s7", 24), "0", "1", "linear"), ("night.amount", W("s7", 19), W("s7", 26), "0.45", "0", "inOut"),
     ("palaces.on", W("s7", 26), W("s7", 32), "0", "1", "inOut"), ("buttress.on", W("s7", 34), "end(6) - 4", "0", "1", "inOut")],
    state(ruin_on=1, weed_on=0.6, buttress_on=1, palaces_on=1, road_on=1, quarry_on=1) + # S8 abre na mesma pose de S7: palácios e pedreira continuam lá
    [("weed.on", W("s8", 0), W("s8", 6), "0.6", "0", "linear"), ("modernFloor.on", W("s8", 0), W("s8", 4), "0", "1", "inOut"),
     ("plaza.on", W("s8", 0), W("s8", 5), "0", "1", "inOut"),
     ("today.on", W("s8", 10), W("s8", 16), "0", "0.8", "linear"),
     ("fade", "end(7) - 14", "end(7) - 2", "0", "1", "inOut")],
]

badges = [
    [('COLOSEU · 48 M', "info", "Anfiteatro Flávio · inaugurado em 80 d.C.", Wp("s1", 3, 2), "end(0) - 4")],
    [('UM LAGO NO MEIO DE ROMA', "warning", "Lago artificial da Domus Aurea de Nero", Wp("s2", 3, 2), W("s2", 10)),
     ('ANEL DE CONCRETO · 12 M', "info", "Vala de 31 m de largura no leito de argila", Wp("s2", 18, 2), "end(1) - 4")],
    [('DEZ ANOS DE OBRA', "info", "70–72 → 80 d.C. · Vespasiano e Tito", Wp("s3", 1, 1), W("s3", 5)),
     ('TRAVERTINO DE TÍVOLI', "positive", "100 mil m³ · blocos a seco, presos por grapas de ferro", Wp("s3", 10, 1), "end(2) - 4")],
    [('80 ARCOS POR ANDAR', "info", "3 arcadas + ático · 76 entradas numeradas", Wp("s4", 5, 1), W("s4", 14)),
     ('PESO NOS PILARES', "positive", "Abóbadas de concreto com pozolana · cinza vulcânica", Wp("s4", 16, 1), "end(3) - 4")],
    [('VELÁRIO · 240 MASTROS', "info", "Lona em 24 setores · consoles de bronze no ático", Wp("s5", 6, 1), W("s5", 12)),
     ('1 000 MARINHEIROS', "warning", "Da frota de Miseno · sombra para ~50 mil", Wp("s5", 13, 1), "end(4) - 4")],
    [('HIPOGEU · 2 ANDARES', "info", "Túneis, jaulas e ~60 cabrestantes (Domiciano)", Wp("s6", 5, 1), W("s6", 11)),
     ('A ARENA É UM PALCO', "warning", "Leões e cenários sobem por ~60 alçapões", Wp("s6", 19, 1), "end(5) - 4")],
    [('PEDREIRA', "negative", "Séculos de saque: grapas de ferro arrancadas das juntas", Wp("s7", 5, 1), W("s7", 12)),
     ('TERREMOTO DE 1349', "negative", "O anel externo sul cai — solo aluvial mais mole", Wp("s7", 14, 1), W("s7", 23)),
     ('A PEDRA VIROU PALÁCIO', "warning", "Venezia · Cancelleria · Farnese · Barberini", Wp("s7", 26, 1), W("s7", 32)),
     ('O NORTE AGUENTA', "positive", "Contrafortes de Stern (1820) e Valadier (1826)", Wp("s7", 33, 1), "end(6) - 2")],
    [('PATRIMÔNIO · 1980', "positive", "UNESCO · com o Fórum Romano e o Palatino", Wp("s8", 0, 1), W("s8", 5)),
     ('MARAVILHA MUNDIAL · 2007', "positive", "New7Wonders · voto global", Wp("s8", 5, 1), W("s8", 9)),
     ('14,7 MILHÕES DE VISITAS', "info", "Em 2024 · monumento estatal mais visitado da Itália", Wp("s8", 10, 1), W("s8", 16)),
     ('NINGUÉM MAIS LUTA AQUI', "info", "Os jogos acabaram; ficou a pedra", Wp("s8", 16, 1), "end(7) - 12")],
]

highlights = [
    ["ROMA", "80", "ANFITEATRO", "MUNDO", "CINQUENTA", "MIL", "LUGARES", "QUARENTA", "OITO", "METROS", "ANEL", "SUL", "DESABOU", "RESTO", "AGUENTA", "DOIS", "ANOS", "COMO"],
    ["LAGO", "PALÁCIO", "NERO", "VESPASIANO", "DRENAR", "ANEL", "CONCRETO", "DOZE", "METROS", "BASE"],
    ["DEZ", "ANOS", "OBRA", "CEM", "MIL", "METROS", "CÚBICOS", "TRAVERTINO", "TÍVOLI", "TUFA", "DENTRO", "CONCRETO", "ABÓBADAS", "TREZENTAS", "TONELADAS", "FERRO", "PEDRA"],
    ["SEGREDO", "VAZIO", "OITENTA", "ARCOS", "ANDAR", "PESO", "DESCE", "PILARES", "PRÉDIO", "RACHA", "ABÓBADAS", "CONCRETO", "CINZA", "VULCÂNICA", "ENDURECE"],
    ["CIMA", "DUZENTOS", "QUARENTA", "MASTROS", "ERGUEM", "VELÁRIO", "LONA", "ARMADA", "MIL", "MARINHEIROS", "SOMBRA", "CINQUENTA", "MIL", "COLUNAS", "MEIO"],
    ["EMBAIXO", "ARENA", "MUNDO", "DOIS", "ANDARES", "TÚNEIS", "JAULAS", "GUINCHOS", "SUBIR", "LEÕES", "CENÁRIO", "ALÇAPÕES", "ARENA", "PALCO", "ARMADILHA"],
    ["JOGOS", "ACABAM", "PRÉDIO", "VIRA", "PEDREIRA", "ARRANCAM", "FERRO", "JUNTAS", "1349", "TERREMOTO", "DERRUBA", "ANEL", "SUL", "TERRENO", "MOLE", "PEDRA", "PALÁCIOS", "ROMA", "NORTE", "AGUENTA"],
    ["PATRIMÔNIO", "HUMANIDADE", "1980", "MARAVILHA", "MUNDO", "2007", "QUINZE", "MILHÕES", "VISITAS", "ANO", "NINGUÉM", "MAIS", "LUTA", "AQUI", "AGORA", "SABE"],
]

audio = [
    [narr("s1"), sfx("whoosh", 0, 0.3), sfx("crowd-today", W("s1", 0), 0.16), sfx("badge", W("s1", 5), 0.28), sfx("ruler-rise", W("s1", 11), 0.26), sfx("question", W("s1", 27), 0.3)],
    [narr("s2"), sfx("whoosh-soft", 0, 0.25), sfx("water-lap", W("s2", 0), 0.22), sfx("badge", W("s2", 5), 0.28), sfx("drain", W("s2", 11), 0.3), sfx("shimmer", W("s2", 14), 0.2), sfx("concrete-pour", W("s2", 15), 0.3), sfx("badge", W("s2", 20), 0.28)],
    [narr("s3"), sfx("whoosh-soft", 0, 0.25), sfx("cart-rattle", W("s3", 0), 0.2), sfx("build-rumble", W("s3", 4), 0.26), sfx("badge", W("s3", 2), 0.28), sfx("rope-creak", W("s3", 6), 0.24),
     sfx("chisel", W("s3", 13), 0.26), sfx("stone-drop", W("s3", 19), 0.3), sfx("badge", W("s3", 11), 0.28), sfx("tick", W("s3", 13), 0.22), sfx("tick", W("s3", 16), 0.22), sfx("tick", W("s3", 20), 0.22), sfx("clank", W("s3", 23), 0.24)],
    [narr("s4"), sfx("whoosh-soft", 0, 0.25)] + [sfx("tick", W("s4", 5 + k), 0.2) for k in range(0, 6, 2)] +
    [sfx("badge", W("s4", 6), 0.28), sfx("deep-rumble", W("s4", 11), 0.28), sfx("badge", W("s4", 17), 0.28), sfx("crowd-murmur", W("s4", 20), 0.18)],
    [narr("s5"), sfx("whoosh-soft", 0, 0.25), sfx("rope-creak", W("s5", 3), 0.26), sfx("hammer", W("s5", 4), 0.22), sfx("hammer", W("s5", 5), 0.22), sfx("hammer", W("s5", 6), 0.22), sfx("badge", W("s5", 7), 0.28),
     sfx("cloth-flap", W("s5", 8), 0.3), sfx("wind", W("s5", 9), 0.2), sfx("crowd-cheer", W("s5", 12), 0.22), sfx("badge", W("s5", 14), 0.28)],
    [narr("s6"), sfx("whoosh-soft", 0, 0.25), sfx("deep-rumble", W("s6", 0), 0.3), sfx("trapdoor", W("s6", 2), 0.3), sfx("badge", W("s6", 6), 0.28), sfx("chain-clank", W("s6", 12), 0.26), sfx("winch", W("s6", 13), 0.3),
     sfx("lion-roar", W("s6", 14), 0.3), sfx("crowd-cheer", W("s6", 15), 0.22), sfx("thud", W("s6", 19), 0.3), sfx("badge", W("s6", 20), 0.28)],
    [narr("s7"), sfx("whoosh-soft", W("s7", 2), 0.25), sfx("wind-dry", W("s7", 0), 0.22), sfx("badge", W("s7", 6), 0.28), sfx("chisel-2", W("s7", 8), 0.26), sfx("clank", W("s7", 10), 0.24), sfx("badge", W("s7", 15), 0.28),
     sfx("quake", W("s7", 14), 0.36), sfx("stone-crash", W("s7", 17), 0.36), sfx("crumble", W("s7", 19), 0.3), sfx("badge", W("s7", 27), 0.28), sfx("rumble-soft", W("s7", 27), 0.24), sfx("badge", W("s7", 34), 0.28)],
    [narr("s8"), sfx("whoosh-soft", 0, 0.25), sfx("crowd-today", W("s8", 0), 0.18), sfx("badge", W("s8", 1), 0.28), sfx("badge", W("s8", 6), 0.28), sfx("badge", W("s8", 11), 0.28), sfx("camera-click", W("s8", 14), 0.26), sfx("shimmer", W("s8", 20), 0.24), sfx("final", W("s8", 21), 0.32)],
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
            objs.append('{ id: "%s\", type: "%s", visible: true, state: { start: "%s", end: "%s" } }' % o)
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
print("scene-plan.ts gerado:", len(text.splitlines()), "linhas ·", sum(len(v.split()) for v in N.values()), "palavras")
