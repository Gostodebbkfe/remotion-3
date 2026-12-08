"""Gerador pontual do scene-plan.ts do vídeo 7 (Petra, Fase 2). Não faz parte do pipeline: o plano gerado é a fonte da
verdade e, a partir daqui, mudanças são feitas AQUI (nunca em scene-plan.ts à mão) e o gerador é re-rodado.
Uso: python3 scripts/gen-plan-petra.py && python3 scripts/sync-plan.py && python3 scripts/validate_plan.py
&& npx tsx scripts/plan-probe.ts && npx tsc --noEmit && npx eslint src

Lê scripts/narration.json e o cabeçalho de tipos/utilitários do plano do vídeo 3 (producao/chichen-itza), troca os
imports das constantes do mundo e escreve as 8 cenas (câmera, objetos, trilhas, badges, destaques, legendas em blocos
<= 17 caracteres e cues de áudio). Os quadros das palavras W("sN", i) vêm do vo.json REAL (utils/timing.ts): os cortes
reais são 0 · 382 · 659 · 1026 · 1330 · 1633 · 1948 · 2337 · 2700.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
N = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))
OLD = (ROOT.parent / "chichen-itza" / "scene-plan.ts").read_text(encoding="utf-8")

PLANNED = [13, 14.6, 23.14, 18.73, 18.17, 10.73, 13.3, 12.33]  # v4 (2026-12-08): +34 s para o pedágio, a represa com andaimes, o túnel, o Qasr e o teatro
assert abs(sum(PLANNED) - 124) < 1e-9, sum(PLANNED)
FRAMES = [round(x * 30) for x in PLANNED]
assert sum(FRAMES) == 3720, FRAMES

# Quebras manuais de legenda (índice da 1ª palavra, texto) — locução inteira no mesmo bloco, sempre <= 17 caracteres.
MANUAL = {
    "s1": [(0, "Petra, Jordânia:"), (2, "uma cidade"), (4, "entalhada"), (5, "na rocha,"), (7, "quase quarenta"), (9, "metros de fachada"),
          (12, "no Tesouro."), (14, "Terremotos"), (15, "derrubaram"), (16, "a cidade;"), (18, "as fachadas"), (20, "seguem de pé"),
          (23, "há dois mil anos."), (27, "Como?")],
    "s2": [(0, "Tudo começa"), (2, "com incenso:"), (4, "a rota passa"), (7, "por aqui."), (9, "Os nabateus"), (11, "cobram pedágio"),
          (13, "e controlam"), (15, "os poços,"), (17, "num vale"), (19, "escondido"), (20, "atrás de um"), (23, "desfiladeiro."),
          (24, "No portão,"), (26, "cada caravana"), (28, "para:"), (29, "o cobrador"), (31, "confere"), (32, "a carga e,"),
          (35, "só então,"), (37, "a passagem"), (39, "se abre.")],
    "s3": [(0, "Chuva no deserto"), (3, "é enchente:"), (5, "a água desce"), (8, "das colinas"), (10, "em minutos"), (12, "e arrasta tudo"),
          (15, "pelo leito."), (17, "Na entrada"), (19, "do desfiladeiro,"), (21, "uma represa"), (23, "de treze metros,"),
          (26, "erguida bloco"), (28, "a bloco sobre"), (31, "andaimes"), (32, "de madeira,"), (34, "e um túnel"), (37, "de desvio"),
          (39, "de quase noventa"), (42, "metros,"), (43, "para a enchente"), (46, "contornar"), (47, "a entrada."), (49, "Lá dentro,"),
          (51, "canal coberto"), (53, "e tubos"), (55, "de cerâmica;"), (57, "na cidade,"), (59, "duzentas"), (60, "cisternas.")],
    "s4": [(0, "O Tesouro:"), (2, "fachada entalhada"), (4, "de cima"), (6, "para baixo,"), (8, "sem andaimes."), (10, "Os entalhadores"),
          (12, "descem pela"), (14, "rocha conforme"), (16, "ela nasce:"), (18, "primeiro"), (19, "a silhueta,"), (21, "depois"),
          (22, "as molduras,"), (24, "por fim"), (26, "os detalhes."), (28, "Seis colunas"), (30, "coríntias,"), (31, "um templo"),
          (33, "circular"), (34, "no segundo"), (36, "andar,"), (37, "uma urna"), (39, "no topo."), (41, "Três anos"), (43, "de obra.")],
    "s5": [(0, "A cidade"), (2, "construída:"), (3, "Qasr al-Bint,"), (5, "com vigas"), (7, "de junípero"), (9, "contra os"), (11, "abalos,"),
          (12, "sobe sobre"), (14, "um pódio"), (16, "de degraus;"), (18, "cordas e"), (20, "cunhas erguem"), (22, "os blocos."),
          (24, "Um teatro"), (26, "de quarenta"), (28, "e cinco"), (30, "fileiras,"), (31, "cortado na"), (33, "encosta de"),
          (35, "baixo para cima,"), (38, "com a"), (40, "parede de cena"), (43, "em alvenaria."), (45, "E uma longa"), (48, "rua de colunas.")],
    "s6": [(0, "E paredes viram"), (3, "arquitetura:"), (4, "oitocentas"), (5, "fachadas."), (6, "Os Túmulos Reais,"), (9, "na parede leste."),
          (12, "O Mosteiro,"), (14, "quarenta e sete"), (17, "metros,"), (18, "no alto"), (20, "de oitocentos"), (22, "degraus.")],
    "s7": [(0, "Em 363,"), (2, "um terremoto"), (4, "atinge Petra:"), (6, "quase metade rui."), (9, "Templo, teatro,"), (11, "rua: o que"),
          (14, "foi construído"), (16, "vai ao chão."), (19, "As fachadas"), (21, "ficam: elas"), (23, "são o penhasco."), (26, "A cidade"), (28, "esvazia.")],
    "s8": [(0, "Hoje, o vento"), (3, "e o sal roem"), (7, "cerca de um"), (10, "centímetro"), (11, "por milênio."), (13, "Patrimônio"), (14, "em 1985,"),
          (16, "maravilha"), (17, "em 2007,"), (19, "quase seiscentas"), (21, "mil visitas"), (23, "por ano."), (25, "Agora"), (26, "você sabe.")],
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


# ---------------------------------------------------------------- cabeçalho (tipos + utilitários) do plano do vídeo 3
header = OLD[:OLD.index("/** Poses de câmera em comum")]
header = header.replace('import { CENOTE_CENTER, CENOTE_INNER, PYRAMID_HALF, QUARRY_TARGET } from "./src/components/siteConstants";',
                        'import { GATE_X, MONASTERY, QASR, THEATRE, TRENCH, TREASURY } from "./src/components/siteConstants";')
assert "siteConstants" in header
header = re.sub(r"// scene-plan\.ts — Fase 1 \(roteiro, 2026-12-05\)\..*?câmera/áudio são LOCAIS à cena; startFrame é global\.",
                "// scene-plan.ts — Fase 2 (roteiro aprovado em 2026-12-07; cortes reais da narração voice-04). Contrato de dados;\n"
                "// src/data/scenes.ts é a cópia em sincronia (gere com `python3 scripts/sync-plan.py`). Vídeo 7 (\"Petra: como foi\n"
                "// construída — e por que ainda está de pé\"). Os imports apontam para utils/ do projeto e utils/timing.ts deriva os cortes\n"
                "// do vo.json medido. Frames de animações/badges/câmera/áudio são LOCAIS à cena; startFrame é global.", header, flags=re.S)
assert "Vídeo 7" in header
header = re.sub(r"plannedSeconds: \[.*?// soma 90 s → .*? = 2700 frames",
                "plannedSeconds: [13, 14.6, 23.14, 18.73, 18.17, 10.73, 13.3, 12.33], // soma 124 s → %s = 3720 frames (nominal; os cortes reais vêm do vo.json: 390 · 438 · 694 · 562 · 545 · 322 · 399 · 370)" % "·".join(str(x) for x in FRAMES), header)
assert "plannedSeconds: [13, 14.6" in header
header = header.replace("durationInFrames: 90 * FPS", "durationInFrames: 124 * FPS")
assert "durationInFrames: 124 * FPS" in header

# ---------------------------------------------------------------- poses, objetos
poses = '''/** Poses de câmera em comum entre as cenas (a última chave de uma cena = primeira da seguinte). Vídeo de DIA claro, exceto
 *  a cena 7 (anoitecer pela trilha night.amount) e a tempestade da cena 3 (storm.amount / rain.amount); luz dourada baixa no
 *  voo ao Mosteiro (sun.low, cena 6).
 *  Mundo (1 u3d = 1 m): x = leste, z = sul, y = cima. Siq = fenda ao longo de x de 240 (praça do Tesouro) a 900 (boca), paredes
 *  de 80 m, meia-largura 6. Praça do Tesouro x 60–240 / z −90…100; Tesouro em x = 60, z = −20, de frente para +x (39 m × 25 m).
 *  Corredor/Rua das Fachadas x −80…60 / z 60…100. Cidade x −560…−80 / z 40…260; rua colonnada em z = 150 (Porta do Temenos
 *  x = −110 → Qasr al-Bint [−495, 0, 190], 23 m); teatro [−200, 0, 262] com a cavea para sul; Túmulos Reais na parede z = 40.
 *  Mosteiro na face leste do maciço oeste (x = −560, y = 60, z = −60). Represa x = 905; túnel até [855, 1, −96]; Wadi Musa
 *  no platô leste (x 1010–1320, y = 24). Convenção orbit: az 0 = câmera no SUL (+z) olhando para o norte, az 90 = LESTE (+x),
 *  az 180 = NORTE, az 270 = OESTE; elevação positiva = de cima. Quadro 9:16 com FOV 24°: largura visível ≈ 0,24 × dist,
 *  altura ≈ 0,43 × dist — planos gerais a 700–1800 m, closes a 60–150 m. Maciços: 80 m (Siq), 70 m (vale), 100 m (oeste),
 *  24 m (platô leste) — a câmera nunca fica dentro da rocha. */
const P = {
  // s1 — gancho: dentro do Siq, baixo (y ≈ 6–10), avançando entre paredes de 80 m; o vão abre e o Tesouro surge de frente
  siqIn: orbit([330, 24, 0], 130, 90, -8), // câmera em x ≈ 460, y ≈ 6: a fenda à frente, paredes saindo do quadro
  siqMid: orbit([230, 22, 2], 120, 90, -6), // x ≈ 350, no eixo do corredor: nichos passam no 1º plano
  tesouroFar: orbit([TREASURY.x, 18.5, TREASURY.z], 191, 84, 2), // na boca (x ≈ 250, no eixo do corredor): o Tesouro de frente, ainda pequeno
  tesouroMid: orbit([TREASURY.x, 18.5, TREASURY.z], 145, 82, 3), // dolly-in até 145 m: a fachada de 39 m × 25 m cabe inteira
  ganchoHigh: orbit([70, 20, -10], 210, 55, 28), // grua sobre a praça (câmera na quina SE, 119 m acima): o Tesouro de 3/4 com o paredão atrás
  // s2 — por quê (ali): planalto a leste visto de alto (boca do Siq, arco, Wadi Musa); depois o vale fechado do outro lado
  rotaWide: orbit([1080, 8, 8], 230, 72, 16), // do leste, sobre o wadi aberto (71 m): a caravana avança para o portão, na boca do Siq
  valeFechado: orbit([880, 10, 0], 100, 90, 12), // dentro da boca do Siq (x ≈ 978), olhando o corredor: o vale fica escondido atrás dele
  // s3 — como (1): a boca do Siq pelo leito do wadi (represa, túnel em raio-x), o canal dentro do Siq, as cisternas sob a cidade
  damSlot: orbit([905, 6, 0], 120, 90, 6), // dentro do cânion leste: a enxurrada vem de trás da câmera e bate na boca do Siq
  damClose: orbit([905, 7, 0], 70, 90, 5), // a represa bloco a bloco, de perto
  damTop: orbit([905, 7, 0], 120, 90, 72), // sobe na vertical para cima do paredão (saída do cânion sem atravessar rocha)
  tunnelView: orbit([880, 3, -50], 420, 40, 38), // de alto, no eixo do túnel (câmera no SE): o túnel Al-Mudhlim atravessa o esporo em raio-x, de baixo (represa) a cima (Wadi Mudhlim)
  siqCanal: orbit([600, 2, 0], 60, 90, 32), // dentro do Siq em raio-x, olhando o piso de cima (34 m): canal coberto (esq.) e tubos de cerâmica (dir.)
  siqTop: orbit([600, 4, 0], 160, 90, 80), // na vertical sobre o Siq: entra e sai do cânion na vertical
  cisternas: orbit([-400, 0, 220], 300, 90, 50), // de cima, pelo leste: a grade 3 × 3 de cisternas (x −425…−375 · z 195…245) cabe no quadro com o piso translúcido
  // s4 — como (2): a parede do Tesouro ainda inteira (3/4), o 1º pavimento, o tholos, a urna, a fachada inteira
  tesouroRaw: orbit([TREASURY.x, 20, TREASURY.z], 110, 62, 8),
  tesouroLow: orbit([TREASURY.x, 11, TREASURY.z], 84, 68, 7),
  tesouroTholos: orbit([TREASURY.x, 25, TREASURY.z], 70, 80, 6),
  tesouroUrn: orbit([TREASURY.x, 35, TREASURY.z], 60, 85, 8),
  // s5 — como (3): o centro do vale — Qasr al-Bint de perto (vigas), o teatro na encosta sul, a rua de colunas
  qasr: orbit([QASR[0], 12, 172], 210, 80, 18),
  qasrClose: orbit([QASR[0], 12, 180], 150, 60, 12),
  theatre: orbit([THEATRE[0], 10, 285], 380, 180, 32), // do norte, alto: as 45 fileiras sobem na encosta sul
  street: orbit([-290, 6, 150], 300, 90, 22), // ao longo da rua, de leste (Porta do Temenos) para oeste
  // s2 (v4) — pedágio detalhado: torres almenadas, barreira levadiça, cabine do cobrador, mesa de carga
  gateWide: orbit([GATE_X, 6, 0], 200, 84, 8), // de leste, dentro do wadi (o platô de 24 m começa em z = ±40): a caravana chega e para diante do portão
  gateClose: orbit([GATE_X, 5, 0], 120, 84, 6), // close: barreira, cabine, cobrador de braço estendido
  gateLow: orbit([GATE_X, 3.5, 0], 30, 84, 3), // quase à altura dos camelos: a barreira levanta no "se abre"
  // s3 (v4) — a enchente no planalto, a represa com andaimes, o túnel por dentro, o canal e as cisternas
  floodWide: orbit([1150, 4, 0], 150, 180, 34), // do norte, bem acima do platô: o wadi inteiro e a enxurrada que desce de leste
  damWide: orbit([905, 8, 0], 150, 90, 11),
  damScaffold: orbit([905, 6, 0], 46, 88, 4), // de perto, no eixo do wadi: os operários EM PÉ nas pranchas dos andaimes
  tunnelIn: orbit([855, 4, -96], 90, 209.3, 4), // no eixo do túnel, de fora (Wadi Mudhlim): a boca de frente
  canalClose: orbit([610, 1.2, 0], 55, 90, 30), // o canal coberto (esq.) e os tubos de cerâmica (dir.) de perto
  cisternClose: orbit([-400, 0, 220], 170, 90, 42), // a grade de cisternas sob a cidade, em raio-x
  // s4 (v4) — o entalhe de perto
  tesouroCarve: orbit([TREASURY.x, 13, TREASURY.z], 54, 72, 7), // os entalhadores na banqueta, de frente
  // s5 (v4) — Qasr (pódio, cordas) e teatro (cavea, frons em alvenaria)
  qasrPodium: orbit([QASR[0] + 10, 6, QASR[2] + 8], 62, 122, 7),
  theatreCavea: orbit([THEATRE[0], 12, 250], 175, 176, 30), // do sul, alto: as 45 fileiras sobem na encosta
  theatreFront: orbit([THEATRE[0], 12, 212], 46, 0, 10), // do sul (entre a cavea e o frons): a parede de cena de frente // de perto, do sul: o frons scaenae em alvenaria
  // s6 — como (4): o vale inteiro (as fachadas acendem em onda), o paredão dos Túmulos Reais, o voo até o Mosteiro
  fachadasWide: orbit([-320, 25, 150], 520, 60, 35),
  royal: orbit([-225, 10, 40], 260, 40, 25),
  monastery: orbit([MONASTERY.x + 4, 84, MONASTERY.z], 190, 55, 6), // do sudeste do pátio: o Ad-Deir de 3/4, a escadaria e o terraço à direita
  monasteryWide: orbit([MONASTERY.x + 20, 70, MONASTERY.z + 10], 420, 8, 18), // recuo para o alto do vale, ao sul, olhando pelo pátio: o Mosteiro no alto, a cidade embaixo
  // s7 — por que ainda está de pé (1): o centro do vale do nordeste (a tarde cai); DEPOIS um close para cada coisa destruída
  // (Qasr al-Bint, frons scaenae do teatro, colunas da rua) e só então o paredão intacto sob a lua e a saída. Anoitecer a 0,5
  // (e 0,75 só no paredão, sob a lua): a 0,7 os closes ficavam cinza e a destruição não se lia.
  cityNE: orbit([-380, 15, 160], 380, 135, 24),
  cityRuin: orbit([-420, 10, 170], 260, 110, 18),
  qasrRuin: orbit([QASR[0] + 2, 10, QASR[2]], 118, 100, 10), // de leste (a entrada com as 4 colunas), 118 m: o topo desaba durante "quase metade rui. Templo"
  qasrRuinNear: orbit([QASR[0] + 2, 9, QASR[2]], 100, 104, 8),
  theatreRuin: orbit([THEATRE[0], 7, 210], 100, 176, 12), // do sul (da cidade), mirando o frons scaenae (z = 204): a parede de alvenaria cai; a cavea na rocha fica
  theatreRuinNear: orbit([THEATRE[0], 6, 206], 70, 176, 10), // 70 m, quase frontal: a parede ocupa ~40 % da altura; a rua (z = 150) fica fora do quadro
  streetRuin: orbit([-300, 4, 150], 120, 95, 9), // ao longo da rua, de leste, 15 m acima das colunas: elas tombam em sequência para o oeste
  streetRuinNear: orbit([-320, 4, 150], 105, 92, 7),
  royalNight: orbit([-225, 0, 40], 230, 35, 14), // alvo na base do paredão: as fachadas ficam na metade de cima do quadro (o painel de corte entra embaixo)
  exitView: orbit([300, 1.5, 0], 70, 90, 9), // dentro do Siq (x ≈ 369, 12 m acima do piso): os moradores entram no corredor e passam sob a câmera
  // s8 — hoje: o Tesouro de frente com os turistas; a trincheira em dois planos (médio de ENE, depois close de SSE — a
  // parede sul da praça está em z = 100, 30 m ao sul da trincheira: a câmera do close fica a 4 m dela, nunca dentro)
  trenchMid: orbit([TRENCH[0] - 1, -0.6, TRENCH[2] - 1], 66, 70, 33), // 66 m: a trincheira inteira, a malha de cordéis, os montes de terra, os arqueólogos
  trenchClose: orbit([TRENCH[0] - 2, -0.8, TRENCH[2] - 4], 36, 14, 38), // 36 m: o corte estratigráfico, os achados no piso, quem escava
  trenchTop: orbit([TRENCH[0], 0, TRENCH[2]], 74, 90, 66), // sobe até 68 m sobre a trincheira e olha para baixo, de leste: a escavação inteira (26 × 7 m) preenche o quadro
  finalEast: orbit([1150, 10, 0], 520, 90, 10), // de leste, a 100 m do platô: Wadi Musa em primeiro plano, o paredão do Siq e o vale atrás
};

const OBJ = {
  cliffs: { id: "cliffs", type: "maciços-de-arenito-umm-ishrin-em-camadas-com-fachadas-rupestres-instanciadas", visible: true },
  siq: { id: "siq", type: "fenda-do-siq-1,2-km-paredes-de-80-m-nichos-e-betilos", visible: true },
  water: { id: "water", type: "obras-hidráulicas-represa-bab-as-siq-túnel-al-mudhlim-canal-coberto-tubos-de-cerâmica", visible: true },
  treasury: { id: "treasury", type: "tesouro-al-khazneh-39-m-×-25-m-6-colunas-coríntias-tholos-urna", visible: true },
  city: { id: "city", type: "cidade-construída-qasr-al-bint-leões-alados-grande-templo-casas-de-taipa", visible: true },
  theatre: { id: "theatre", type: "teatro-45-fileiras-cortado-na-encosta-sul-frons-scaenae-de-alvenaria", visible: true },
  street: { id: "street", type: "rua-colonnada-lojas-e-porta-do-temenos", visible: true },
  royal: { id: "royal", type: "túmulos-reais-na-parede-norte-urna-seda-coríntio-palácio", visible: true },
  monastery: { id: "monastery", type: "mosteiro-ad-deir-47-m-×-48-m-no-alto-com-escadaria-na-rocha", visible: true },
  caravan: { id: "caravan", type: "caravana-de-camelos-e-condutores-na-rota-do-incenso", visible: true },
  people: { id: "people", type: "gente-do-diorama-operários-entalhadores-moradores-turistas-arqueólogos", visible: true },
  today: { id: "today", type: "petra-de-hoje-wadi-musa-no-platô-centro-de-visitantes-trincheira-poeira-de-erosão", visible: true },
};

'''

ids = ["scene-01-gancho", "scene-02-rota", "scene-03-agua", "scene-04-entalhe", "scene-05-cidade", "scene-06-escala", "scene-07-terremoto", "scene-08-hoje"]
titles = [
    "1 · gancho: Petra, quase 40 m de fachada na rocha; terremotos derrubaram a cidade, as fachadas seguem de pé — Como?",
    "2 · por quê (ali): a rota do incenso passa por aqui — pedágio com torre, barreira e cobrador; poços; vale escondido atrás do desfiladeiro",
    "3 · como (1): domar a enchente — represa de 13 m erguida sobre andaimes, túnel de desvio de 88 m, canal e tubos no Siq, 200 cisternas",
    "4 · como (2): o Tesouro entalhado de cima para baixo, sem andaimes — silhueta, molduras, detalhes; 6 colunas, tholos, urna; 3 anos",
    "5 · como (3): a cidade construída — Qasr al-Bint sobre pódio, com vigas de junípero e cordas; teatro de 45 fileiras com frons em alvenaria; rua de colunas",
    "6 · como (4): a escala — 800 fachadas, Túmulos Reais, o Mosteiro de 47 m no alto de 800 degraus",
    "7 · por que ainda está de pé (1): 363 — o que foi construído cai, as fachadas ficam (elas são o penhasco), a cidade esvazia",
    "8 · por que ainda está de pé (2): hoje — 1 cm por milênio, 1985, 2007, 582 mil visitas — agora você sabe",
]

cams = [
    # s1: dentro do Siq (dolly), o vão abre no "quase" (W7), dolly-in até 120 m na régua, grua no "Terremotos" (W14)
    'key(0, P.siqIn), key(%s, P.siqMid, "linear"), key(%s, P.tesouroFar, "soft"), key(%s, P.tesouroMid, "linear"), key(%s, P.ganchoHigh, "soft"), key(end(0), P.ganchoHigh, "linear"),'
    % (W("s1", 5), W("s1", 7) + " + 10", W("s1", 13), W("s1", 14)),
    # s2 (v4): corte para o planalto leste; a caravana anda até o portão (W7); o portão ergue-se no "pedágio" (W9→W12);
    # close do cobrador e da barreira; CORTE para o vale fechado no "num vale escondido" (W15+2) e de volta ao portão
    # no "No portão" (W23); a barreira levanta no "se abre" (W37→W40), quase à altura dos camelos
    'key(0, P.ganchoHigh), key(6, P.rotaWide, "soft"), key(%s, P.rotaWide, "linear"), key(%s, P.gateWide, "soft"), key(%s, P.gateClose, "soft"), key(%s, P.gateClose, "linear"),'
    ' key(%s + 1, P.gateClose, "linear"), key(%s + 2, P.valeFechado, "linear"), key(%s, P.valeFechado, "linear"), key(%s, P.gateWide, "soft"),'
    ' key(%s, P.gateClose, "linear"), key(%s, P.gateLow, "soft"), key(end(1) - 1, P.gateWide, "linear"),'
    % (W("s2", 4), W("s2", 7), W("s2", 11), W("s2", 15), W("s2", 15), W("s2", 15), W("s2", 22), W("s2", 23), W("s2", 26), W("s2", 37)),
    # s3 (v4): CORTE para o planalto na enchente; a água desce até a boca (W7); a represa inteira (W17) e os andaimes
    # de perto (W21→W33); CORTE para o túnel em raio-x (W33+2) e por dentro (W43); CORTE para o canal e os tubos (W49);
    # CORTE para as cisternas (W56+2)
    'key(0, P.gateWide), key(6, P.floodWide, "soft"), key(W("s3", 4), P.floodWide, "linear"), key(W("s3", 7), P.damSlot, "soft"),'
    ' key(W("s3", 16), P.damSlot, "linear"), key(W("s3", 17), P.damWide, "soft"), key(W("s3", 21), P.damScaffold, "soft"),'
    ' key(W("s3", 33), P.damScaffold, "linear"), key(W("s3", 33) + 1, P.damScaffold, "linear"), key(W("s3", 33) + 2, P.damWide, "soft"),'
    ' key(W("s3", 42), P.damSlot, "soft"), key(W("s3", 48) + 1, P.damSlot, "linear"), key(W("s3", 48) + 2, P.siqCanal, "linear"),'
    ' key(W("s3", 49), P.canalClose, "soft"), key(W("s3", 55), P.canalClose, "linear"), key(W("s3", 55) + 1, P.canalClose, "linear"),'
    ' key(W("s3", 55) + 2, P.cisternas, "linear"), key(end(2) - 1, P.cisternas, "linear"),\n',
    # s4 (v4): a parede inteira; os entalhadores de perto (W12→W17); a ordem inferior enquanto a silhueta vira moldura
    # e detalhe (W18→W27); o tholos (W28→W36); a urna (W37→W40); a fachada inteira no "Três anos"
    'key(0, P.cisternas), key(6, P.tesouroRaw, "soft"), key(%s, P.tesouroRaw, "linear"), key(%s, P.tesouroLow, "soft"), key(%s, P.tesouroCarve, "soft"),'
    ' key(%s, P.tesouroCarve, "linear"), key(%s, P.tesouroLow, "soft"), key(%s, P.tesouroLow, "linear"), key(%s, P.tesouroTholos, "soft"),'
    ' key(%s, P.tesouroTholos, "linear"), key(%s, P.tesouroUrn, "soft"), key(%s, P.tesouroUrn, "linear"), key(%s, P.tesouroMid, "soft"), key(end(3), P.tesouroMid, "linear"),'
    % (W("s4", 9), W("s4", 10), W("s4", 12), W("s4", 17), W("s4", 18), W("s4", 27), W("s4", 28), W("s4", 36), W("s4", 37), W("s4", 40), W("s4", 41)),
    # s5 (v4): o Qasr de perto (vigas, W5); o pódio e as cordas erguendo blocos (W12→W23); a cavea do teatro (W24→W37);
    # o frons scaenae em alvenaria (W38→W44); a rua de colunas (W45)
    'key(0, P.tesouroMid), key(6, P.qasr, "soft"), key(%s, P.qasr, "linear"), key(%s, P.qasrClose, "soft"), key(%s, P.qasrClose, "linear"),'
    ' key(%s, P.qasrPodium, "soft"), key(%s, P.qasrPodium, "linear"), key(%s, P.theatreCavea, "soft"), key(%s, P.theatreCavea, "linear"),'
    ' key(%s, P.theatreFront, "soft"), key(%s, P.theatreFront, "linear"), key(%s, P.street, "soft"), key(end(4), P.street, "linear"),'
    % (W("s5", 3), W("s5", 5), W("s5", 11), W("s5", 12), W("s5", 23), W("s5", 24), W("s5", 37), W("s5", 38), W("s5", 44), W("s5", 45)),
    # s6: contínuo — sobe e orbita para o vale inteiro no "oitocentas" (W4); Túmulos Reais (W6); voo ao Mosteiro (W12); recuo (W18)
    'key(0, P.street), key(%s, P.fachadasWide, "soft"), key(%s, P.fachadasWide, "linear"), key(%s, P.royal, "soft"), key(%s, P.royal, "linear"), key(%s, P.monastery, "soft"), key(%s, P.monastery, "linear"), key(%s, P.monasteryWide, "soft"), key(end(5), P.monasteryWide, "linear"),'
    % (W("s6", 4), W("s6", 5), W("s6", 8), W("s6", 11), W("s6", 14), W("s6", 18), W("s6", 22)),
    # s7: corte para o vale do nordeste (a tarde cai) até o "terremoto" (W3); desce ao centro da cidade enquanto tudo treme;
    # close do Qasr al-Bint desabando (f112→W9, "quase metade rui" + "Templo" nomeado em cima dele); CORTE para o teatro
    # exatamente no "teatro" (W10+1→W11) e CORTE para a rua no "rua:" (W11+1→268, "o que foi construído vai ao chão") —
    # cada corte acontece sobre a palavra que nomeia o que está caindo; sobe ao paredão intacto no "As fachadas ficam"
    # (W20); a saída pelo Siq no "A cidade esvazia" (W26); a noite passa para a manhã
    'key(0, P.monasteryWide), key(6, P.cityNE, "soft"), key(56, P.cityNE, "linear"), key(70, P.cityRuin, "soft"), key(106, P.cityRuin, "linear"), key(112, P.qasrRuin, "soft"), key(%s, P.qasrRuinNear, "linear"), key(%s, P.qasrRuinNear, "linear"), key(%s, P.theatreRuin, "linear"), key(%s, P.theatreRuinNear, "linear"), key(%s, P.streetRuin, "linear"), key(268, P.streetRuinNear, "linear"), key(%s, P.royalNight, "soft"), key(%s, P.royalNight, "linear"), key(%s + 1, P.exitView, "soft"), key(end(6), P.exitView, "linear"),'
    % (W("s7", 9), W("s7", 10), W("s7", 10) + " + 1", W("s7", 11), W("s7", 11) + " + 1", W("s7", 21) + " - 6", W("s7", 26), W("s7", 26)),
    # s8: corte para o Tesouro de frente (dia) até "2007" (W18); CORTE para a trincheira quando o selo "582 mil visitas" entra
    # (W19+1), plano médio de ENE → arco e push-in até o close de SSE (até f298); sobe sobre a trincheira até o plano
    # inteiro de cima (f310, seguro durante a pausa) e CORTE para o plano final no "Agora" (W25): Wadi Musa em primeiro
    # plano. Um voo (whip) até lá atravessava os topos dos maciços do Siq: ~10 quadros só com areia (v2 e v3) — corta-se.
    'key(0, P.exitView), key(6, P.tesouroMid, "soft"), key(%s, P.tesouroMid, "linear"), key(%s, P.tesouroMid, "linear"), key(%s + 1, P.trenchMid, "linear"), key(296, P.trenchClose, "soft"), key(310, P.trenchTop, "soft"), key(%s, P.trenchTop, "linear"), key(%s, P.finalEast, "linear"), key(end(7), P.finalEast, "linear"),'
    % (W("s8", 18), W("s8", 19), W("s8", 19), W("s8", 25) + " - 1", W("s8", 25)),
]
movements = ["dolly-in", "dolly-in", "dolly-in", "dolly-in", "orbit", "orbit", "orbit", "vertical"]


def O(oid, state=None):
    return (oid, state)


def X(oid, typ, a, b):
    return (oid, typ, a, b)


BASE = [O("cliffs"), O("siq"), O("royal"), O("monastery")]
objects = [
    BASE + [O("water", ("seco (hoje)", "seco (hoje)")), O("treasury", ("fachada inteira (hoje)", "fachada inteira")), O("city", ("Qasr em ruína, rua tombada (hoje)", "idem")), O("theatre"), O("street", ("colunas tombadas", "colunas tombadas")), X("ruler", "régua-2D-39-m-na-fachada", "oculta", "sobe do chão ao topo")],
    BASE + [O("water"), O("treasury"), O("city", ("sem templos nem rua (antes da obra)", "idem")), O("caravan", ("caravana parada a leste", "caravana caminha até o portão")), X("gate", "portão-do-pedágio-na-boca-do-siq", "aberto", "fechado (dois batentes)"), X("wells", "poços-ao-longo-da-rota", "apagados", "acesos em sequência"), X("route", "rota-pontilhada-2D-Arábia→Mediterrâneo", "oculta", "desenhada até o portão")],
    BASE + [O("water", ("seco", "represa de 13 m, túnel em raio-x, canal e tubos com água, cisternas cheias")), O("treasury"), O("city", ("só casas e cisternas", "cisternas enchendo")), O("caravan", ("no portão", "no portão")), X("xray", "raio-x-dos-maciços-e-do-piso", "opaco", "translúcido"), X("storm", "chuva-e-céu-de-temporal", "claro", "chuva (W0–W11)")],
    BASE + [O("water"), O("treasury", ("parede lisa com a banqueta de trabalho", "fachada entalhada de cima para baixo")), O("city", ("só casas", "só casas")), O("people", ("sem gente", "entalhadores na banqueta, carregadores no pátio; saem pela banqueta"))],
    BASE + [O("water", ("canal e tubos com água", "idem")), O("treasury"), O("city", ("sem templos", "Qasr al-Bint e Leões Alados erguidos bloco a bloco")), O("theatre", ("encosta lisa", "45 fileiras cortadas de baixo para cima")), O("street", ("sem colunas", "colunas e lojas em sequência até a Porta do Temenos")), O("people", ("moradores no vale, operários no Qasr e na rua", "idem")), X("beams", "vigas-de-junípero-na-parede-do-qasr", "ocultas", "em destaque (raio-x)")],
    BASE + [O("water", ("canal e tubos com água", "idem")), O("treasury"), O("city"), O("theatre"), O("street"), O("people", ("moradores no vale", "moradores no vale")), X("wave", "fachadas-rupestres-acendem-em-onda", "apagadas", "acesas (contador até 800)")],
    BASE + [O("water", ("canal com água", "canal rachado, água parada")), O("treasury", ("fachada inteira", "fachada inteira (intacta)")), O("city", ("de pé", "Qasr sem o topo, Leões Alados desabado, casas esvaziadas")), O("theatre", ("de pé", "frons scaenae caída; cavea intacta")), O("street", ("colunas de pé", "colunas tombadas")), O("people", ("moradores no vale", "moradores saem pelo Siq; a cidade esvazia")), X("quake", "terremoto-de-363-mundo-treme", "parado", "tremendo"), X("night", "anoitecer-na-cena-7", "dia", "0,5 de noite → 0,75 sob a lua → manhã")],
    BASE + [O("water", ("canal seco", "canal seco")), O("treasury", ("fachada inteira", "fachada inteira")), O("city", ("escombros", "escombros")), O("street", ("colunas tombadas", "colunas tombadas")), O("people", ("sem moradores", "turistas na praça, arqueólogos na trincheira")), O("today", ("Wadi Musa oculta", "Wadi Musa no platô, trincheira, poeira de erosão")), X("fade", "fade-para-preto", "0", "1 no fim")],
]

# trilhas: (alvo, valor no início de cada cena) — o estado do mundo "hoje" (cena 1) é o padrão; cada cena sobrescreve
Z = [("dam.build", "1", "1"), ("water.flood", "0", "0"), ("water.siq", "0", "0"), ("water.pond", "0", "0"), ("water.tunnel", "0", "0"), ("water.mudhlim", "0", "0"),
     ("water.canal", "0", "0"), ("water.pipe", "0", "0"), ("water.break", "0", "0"), ("gate.on", "1", "1"), ("gate.open", "0", "0"), ("wells.on", "0", "0"),
     ("cliffs.xray", "0", "0"), ("ground.xray", "0", "0"), ("facades.highlight", "0", "0"), ("treasury.carve", "1", "1"), ("cistern.fill", "0", "0"),
     ("city.build", "1", "1"), ("theatre.carve", "1", "1"), ("street.build", "1", "1"), ("city.houses", "1", "1"), ("ruin.on", "1", "1"), ("ruin.street", "1", "1"), ("beam.highlight", "0", "0"),
     ("caravan.on", "1", "1"), ("caravan.progress", "0.5", "0.5"),
     ("people.dam", "0", "0"), ("people.ledge", "0", "0"), ("people.ledgeLeave", "0", "0"), ("people.ground", "0", "0"), ("people.city", "0", "0"), ("people.residents", "0", "0"),
     ("people.leave", "0", "0"), ("people.tourists", "0", "0"), ("people.arch", "0", "0"),
     ("town.on", "0", "0"), ("trench.on", "0", "0"), ("erosion.on", "0", "0"),
     ("quake.on", "0", "0"), ("night.amount", "0", "0"), ("sun.low", "0", "0"), ("storm.amount", "0", "0"), ("rain.amount", "0", "0"), ("fade", "0", "0"),
     ("counter.years", "0", "0"), ("counter.erosion", "0", "0"), ("counter.visits", "0", "0"), ("ruler.reveal", "0", "0")]


def state(**kw):
    """Trilhas de estado no início da cena (0→2 frames), com sobreposições nomeadas (underscore → ponto)."""
    d = {t: (a, b) for t, a, b in Z}
    for k, v in kw.items():
        d[k.replace("_", ".")] = (str(v), str(v))
    return [(t, "0", "2", a, b) for t, (a, b) in d.items()]


E0 = "end(0) - 4"
anims = [
    # s1 — hoje: cidade em ruínas, fachadas de pé; a régua 39 m sobe em "quase quarenta metros" (W7→W10)
    state(dam_build=0) + [("ruler.reveal", W("s1", 7), W("s1", 10), "0", "1", "inOut")],
    # s2 (v4) — o pedágio: o portão ergue-se no "pedágio" (W9→W12); a caravana anda até ele e PARA (W7→W17); os poços
    # acendem (W13→W16); a carga é conferida (a caravana espera); a barreira levanta no "a passagem se abre" (W37→W40)
    state(city_build=0, theatre_carve=0, street_build=0, ruin_on=0, ruin_street=0, caravan_progress=0.45, gate_on=0, gate_open=0, dam_build=0) +
    [("caravan.progress", "2", W("s2", 7), "0.45", "0.88", "linear"), ("caravan.progress", W("s2", 7), W("s2", 17), "0.88", "0.94", "linear"),
     ("gate.on", W("s2", 9), W("s2", 12), "0", "1", "inOut"), ("wells.on", W("s2", 13), W("s2", 16), "0", "1", "linear"),
     ("caravan.progress", W("s2", 24), W("s2", 37), "0.94", "0.96", "linear"), ("gate.open", W("s2", 37), W("s2", 40), "0", "1", "inOut"),
     ("caravan.progress", W("s2", 39), "end(1) - 2", "0.94", "1", "linear")],
    # s3 (v4) — a enchente no planalto (W0→W4) e a água descendo até a boca (W7); a represa sobe bloco a bloco SOBRE
    # ANDAIMES (W21→W33), com os operários nas pranchas; o túnel em raio-x e por dentro (W34→W48); canal, tubos e cisternas
    state(city_build=0, theatre_carve=0, street_build=0, ruin_on=0, ruin_street=0, caravan_progress=1, gate_on=1, gate_open=1, wells_on=1, dam_build=0) +
    [("storm.amount", "2", W("s3", 0), "0", "1", "linear"), ("rain.amount", "2", W("s3", 0), "0", "1", "linear"),
     ("water.flood", "2", W("s3", 4), "0", "2.2", "inOut"), ("water.siq", W("s3", 2), W("s3", 5), "0", "1.8", "inOut"),
     ("people.dam", W("s3", 17), W("s3", 21), "0", "1", "linear"),
     ("dam.build", W("s3", 21), W("s3", 33), "0", "1", "linear"), ("water.siq", W("s3", 21), W("s3", 26), "1.8", "0", "inOut"),
     ("water.pond", W("s3", 24), W("s3", 31), "0", "11", "inOut"),
     ("rain.amount", W("s3", 20), W("s3", 24), "1", "0", "linear"), ("storm.amount", W("s3", 21), W("s3", 26), "1", "0", "linear"),
     ("water.tunnel", W("s3", 34), W("s3", 43), "0", "1", "linear"), ("water.pond", W("s3", 38), W("s3", 43), "11", "3", "inOut"),
     ("water.mudhlim", W("s3", 39), W("s3", 43), "0", "3", "inOut"), ("water.flood", W("s3", 38), W("s3", 43), "2.2", "0.6", "inOut"),
     ("water.canal", W("s3", 50), W("s3", 53), "0", "1", "linear"), ("water.pipe", W("s3", 53), W("s3", 56), "0", "1", "linear"),
     ("ground.xray", W("s3", 57), W("s3", 59), "0", "1", "inOut"), ("cistern.fill", W("s3", 57), W("s3", 60), "0", "1", "inOut")],
    # s4 (v4) — a parede inteira; o entalhe de cima para baixo em TRÊS TEMPOS (silhueta W4→W17, molduras W18→W24,
    # detalhes W25→W27) com os entalhadores na banqueta; os carregadores no pátio; em "Três anos" (W41) o contador
    state(cliffs_xray=0, ground_xray=0, water_flood=0, water_siq=0, water_pond=0, water_tunnel=0, water_mudhlim=0, water_canal=0, water_pipe=0, cistern_fill=0, dam_build=1,
          treasury_carve=0, city_build=0, theatre_carve=0, street_build=0, ruin_on=0, ruin_street=0, caravan_progress=1, wells_on=1, gate_on=1, gate_open=1) +
    [("people.ledge", "2", W("s4", 3), "0", "1", "linear"), ("people.ground", W("s4", 4), W("s4", 9), "0", "1", "linear"),
     ("treasury.carve", W("s4", 4), W("s4", 17), "0", "0.55", "inOut"), ("treasury.carve", W("s4", 18), W("s4", 24), "0.55", "0.85", "linear"),
     ("treasury.carve", W("s4", 25), W("s4", 27), "0.85", "1", "inOut"),
     ("counter.years", W("s4", 41), W("s4", 44), "0", "1", "inOut"), ("people.ledgeLeave", W("s4", 41), "end(3) - 2", "0", "1", "linear")],
    # s5 (v4) — o Qasr sobe sobre o pódio (W3→W23) com as vigas em destaque (W6→W14) e o bloco erguido por cordas;
    # a cavea do teatro é cortada de baixo para cima (W24→W37); o frons em alvenaria (W38→W44); a rua (W45→W50)
    state(cliffs_xray=0, ground_xray=0, water_canal=1, water_pipe=1, treasury_carve=1, city_build=0, theatre_carve=0, street_build=0, ruin_on=0, ruin_street=0,
          people_residents=1, people_ledge=0, people_ground=0, counter_years=1, gate_on=1, gate_open=1) +
    [("people.city", W("s5", 2), W("s5", 5), "0", "1", "linear"), ("city.build", W("s5", 3), W("s5", 23), "0", "1", "linear"),
     ("beam.highlight", W("s5", 6), W("s5", 8), "0", "1", "inOut"), ("beam.highlight", W("s5", 12), W("s5", 14), "1", "0", "inOut"),
     ("theatre.carve", W("s5", 24), W("s5", 37), "0", "1", "linear"), ("street.build", W("s5", 45), W("s5", 50), "0", "1", "linear")],
    # s6 — a escala: as fachadas acendem em onda (W4) e apagam depois dos Túmulos (W12); luz dourada baixa no voo ao Mosteiro (W14→W18)
    state(city_build=1, theatre_carve=1, street_build=1, ruin_on=0, ruin_street=0, people_residents=1, people_city=0, water_canal=1, water_pipe=1) +
    [("facades.highlight", W("s6", 4), W("s6", 5), "0", "1", "inOut"), ("facades.highlight", W("s6", 12), W("s6", 14), "1", "0", "inOut"),
     ("sun.low", W("s6", 14), W("s6", 18), "0", "0.7", "inOut")],
    # s7 — 363: a tarde cai (W0→W2); o terremoto (W3→W16 — o tremor acompanha os três closes); o que foi construído cai
    # (W3→W16: o Qasr esmaga no close, as colunas da rua tombam em onda até o fim do close da rua); o canal racha (W8→W12);
    # o paredão intacto sob a lua (W20); a cidade esvazia (W26); a noite passa para a manhã (W28)
    state(sun_low=0, city_build=1, theatre_carve=1, street_build=1, ruin_on=0, ruin_street=0, people_residents=1, people_city=0, facades_highlight=0, water_canal=1, water_pipe=1, water_break=0) +
    [("night.amount", "2", W("s7", 2), "0", "0.5", "inOut"), ("night.amount", W("s7", 20), W("s7", 22), "0.5", "0.75", "inOut"),
     ("quake.on", W("s7", 3), W("s7", 4), "0", "1", "linear"), ("quake.on", W("s7", 14), W("s7", 16), "1", "0", "linear"),
     ("ruin.on", W("s7", 3), W("s7", 16), "0", "1", "linear"),
     # as colunas da rua têm a sua própria trilha (só na cena da rua, f170→268): cada uma tomba num momento aleatório dentro
     # do close — antes a onda de quedas terminava antes de a câmera chegar à rua e o close mostrava só o resultado
     ("ruin.street", "196", "262", "0", "1", "linear"), ("water.break", W("s7", 8), W("s7", 12), "0", "1", "linear"), ("water.canal", W("s7", 9), W("s7", 12), "1", "0", "linear"),
     ("people.leave", W("s7", 10), "end(6) - 2", "0", "0.47", "linear"), ("night.amount", W("s7", 28), "end(6) - 2", "0.75", "0", "inOut")],
    # s8 — hoje: os turistas chegam pelo Siq (W0→W8); a poeira de erosão (W6); a trincheira e os arqueólogos (W19); Wadi Musa no recuo (W24); fade
    # (a caravana do incenso fica fora: no recuo final o portão aparece de cima e ela estaria parada nele)
    state(ruin_on=1, city_build=1, theatre_carve=1, street_build=1, city_houses=0, people_residents=0, people_leave=1, people_city=0, water_canal=0, water_break=1, trench_on=1, counter_years=0, caravan_on=0) +
    [("people.tourists", "2", W("s8", 8), "0", "1", "linear"), ("erosion.on", W("s8", 6), W("s8", 9), "0", "1", "inOut"), ("counter.erosion", W("s8", 6), W("s8", 12), "0", "1", "inOut"),
     ("people.arch", W("s8", 19), W("s8", 21), "0", "1", "linear"), ("counter.visits", W("s8", 19), W("s8", 24), "0", "1", "inOut"),
     ("town.on", W("s8", 24), "end(7) - 30", "0", "1", "inOut"), ("fade", "end(7) - 14", "end(7) - 2", "0", "1", "inOut")],
]

badges = [
    [("TESOURO · 39–40 M", "info", "Al-Khazneh · túmulo real, séc. I d.C.", Wp("s1", 2, 1), E0)],
    [("ROTA DO INCENSO", "warning", "Arábia → Mediterrâneo · o desfiladeiro esconde a cidade", Wp("s2", 3, 1), W("s2", 9)),
     ("PEDÁGIO NABATAEU", "warning", "Torre, barreira e cobrador: a rota era paga", Wp("s2", 11, 1), W("s2", 16)),
     ("POÇOS CONTROLADOS", "info", "Água e passagem: as duas rendas do reino", Wp("s2", 15, 1), W("s2", 20)),
     ("VALE ESCONDIDO", "positive", "Siq: 1,2 km de desfiladeiro · 3 m no mais estreito", Wp("s2", 18, 1), W("s2", 23))],
    [("ENCHENTES RELÂMPAGO", "negative", "Chuva longe, água aqui: o leito seca enche em minutos", Wp("s3", 1, 1), W("s3", 5)),
     ("REPRESA · 13 M", "positive", "Bab as-Siq + túnel de desvio Al-Mudhlim · 88 m", Wp("s3", 22, 1), W("s3", 33)),
     ("ANDAIMES DE MADEIRA", "info", "Pranchas a cada 2,6 m: ninguém escala a parede", Wp("s3", 26, 1), W("s3", 33)),
     ("TÚNEL DE DESVIO", "positive", "Al-Mudhlim · 88 m pela rocha · a enchente contorna a boca", Wp("s3", 34, 1), W("s3", 48)),
     ("CANAL + TUBOS", "positive", "Canal coberto ao sul · tubos de cerâmica ao norte", Wp("s3", 51, 1), W("s3", 56)),
     ("200 CISTERNAS", "positive", "Cidade de 20–30 mil habitantes", Wp("s3", 57, 1), "end(2) - 4")],
    [("DE CIMA PARA BAIXO", "info", "Sem andaime: operários em pé na rocha não cortada", Wp("s4", 4, 1), W("s4", 9)),
     ("SILHUETA → MOLDURA", "info", "O relevo nasce do bruto ao fino, em três passos", Wp("s4", 18, 1), W("s4", 27)),
     ("6 COLUNAS CORÍNTIAS", "info", "Frontão inferior · 2 pavimentos · 39 m × 25 m", Wp("s4", 28, 1), W("s4", 36)),
     ("THOLOS E URNA NO TOPO", "info", "Templo circular entre frontões partidos · urna de arenito maciço", Wp("s4", 31, 1), W("s4", 40)),
     ("3 ANOS DE OBRA", "positive", "Estimativa de Rababeh (2005) e da missão jordana", Wp("s4", 41, 1), "end(3) - 4")],
    [("QASR AL-BINT · 23 M", "info", "Vigas de junípero: rede antisísmica nas paredes", Wp("s5", 3, 1), W("s5", 12)),
     ("PÓDIO E CORDAS", "info", "Degradês de pedra · blocos erguidos com cordas e cunhas", Wp("s5", 12, 1), W("s5", 23)),
     ("TEATRO · 45 FILEIRAS", "info", "Cortado na encosta · atravessa túmulos antigos · 95 m", Wp("s5", 24, 1), W("s5", 37)),
     ("PAREDE DE CENA", "info", "Frons scaenae em alvenaria · colunas e nichos", Wp("s5", 38, 1), W("s5", 44)),
     ("RUA DE COLUNAS", "info", "Eixo da cidade: lojas, Temenos e templos", Wp("s5", 45, 1), "end(4) - 4")],
    [("800 FACHADAS", "info", "Monumentos rupestres catalogados (Rababeh 2005)", Wp("s6", 4, 1), W("s6", 5) + " + 8"),
     ("TÚMULOS REAIS", "info", "Parede leste · Urna · Seda · Coríntio · Palácio", Wp("s6", 7, 1), W("s6", 11)),
     ("MOSTEIRO · 47 M", "info", "Ad-Deir · 48 m de largura · 800 degraus", Wp("s6", 13, 1), "end(5) - 4")],
    [("TERREMOTO · 363", "negative", "19 de maio · Cirilo de Jerusalém: 'quase metade'", Wp("s7", 3, 1), W("s7", 8)),
     ("O QUE FOI CONSTRUÍDO CAI", "negative", "Templo, teatro, rua e o sistema de água", Wp("s7", 12, 1), W("s7", 18)),
     ("ELAS SÃO O PENHASCO", "positive", "Fachada rupestre = face do morro: nada para desabar", Wp("s7", 20, 1), W("s7", 25)),
     ("ABALOS: 419 · 551 · 747", "negative", "A cidade esvazia; beduínos ficam nas cavernas", Wp("s7", 26, 1), "end(6) - 4")],
    [("EROSÃO · 1 CM/MILÊNIO", "info", "Vento e sal · até 40 mm em 50–100 anos pelo tato", Wp("s8", 6, 1), W("s8", 12)),
     ("PATRIMÔNIO · 1985", "positive", "UNESCO · Parque Arqueológico de Petra", Wp("s8", 13, 1), W("s8", 16)),
     ("MARAVILHA MUNDIAL · 2007", "positive", "New7Wonders · voto global", Wp("s8", 16, 1), W("s8", 19)),
     ("582 MIL VISITAS · 2025", "info", "+27% sobre 2024 · só 15% escavado", Wp("s8", 19, 1), W("s8", 24))],
]

highlights = [
    ["PETRA", "JORDÂNIA", "CIDADE", "ENTALHADA", "ROCHA", "QUASE", "QUARENTA", "METROS", "FACHADA", "TESOURO", "TERREMOTOS", "DERRUBARAM", "FACHADAS", "SEGUEM", "PÉ", "DOIS", "MIL", "ANOS", "COMO"],
    ["INCENSO", "ROTA", "NABATEUS", "PEDÁGIO", "POÇOS", "VALE", "ESCONDIDO", "DESFILADEIRO", "PORTÃO", "CARAVANA", "COBRADOR", "CARGA", "PASSAGEM"],
    ["CHUVA", "ENCHENTE", "ÁGUA", "COLINAS", "MINUTOS", "ARRASTA", "LEITO", "REPRESA", "TREZE", "METROS", "ANDAIMES", "MADEIRA", "TÚNEL", "DESVIO", "NOVENTA", "CONTORNAR", "CANAL", "TUBOS", "CERÂMICA", "DUZENTAS", "CISTERNAS"],
    ["TESOURO", "FACHADA", "ENTALHADA", "CIMA", "BAIXO", "ANDAIMES", "ENTALHADORES", "DESCEM", "ROCHA", "SILHUETA", "MOLDURAS", "DETALHES", "SEIS", "COLUNAS", "CORÍNTIAS", "TEMPLO", "CIRCULAR", "SEGUNDO", "ANDAR", "URNA", "TOPO", "TRÊS", "ANOS", "OBRA"],
    ["CIDADE", "CONSTRUÍDA", "QASR", "AL-BINT", "VIGAS", "JUNÍPERO", "ABALOS", "PÓDIO", "DEGRAUS", "CORDAS", "CUNHAS", "BLOCOS", "TEATRO", "QUARENTA", "CINCO", "FILEIRAS", "ENCOSTA", "PAREDE", "CENA", "ALVENARIA", "RUA", "COLUNAS"],
    ["PAREDES", "ARQUITETURA", "OITOCENTAS", "FACHADAS", "TÚMULOS", "REAIS", "PAREDE", "LESTE", "MOSTEIRO", "QUARENTA", "SETE", "METROS", "ALTO", "OITOCENTOS", "DEGRAUS"],
    ["363", "TERREMOTO", "ATINGE", "PETRA", "QUASE", "METADE", "RUI", "TEMPLO", "TEATRO", "RUA", "CONSTRUÍDO", "CHÃO", "FACHADAS", "FICAM", "PENHASCO", "CIDADE", "ESVAZIA"],
    ["HOJE", "VENTO", "SAL", "ROEM", "CENTÍMETRO", "MILÊNIO", "PATRIMÔNIO", "1985", "MARAVILHA", "2007", "QUASE", "SEISCENTAS", "MIL", "VISITAS", "ANO", "AGORA", "SABE"],
]

audio = [
    [narr("s1"), sfx("whoosh", 0, 0.3), sfx("wind", W("s1", 0), 0.2), sfx("badge", Wp("s1", 2, 1), 0.28), sfx("ruler-rise", W("s1", 7), 0.26), sfx("shimmer", W("s1", 12), 0.2), sfx("question", W("s1", 27), 0.3)],
    [narr("s2"), sfx("whoosh-soft", 0, 0.25), sfx("camel-steps", W("s2", 4), 0.3), sfx("badge", Wp("s2", 3, 1), 0.28), sfx("caravan-bell", W("s2", 7), 0.26),
     sfx("coins", W("s2", 11), 0.3), sfx("badge", Wp("s2", 11, 1), 0.28), sfx("tick", W("s2", 15), 0.2), sfx("tick", W("s2", 16), 0.2), sfx("badge", Wp("s2", 15, 1), 0.28),
     sfx("badge", Wp("s2", 18, 1), 0.28), sfx("rope-creak", W("s2", 37), 0.28), sfx("winch", W("s2", 38), 0.3), sfx("camel-steps", W("s2", 39), 0.22)],
    [narr("s3"), sfx("rain", 0, 0.32), sfx("thunder-far", W("s3", 2), 0.3), sfx("flood-rush", W("s3", 1), 0.3), sfx("badge", Wp("s3", 1, 1), 0.28),
     sfx("whoosh-soft", W("s3", 7), 0.22), sfx("badge", Wp("s3", 22, 1), 0.28), sfx("hammer", W("s3", 23), 0.24), sfx("hammer", W("s3", 25), 0.24), sfx("hammer", W("s3", 27), 0.24),
     sfx("wood-beam", W("s3", 26), 0.3), sfx("badge", Wp("s3", 26, 1), 0.28), sfx("stone-drop", W("s3", 29), 0.3), sfx("stone-drop", W("s3", 31), 0.3),
     sfx("whoosh-soft", W("s3", 33), 0.22), sfx("badge", Wp("s3", 34, 1), 0.28), sfx("water-flow", W("s3", 34), 0.3), sfx("water-flow", W("s3", 43), 0.3),
     sfx("echo-drip", W("s3", 50), 0.26), sfx("badge", Wp("s3", 51, 1), 0.28), sfx("water-flow", W("s3", 53), 0.22), sfx("fill", W("s3", 57), 0.28), sfx("badge", Wp("s3", 57, 1), 0.28)],
    [narr("s4"), sfx("whoosh-soft", 0, 0.25), sfx("chisel", W("s4", 2), 0.24), sfx("rock-slide", W("s4", 5), 0.3), sfx("chisel", W("s4", 7), 0.24), sfx("badge", Wp("s4", 4, 1), 0.28),
     sfx("chisel", W("s4", 12), 0.24), sfx("chisel", W("s4", 14), 0.24), sfx("badge", Wp("s4", 18, 1), 0.28), sfx("tick", W("s4", 19), 0.22), sfx("tick", W("s4", 22), 0.22),
     sfx("tick", W("s4", 25), 0.22), sfx("badge", Wp("s4", 28, 1), 0.28), sfx("tick", W("s4", 30), 0.22), sfx("badge", Wp("s4", 31, 1), 0.28),
     sfx("tick", W("s4", 38), 0.22), sfx("shimmer", W("s4", 41), 0.24), sfx("badge", Wp("s4", 41, 1), 0.28)],
    [narr("s5"), sfx("whoosh-soft", 0, 0.25), sfx("rope-creak", W("s5", 3), 0.24), sfx("winch", W("s5", 5), 0.28), sfx("badge", Wp("s5", 3, 1), 0.28),
     sfx("wood-beam", W("s5", 6), 0.3), sfx("stone-drop", W("s5", 8), 0.3), sfx("badge", Wp("s5", 12, 1), 0.28), sfx("rope-creak", W("s5", 18), 0.24),
     sfx("stone-drop", W("s5", 21), 0.3), sfx("badge", Wp("s5", 24, 1), 0.28), sfx("chisel", W("s5", 25), 0.22), sfx("chisel", W("s5", 29), 0.22),
     sfx("chisel", W("s5", 33), 0.22), sfx("badge", Wp("s5", 38, 1), 0.28), sfx("clank", W("s5", 40), 0.24), sfx("badge", Wp("s5", 45, 1), 0.28),
     sfx("clank", W("s5", 46), 0.24), sfx("stone-drop", W("s5", 48), 0.26)],
    [narr("s6"), sfx("whoosh-soft", 0, 0.25), sfx("shimmer", W("s6", 4), 0.24), sfx("tick", W("s6", 4), 0.16), sfx("tick", W("s6", 5), 0.16), sfx("tick", W("s6", 6), 0.16), sfx("tick", W("s6", 7), 0.16), sfx("badge", Wp("s6", 4, 1), 0.28),
     sfx("badge", Wp("s6", 7, 1), 0.28), sfx("wind-high", W("s6", 12), 0.22), sfx("badge", Wp("s6", 13, 1), 0.28), sfx("shimmer", W("s6", 14), 0.26), sfx("sun-shimmer", W("s6", 18), 0.2)],
    [narr("s7"), sfx("wind", 0, 0.2), sfx("quake", W("s7", 3), 0.36), sfx("badge", Wp("s7", 3, 1), 0.28), sfx("stone-crash", W("s7", 7), 0.34), sfx("crumble", W("s7", 9), 0.3),
     sfx("stone-crash", W("s7", 10) + " + 1", 0.3), sfx("stone-crash", W("s7", 11) + " + 1", 0.32), sfx("badge", Wp("s7", 12, 1), 0.28), sfx("crumble", W("s7", 14), 0.26), sfx("rumble-soft", W("s7", 16), 0.24),
     sfx("deep-rumble", W("s7", 21), 0.22), sfx("badge", Wp("s7", 20, 1), 0.28), sfx("badge", Wp("s7", 26, 1), 0.28), sfx("camel-steps", W("s7", 27), 0.18)],
    [narr("s8"), sfx("whoosh-soft", 0, 0.25), sfx("crowd-today", W("s8", 0), 0.18), sfx("wind", W("s8", 2), 0.16), sfx("badge", Wp("s8", 6, 1), 0.28), sfx("badge", Wp("s8", 13, 1), 0.28),
     sfx("camera-click", W("s8", 14), 0.26), sfx("badge", Wp("s8", 16, 1), 0.28), sfx("badge", Wp("s8", 19, 1), 0.28), sfx("camera-click", W("s8", 22), 0.22), sfx("shimmer", W("s8", 25), 0.22), sfx("final", W("s8", 26), 0.32)],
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
