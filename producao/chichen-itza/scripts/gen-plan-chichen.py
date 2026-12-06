"""Gerador pontual do scene-plan.ts do vídeo 5 (Chichén Itzá, Fase 1). Não faz parte do pipeline: o plano gerado é a
fonte da verdade e deve ser editado à mão a partir daqui (como nos vídeos 3 v2 e 4). Uso: python3 scripts/gen-plan-chichen.py

Lê scripts/narration.json e o cabeçalho de tipos/utilitários do plano do vídeo 4 (producao/torre-eiffel), troca os
imports das constantes do mundo e escreve as 8 cenas (câmera, objetos, trilhas, badges, destaques, legendas em blocos
<= 17 caracteres e cues de áudio). Depois: python3 scripts/sync-plan.py && python3 scripts/validate_plan.py
&& npx tsx scripts/plan-probe.ts && npx tsc --noEmit && npx eslint src.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
N = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))
OLD = (ROOT.parent / "torre-eiffel" / "scene-plan.ts").read_text(encoding="utf-8")

PLANNED = [10.5, 11, 12, 12, 9, 11, 12, 12.5]
assert abs(sum(PLANNED) - 90) < 1e-9, sum(PLANNED)
FRAMES = [round(x * 30) for x in PLANNED]
assert sum(FRAMES) == 2700, FRAMES


# Quebras manuais de legenda (índice da 1ª palavra, texto) — onde o greedy separava locuções ("Por dentro", "Ao redor").
MANUAL = {
    "s1": [(0, "Há mil anos,"), (3, "os maias ergueram"), (6, "no Yucatán uma"), (9, "pirâmide de"), (11, "30 metros."), (13, "Sem metal,"), (15, "sem roda,"), (17, "sem rio. Como?"), (20, "E por que ainda"), (24, "está lá?")],
    "s2": [(0, "Sem rios, a água"), (4, "vinha dos"), (6, "cenotes, buracos"), (8, "naturais no"), (10, "calcário."), (11, "Chichén Itzá: na"), (14, "boca do poço"), (17, "dos Itzá."), (19, "Ao redor do poço"), (23, "sagrado, a cidade"), (26, "nasceu.")],
    "s3": [(0, "Tudo é calcário"), (3, "local, cortado"), (5, "com pedra mais"), (8, "dura. Sem roda,"), (11, "sem animais:"), (13, "rampas, cordas e"), (16, "gente."), (17, "Por dentro,"), (19, "entulho; por"), (21, "fora, blocos;"), (23, "por cima, cal"), (26, "branca.")],
    "s7": [(0, "Por volta de"), (3, "1200, a cidade"), (6, "foi abandonada."), (8, "A selva cobriu"), (11, "tudo; o morro"), (14, "maciço aguentou."), (16, "Em 1843, desenhos"), (19, "a mostraram"), (21, "ao mundo;"), (23, "nos anos 1920,"), (26, "começou a"), (28, "restauração.")],
    "s8": [(0, "Hoje é Patrimônio"), (3, "da Humanidade"), (5, "e Maravilha"), (7, "do Mundo:"), (9, "2 milhões de"), (12, "visitas por ano."), (15, "E ninguém mais"), (18, "sobe, desde 2006."), (21, "Ela aguentou"), (23, "mil anos."), (25, "Agora você sabe.")],
}


def caps(key, i):
    words = N[key].split()
    if key in MANUAL:
        chunks_idx = MANUAL[key]
        rebuilt = []
        for n, (idx, text) in enumerate(chunks_idx):
            assert len(text) <= 17, (key, text)
            nxt = chunks_idx[n + 1][0] if n + 1 < len(chunks_idx) else len(words)
            assert " ".join(words[idx:nxt]) == text, (key, text, " ".join(words[idx:nxt]))
            rebuilt.append(text)
        chunks = [c.split() for c in rebuilt]
    else:
        chunks = None
    if chunks is None:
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
header = header.replace('import { RIVET_TARGET, TOWER_TOP, YARD_TARGET } from "./src/components/towerConstants";',
                        'import { CENOTE_CENTER, CENOTE_INNER, PYRAMID_HALF, QUARRY_TARGET } from "./src/components/siteConstants";')
assert "siteConstants" in header
header = re.sub(r"// scene-plan\.ts — Fase 1 \(roteiro, 2026-12-05\)\..*?câmera/áudio são LOCAIS à cena; startFrame é global\.",
                "// scene-plan.ts — Fase 1 (roteiro, 2026-12-05). Contrato de dados; src/data/scenes.ts é a cópia em sincronia\n"
                "// (gere com `python3 scripts/sync-plan.py`). Vídeo 5 (\"Chichén Itzá: como foi construída — e por que ainda está lá\").\n"
                "// Os imports apontam para utils/ do projeto e utils/timing.ts deve ser configurado com TIMING_PLAN abaixo. Frames de animações/badges/\n"
                "// câmera/áudio são LOCAIS à cena; startFrame é global.", header, flags=re.S)
assert "Vídeo 5" in header
header = re.sub(r"plannedSeconds: \[.*?// soma 90 s → .*? = 2700 frames",
                "plannedSeconds: [10.5, 11, 12, 12, 9, 11, 12, 12.5], // soma 90 s → %s = 2700 frames" % "·".join(str(x) for x in FRAMES), header)
assert "plannedSeconds: [10.5, 11, 12, 12, 9" in header

# ---------------------------------------------------------------- poses, objetos
poses = '''/** Poses de câmera em comum entre cenas (a última chave de uma cena = primeira da seguinte). Tudo de DIA.
 *  Mundo: centro da base de El Castillo na origem; 1 u3d = 1 m (pirâmide 24 m + templo 6 m; base ±27,5). NORTE = −z
 *  (escada norte com as cabeças de serpente; cenote sagrado a z = −300, ligado pelo sacbe); pedreira a LESTE (+x);
 *  cidade de palha ao SUL (+z); mata ao redor. Azimute 180° = câmera no norte olhando a face norte (convensão orbit:
 *  az 0 = câmera no SUL olhando para o norte, az 90 = LESTE). */
const P = {
  // FOV 24° vertical em 9:16 → largura visível ≈ 0,24 × dist, altura ≈ 0,43 × dist (pirâmide: 30 m de alta, 55 de base).
  // s1 — gancho: a pirâmide completa (como hoje) vista da praça norte; dolly-in
  hookFar: orbit([0, 14, 0], 270, 160, 8),
  hookTilt: orbit([0, 15, 0], 235, 172, 5),
  // s2 — por quê: água — do lado nordeste do cenote (câmera a NE olhando o poço, o sacbe e a cidade ao fundo); depois dentro do poço (corte)
  cenoteFar: orbit(CENOTE_CENTER, 200, 135, 26), // el 26°: sem isso a borda próxima esconde toda a água (poço de 60 m × 20 m)
  cenoteInner: orbit(CENOTE_INNER, 26, 30, 9), // câmera a meia-profundidade olhando ~9° para baixo: água embaixo, parede com lajes em cima
  // s3 — como (1): a pedra — pedreira a leste; timelapse da pirâmide subindo pela rampa; close do reboco na face norte
  cuttersClose: orbit([65.9, 0.9, 2.5], 9.5, 270, 8), // close lateral (câmera a oeste) da dupla que aparelha um bloco: cinzel na face, martelo de pedra
  quarryView: orbit(QUARRY_TARGET, 60, 78, 9),
  buildWide: orbit([0, 12, 0], 250, 40, 9),
  plasterLow: orbit([18.3, 1.0, -PYRAMID_HALF - 0.3], 9, 100, 5), // perfil a leste olhando oeste ao longo da face norte: parede à esquerda, rebocadores de lado com a tábua de cal
  // s4 — como (2): calendário — frontal da face norte; depois 3/4
  calendarFront: orbit([0, 13, 0], 260, 180, 2),
  calendarThreeQ: orbit([0, 13, 0], 220, 145, 10),
  // s5 — como (3): equinócio — a escada norte e a alfarda com o sol baixo a oeste; close das cabeças
  serpentView: orbit([0, 11, -14], 100, 215, 5),
  serpentClose: orbit([-1.5, 6, -23], 55, 222, 5),
  // s6 — como (4): pirâmide dentro de pirâmide (fantasma); corte do solo mostrando o cenote embaixo
  nestedView: orbit([0, 12, 0], 190, 205, 8),
  cenoteBelow: orbit([0, 0, 0], 240, 200, 12),
  // s7 — por que ainda está lá (1): a selva cobre tudo (1843) → restauração nos anos 1920
  jungleWide: orbit([0, 14, 0], 260, 160, 10),
  restoreWide: orbit([0, 12, 0], 200, 150, 8),
  // s8 — por que ainda está lá (2): hoje — turistas, cordão; recuo final
  todayFar: orbit([0, 12, 0], 240, 168, 8),
  endFar: orbit([0, 14, 0], 280, 160, 6),
};

const OBJ = {
  ground: { id: "ground", type: "planície-de-calcário-do-yucatán-base-do-diorama", visible: true },
  plaza: { id: "plaza", type: "praça-grande-grama-e-saibro-branco", visible: true },
  jungle: { id: "jungle", type: "mata-low-poly-ao-redor-cresce-sobre-a-pirâmide-na-cena-7", visible: true },
  city: { id: "city", type: "casas-de-palha-da-cidade-maia", visible: true },
  pyramid: { id: "pyramid", type: "el-castillo-9-terraços-4-escadas-templo-no-topo", visible: true },
  serpentHeads: { id: "serpentHeads", type: "cabeças-de-serpente-na-base-da-escada-norte", visible: true },
  cenote: { id: "cenote", type: "cenote-sagrado-poço-cilíndrico-com-água-a-−20-m", visible: true },
  sacbe: { id: "sacbe", type: "sacbe-caminho-branco-elevado-pirâmide-ao-cenote", visible: true },
  quarry: { id: "quarry", type: "pedreira-de-sascab-a-leste-com-blocos-cortados", visible: true },
  ramp: { id: "ramp", type: "rampa-de-terra-contra-a-face-leste", visible: true },
  kiln: { id: "kiln", type: "forno-de-cal-queima-calcário", visible: true },
  workers: { id: "workers", type: "operários-maias-corte-transporte-reboco", visible: true },
  offerings: { id: "offerings", type: "oferendas-jade-ouro-copal-caindo-no-cenote", visible: true },
  sun: { id: "sun", type: "sol-baixo-a-oeste-triângulos-de-sombra-na-alfarda-norte", visible: true },
  innerPyramid: { id: "innerPyramid", type: "pirâmide-interior-revelada-trono-do-jaguar-vermelho", visible: true },
  scaffold: { id: "scaffold", type: "andaimes-e-arqueólogos-da-restauração-anos-1920", visible: true },
  today: { id: "today", type: "turistas-cordão-de-isolamento-caminhos-de-hoje", visible: true },
};

'''

ids = ["scene-01-gancho", "scene-02-agua", "scene-03-pedra", "scene-04-calendario", "scene-05-equinocio", "scene-06-encaixada", "scene-07-selva", "scene-08-fecho"]
titles = [
    "1 · gancho: uma pirâmide de 30 metros, há mil anos, sem metal, sem roda, sem rio",
    "2 · por quê: sem rios, a água dos cenotes — a cidade nasce no poço sagrado",
    "3 · como (1): calcário local, pedra contra pedra, rampas e cal",
    "4 · como (2): El Castillo é um calendário — 365 degraus, 18 seções, 52 painéis",
    "5 · como (3): o equinócio — a serpente de luz desce a escada norte",
    "6 · como (4): pirâmide dentro de pirâmide — e um cenote embaixo",
    "7 · por que ainda está lá (1): abandonada ~1200, a selva, 1843 e a restauração",
    "8 · por que ainda está lá (2): hoje — 1988, 2007, 2 milhões de visitas, ninguém sobe",
]
cams = [
    'key(0, P.hookFar), key(%s + 6, P.hookTilt, "soft"), key(end(0), P.hookTilt, "linear"),' % W("s1", 2),
    'key(0, P.hookTilt), key(6, P.cenoteFar, "soft"), key(%s, P.cenoteFar, "linear"), key(%s, P.cenoteInner, "soft"), key(%s, P.cenoteInner, "linear"), key(%s, P.cenoteFar, "soft"), key(end(1), P.cenoteFar, "linear"),' % (W("s2", 3), W("s2", 6), W("s2", 13), W("s2", 15)),
    'key(0, P.cenoteFar), key(6, P.cuttersClose, "soft"), key(%s, P.cuttersClose, "linear"), key(%s, P.quarryView, "soft"), key(%s + 2, P.buildWide, "soft"), key(%s + 2, P.buildWide, "linear"), key(%s, P.plasterLow, "soft"), key(end(2), P.plasterLow, "linear"),' % (W("s3", 6), W("s3", 9), W("s3", 9), W("s3", 19), W("s3", 21)),
    'key(0, P.plasterLow), key(%s + 4, P.calendarFront, "soft"), key(%s + 2, P.calendarFront, "linear"), key(%s, P.calendarThreeQ, "soft"), key(end(3), P.calendarThreeQ, "linear"),' % (W("s4", 2), W("s4", 12), W("s4", 22)),
    'key(0, P.calendarThreeQ), key(4, P.serpentView, "soft"), key(%s, P.serpentView, "linear"), key(%s, P.serpentClose, "soft"), key(end(4), P.serpentClose, "linear"),' % (W("s5", 14), W("s5", 17)),
    'key(0, P.serpentClose), key(6, P.nestedView, "soft"), key(%s, P.nestedView, "linear"), key(%s, P.cenoteBelow, "soft"), key(end(5), P.cenoteBelow, "linear"),' % (W("s6", 17), W("s6", 21)),
    'key(0, P.cenoteBelow), key(6, P.jungleWide, "soft"), key(%s, P.jungleWide, "linear"), key(%s, P.restoreWide, "soft"), key(end(6), P.restoreWide, "linear"),' % (W("s7", 23), W("s7", 28)),
    'key(0, P.restoreWide), key(%s + 4, P.todayFar, "soft"), key(%s, P.todayFar, "linear"), key(Math.min(%s + 6, end(7) - 14), P.endFar, "soft"), key(end(7), P.endFar, "linear"),' % (W("s8", 2), W("s8", 18), W("s8", 21)),
]
movements = ["dolly-in", "dolly-in", "dolly-out", "orbit", "dolly-in", "dolly-out", "dolly-out", "dolly-out"]


def O(oid, state=None):
    return (oid, state)


def X(oid, typ, a, b):
    return (oid, typ, a, b)


objects = [
    [O("ground"), O("plaza"), O("jungle"), O("pyramid"), O("serpentHeads"), O("cenote"), O("sacbe"), O("today"),
     X("ruler", "régua-vertical-30-m-2D", "oculta", "30 m desenhados ao lado da pirâmide")],
    [O("ground"), O("plaza"), O("jungle"), O("pyramid", ("sem pirâmide (antes da cidade)", "sem pirâmide")), O("cenote", ("poço fechado", "corte aberto: paredes verticais e água a −20 m")),
     O("sacbe"), O("city", ("sem cidade", "casas de palha ao redor do poço e da praça")), O("offerings"),
     X("nameCard", "ficha-2D-CHICHÉN-ITZÁ-=-NA-BOCA-DO-POÇO-DOS-ITZÁ", "oculta", "nome traduzido"), X("cutDims", "cotas-2D-do-corte-60-m-de-largura", "ocultas", "largura ≈ 60 m")],
    [O("ground"), O("plaza"), O("jungle"), O("pyramid", ("base apenas (build 0)", "9 terraços + templo (build 1)")), O("quarry", ("pedreira parada", "blocos saindo")), O("ramp"), O("kiln"),
     O("workers"), O("city"),
     X("plaster", "reboco-de-cal-branco-sobre-a-pirâmide", "cinza (pedra exposta)", "branco (cal)"), X("limePanel", "painel-2D-CAL-=-CALCÁRIO-QUEIMADO", "oculto", "explica a cal")],
    [O("ground"), O("plaza"), O("jungle"), O("pyramid"), O("serpentHeads"), O("city"),
     X("calDims", "cotas-2D-9-terraços-91-degraus-18-seções-52-painéis", "ocultas", "desenhadas na face norte")],
    [O("ground"), O("plaza"), O("jungle"), O("pyramid"), O("serpentHeads"), O("sun", ("sol alto", "sol baixo a oeste")), O("city"),
     X("serpentShadow", "triângulos-de-luz-e-sombra-na-alfarda-norte", "ocultos", "7 triângulos até as cabeças"), X("equinoxCards", "fichas-2D-20-MAR-·-22-SET", "ocultas", "datas do equinócio")],
    [O("ground"), O("plaza"), O("jungle"), O("pyramid", ("opaca", "fantasma translúcida")), O("innerPyramid", ("oculta", "pirâmide interior + trono do jaguar")), O("cenote", ("só o sagrado, ao norte", "corte sob a pirâmide mostra o cenote embaixo")),
     X("nestedLabels", "rótulos-2D-TEMPLO-ANTERIOR-·-TRONO-DO-JAGUAR-·-CENOTE", "ocultos", "apontam para as camadas")],
    [O("ground"), O("plaza"), O("jungle", ("mata rala ao redor", "mata sobre a pirâmide")), O("pyramid"), O("serpentHeads"), O("city", ("cidade viva", "cidade vazia")), O("scaffold"),
     X("lithograph", "lito-gravura-2D-de-1843-Catherwood", "oculta", "El Castillo coberto de mata"), X("cards1843", "fichas-2D-1843-·-1920", "ocultas", "Stephens & Catherwood · Carnegie/INAH")],
    [O("ground"), O("plaza"), O("jungle", ("mata sobre a pirâmide", "mata só ao redor")), O("pyramid"), O("serpentHeads"), O("cenote"), O("today", ("sem turistas", "turistas atrás do cordão, caminhos")),
     X("fade", "fade-para-preto", "0", "1 no fim")],
]

# trilhas: (alvo, início, fim, de, para, easing)
anims = [
    [("pyramid.build", "0", "2", "1", "1"), ("plaster.on", "0", "2", "0", "0"), ("jungle.amount", "0", "2", "0.35", "0.35"), ("city.on", "0", "2", "0", "0"), ("cenote.cut", "0", "2", "0", "0"),
     ("sun.low", "0", "2", "0", "0"), ("serpent.shadow", "0", "2", "0", "0"), ("ghost.outer", "0", "2", "0", "0"), ("scaffold.on", "0", "2", "0", "0"), ("today.on", "0", "2", "0.6", "0.6"),
     ("ruler.reveal", W("s1", 11), W("s1", 13), "0", "1", "inOut")],
    [("pyramid.build", "0", "2", "0", "0"), ("plaster.on", "0", "2", "0", "0"), ("jungle.amount", "0", "2", "0.35", "0.35"), ("sun.low", "0", "2", "0", "0"), ("serpent.shadow", "0", "2", "0", "0"),
     ("ghost.outer", "0", "2", "0", "0"), ("scaffold.on", "0", "2", "0", "0"), ("today.on", "0", "2", "0", "0"), ("sacbe.on", "0", "2", "1", "1"),
     ("cenote.cut", W("s2", 1), W("s2", 4), "1", "0", "inOut"), ("nameCard.on", W("s2", 11), W("s2", 12), "0", "1", "inOut"), ("city.on", W("s2", 19), W("s2", 25), "0", "1", "linear"),
     ("offerings.drop", W("s2", 7), W("s2", 12), "0", "1", "linear")],
    [("crew.on", "0", "2", "1", "1"), ("quarry.cut", W("s3", 9) + " + 1", W("s3", 9) + " + 2", "1", "0", "linear"), ("pyramid.build", "0", "2", "0", "0"), ("plaster.on", "0", "2", "0", "0"), ("jungle.amount", "0", "2", "0.35", "0.35"), ("city.on", "0", "2", "1", "1"), ("sun.low", "0", "2", "0", "0"), ("serpent.shadow", "0", "2", "0", "0"),
     ("ghost.outer", "0", "2", "0", "0"), ("scaffold.on", "0", "2", "0", "0"), ("today.on", "0", "2", "0", "0"), ("quarry.cut", "0", "2", "0.2", "0.2"), ("quarry.cut", W("s3", 1), W("s3", 8), "0.2", "1", "linear"), ("ramp.on", W("s3", 9), W("s3", 16), "0", "1", "inOut"),
     ("pyramid.build", W("s3", 9), W("s3", 19), "0", "1", "inOut"), ("plaster.on", W("s3", 23), W("s3", 26), "0", "1", "inOut"), ("limePanel.on", W("s3", 24), W("s3", 25), "0", "1", "inOut")],
    [("crew.on", "0", "2", "1", "1"), ("crew.on", W("s4", 2) + " - 10", W("s4", 2) + " + 3", "1", "0", "linear"), ("plaster.on", "0", "2", "1", "1"), ("jungle.amount", "0", "2", "0.35", "0.35"), ("city.on", "0", "2", "1", "1"), ("sun.low", "0", "2", "0", "0"), ("serpent.shadow", "0", "2", "0", "0"), ("ghost.outer", "0", "2", "0", "0"),
     ("cal.tiers", W("s4", 5), W("s4", 7), "0", "1", "inOut"), ("cal.steps", W("s4", 9), W("s4", 12), "0", "1", "inOut"), ("cal.top", W("s4", 16), W("s4", 17), "0", "1", "inOut"),
     ("cal.sections", W("s4", 22), W("s4", 24), "0", "1", "inOut"), ("cal.panels", W("s4", 24), W("s4", 27), "0", "1", "inOut")],
    [("plaster.on", "0", "2", "1", "1"), ("jungle.amount", "0", "2", "0.35", "0.35"), ("city.on", "0", "2", "1", "1"), ("ghost.outer", "0", "2", "0", "0"),
     ("sun.low", W("s5", 2), W("s5", 6), "0", "1", "inOut"), ("serpent.shadow", W("s5", 6), W("s5", 16), "0", "1", "linear"), ("serpent.glow", W("s5", 17), W("s5", 20), "0", "1", "inOut"), ("serpent.shadow", "end(4) - 26", "end(4) - 6", "1", "0", "linear"), ("serpent.glow", "end(4) - 26", "end(4) - 6", "1", "0", "linear"), ("sun.low", "end(4) - 26", "end(4) - 6", "1", "0", "linear")],
    [("plaster.on", "0", "2", "1", "1"), ("jungle.amount", "0", "2", "0.35", "0.35"), ("city.on", "0", "2", "1", "1"), ("sun.low", "0", "2", "1", "1"), ("serpent.shadow", "0", "2", "1", "1"),
     ("ghost.outer", W("s6", 1), W("s6", 4), "0", "1", "inOut"), ("inner.reveal", W("s6", 4), W("s6", 9), "0", "1", "inOut"), ("throne.glow", W("s6", 17), W("s6", 19), "0", "1", "inOut"),
     ("cenote.below", W("s6", 21), W("s6", 23), "0", "1", "inOut"), ("ghost.outer", W("s6", 23), "end(5) - 2", "1", "0", "inOut")],
    [("plaster.on", "0", "2", "1", "1"), ("jungle.amount", "0", "2", "0.35", "0.35"), ("city.on", "0", "2", "1", "1"), ("sun.low", "0", W("s7", 2), "1", "0", "linear"), ("serpent.shadow", "0", "2", "0", "0"),
     ("ghost.outer", "0", "2", "0", "0"), ("scaffold.on", "0", "2", "0", "0"), ("today.on", "0", "2", "0", "0"),
     ("city.on", W("s7", 2), W("s7", 7), "1", "0", "linear"), ("plaster.on", W("s7", 8), W("s7", 12), "1", "0", "linear"), ("jungle.amount", W("s7", 8), W("s7", 15), "0.35", "1", "inOut"),
     ("lithograph.on", W("s7", 16), W("s7", 19), "0", "1", "inOut"), ("lithograph.on", W("s7", 22), W("s7", 23), "1", "0", "inOut"),
     ("jungle.amount", W("s7", 23), W("s7", 27), "1", "0.35", "inOut"), ("scaffold.on", W("s7", 23), W("s7", 27), "0", "1", "linear")],
    [("plaster.on", "0", "2", "0", "0"), ("jungle.amount", "0", "2", "0.35", "0.35"), ("city.on", "0", "2", "0", "0"), ("sun.low", "0", "2", "0", "0"), ("serpent.shadow", "0", "2", "0", "0"), ("ghost.outer", "0", "2", "0", "0"),
     ("scaffold.on", W("s8", 0), W("s8", 3), "1", "0", "linear"), ("today.on", W("s8", 0), W("s8", 4), "0", "1", "linear"), ("final.glow", W("s8", 21), W("s8", 24), "0", "1", "inOut"),
     ("fade", "end(7) - 14", "end(7) - 2", "0", "1", "inOut")],
]

badges = [
    [('EL CASTILLO · 30 M', "info", "Templo de Kukulcán · erguido ~900–1000 d.C.", Wp("s1", 11, 4), "end(0) - 4")],
    [('SEM RIOS NO YUCATÁN', "warning", "Água só dos cenotes, poços naturais", Wp("s2", 5, 2), W("s2", 11)),
     ('CENOTE SAGRADO · 60 M', "info", "Oferendas a Chaac, deus da chuva", Wp("s2", 23, 2), "end(1) - 4")],
    [('CALCÁRIO LOCAL', "info", "Cortado com pedra mais dura", Wp("s3", 2, 2), W("s3", 9)),
     ('SEM RODA, SEM ANIMAIS', "negative", "Rampas, cordas e gente", Wp("s3", 12, 2), W("s3", 17)),
     ('REBOCO DE CAL', "positive", "Calcário queimado vira cal branca", Wp("s3", 24, 2), "end(2) - 4")],
    [('365 DEGRAUS', "positive", "4 × 91 + a plataforma do topo", Wp("s4", 17, 2), W("s4", 22)),
     ('18 SEÇÕES · 52 PAINÉIS', "info", "Meses do Haab' · ciclo de 52 anos", Wp("s4", 24, 2), "end(3) - 4")],
    [('EQUINÓCIO · MAR / SET', "warning", "Serpente de luz na escada norte", Wp("s5", 5, 2), "end(4) - 4")],
    [('PIRÂMIDES ENCAIXADAS', "info", "Cada geração cobriu o templo anterior", Wp("s6", 4, 2), W("s6", 14)),
     ('CENOTE ABAIXO', "info", "Detectado em 2015 por tomografia", Wp("s6", 22, 2), "end(5) - 4")],
    [('ABANDONADA ~1200', "negative", "O poder mudou para Mayapán", Wp("s7", 3, 2), W("s7", 8)),
     ('DESENHOS DE 1843', "info", "Stephens & Catherwood · Incidents of Travel", Wp("s7", 18, 2), W("s7", 23)),
     ('RESTAURAÇÃO ANOS 1920', "positive", "Carnegie + governo mexicano", Wp("s7", 28, 2), "end(6) - 4")],
    [('PATRIMÔNIO DA HUMANIDADE', "positive", "UNESCO · 1988", Wp("s8", 2, 2), W("s8", 6)),
     ('MARAVILHA MUNDIAL · 2007', "positive", "Voto global · New7Wonders", Wp("s8", 6, 2), W("s8", 9)),
     ('2 MILHÕES DE VISITAS/ANO', "info", "O sítio arqueológico mais visitado do México", Wp("s8", 9, 2), W("s8", 15)),
     ('NINGUÉM MAIS SOBE', "negative", "Desde 2006 · preservação", Wp("s8", 16, 2), "end(7) - 12")],
]

highlights = [
    ["MIL", "ANOS", "MAIAS", "YUCATÁN", "PIRÂMIDE", "30", "METROS", "METAL", "RODA", "RIO", "COMO", "AINDA", "LÁ"],
    ["RIOS", "ÁGUA", "CENOTES", "CALCÁRIO", "CHICHÉN", "ITZÁ", "POÇO", "SAGRADO", "CIDADE"],
    ["CALCÁRIO", "PEDRA", "DURA", "RODA", "ANIMAIS", "RAMPAS", "CORDAS", "GENTE", "ENTULHO", "BLOCOS", "CAL", "BRANCA"],
    ["CASTILLO", "CALENDÁRIO", "TERRAÇOS", "ESCADAS", "91", "DEGRAUS", "365", "DIAS", "ANO", "DEZOITO", "SEÇÕES", "PAINÉIS"],
    ["EQUINÓCIO", "SOL", "TARDE", "ESCADA", "NORTE", "SERPENTE", "LUZ", "CABEÇAS", "PEDRA", "KUKULCÁN"],
    ["PIRÂMIDE", "TEMPLO", "DENTRO", "TRONO", "JAGUAR", "VERMELHO", "EMBAIXO", "CENOTE"],
    ["1200", "ABANDONADA", "SELVA", "MORRO", "MACIÇO", "1843", "DESENHOS", "MUNDO", "1920", "RESTAURAÇÃO"],
    ["HOJE", "PATRIMÔNIO", "HUMANIDADE", "MARAVILHA", "MUNDO", "2", "MILHÕES", "VISITAS", "ANO", "SOBE", "2006", "MIL", "ANOS", "AGORA", "SABE"],
]

audio = [
    [narr("s1"), sfx("whoosh", 0, 0.3), sfx("jungle-birds", W("s1", 0), 0.18), sfx("ruler-rise", W("s1", 11), 0.26), sfx("badge", W("s1", 15), 0.28), sfx("question", W("s1", 19), 0.3), sfx("question", W("s1", 21), 0.24)],
    [narr("s2"), sfx("whoosh-soft", 0, 0.25), sfx("water-drop", W("s2", 3), 0.3), sfx("badge", W("s2", 7), 0.28), sfx("card", W("s2", 11), 0.26), sfx("crowd-murmur", W("s2", 19), 0.18), sfx("offering-drop", W("s2", 22), 0.26), sfx("splash", W("s2", 24), 0.3), sfx("badge", W("s2", 25), 0.28)],
    [narr("s3"), sfx("whoosh-soft", 0, 0.25), sfx("chisel", W("s3", 2), 0.3), sfx("chisel", W("s3", 4), 0.26), sfx("stone-drop", W("s3", 6), 0.3), sfx("badge", W("s3", 4), 0.28), sfx("rope-creak", W("s3", 10), 0.26), sfx("build-rumble", W("s3", 9), 0.3), sfx("badge", W("s3", 14), 0.28), sfx("plaster-sweep", W("s3", 23), 0.3), sfx("badge", W("s3", 26), 0.28)],
    [narr("s4"), sfx("whoosh-soft", 0, 0.25), sfx("tick", W("s4", 5), 0.22), sfx("tick", W("s4", 6), 0.22), sfx("tick", W("s4", 9), 0.22), sfx("tick", W("s4", 10), 0.22), sfx("chime", W("s4", 17), 0.32), sfx("badge", W("s4", 19), 0.28), sfx("tick", W("s4", 22), 0.22), sfx("badge", W("s4", 26), 0.28)],
    [narr("s5"), sfx("whoosh-soft", 0, 0.25), sfx("sun-shimmer", W("s5", 3), 0.24), sfx("badge", W("s5", 7), 0.28)] + [sfx("shadow-tick", W("s5", 6 + 2 * k), 0.2) for k in range(1, 6)] + [sfx("serpent-glow", W("s5", 17), 0.32)],
    [narr("s6"), sfx("whoosh-soft", 0, 0.25), sfx("ghost", W("s6", 1), 0.3), sfx("badge", W("s6", 6), 0.28), sfx("inner-rise", W("s6", 6), 0.26), sfx("throne-shimmer", W("s6", 17), 0.3), sfx("deep-rumble", W("s6", 21), 0.34), sfx("badge", W("s6", 24), 0.28)],
    [narr("s7"), sfx("whoosh-soft", 0, 0.25), sfx("wind-dry", W("s7", 2), 0.22), sfx("badge", W("s7", 5), 0.28), sfx("leaves", W("s7", 8), 0.26), sfx("page", W("s7", 16), 0.3), sfx("badge", W("s7", 20), 0.28), sfx("hammer", W("s7", 23), 0.28), sfx("hammer", W("s7", 25), 0.24)],
    [narr("s8"), sfx("whoosh-soft", 0, 0.25), sfx("crowd-today", W("s8", 0), 0.2), sfx("badge", W("s8", 4), 0.28), sfx("badge", W("s8", 8), 0.28), sfx("badge", W("s8", 11), 0.28), sfx("camera-click", W("s8", 16), 0.26), sfx("badge", W("s8", 18), 0.28), sfx("final", W("s8", 25), 0.4), sfx("shimmer", W("s8", 21), 0.2)],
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
# limpa resíduos do gerador (expressões condicionais já resolvidas em Python não chegam aqui; só por segurança)
(ROOT / "scene-plan.ts").write_text(text, encoding="utf-8")
print("scene-plan.ts gerado:", len(text.splitlines()), "linhas ·", sum(len(v.split()) for v in N.values()), "palavras")
