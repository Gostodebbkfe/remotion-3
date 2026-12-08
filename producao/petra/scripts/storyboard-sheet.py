"""Folha do storyboard (Fase 1): 8 imagens-conceito + legendas, a partir de storyboard/s1..s8.png.

As imagens são quadros do diorama 3D (prévias em 540x960, sem narração), NÃO frames do vídeo final. Os tempos vêm
de scripts/narration.json (contagem de palavras) e dos cortes reais da narração v4 (0 · 390 · 828 · 1522 · 2084 · 2629 ·
2951 · 3350 · 3720 quadros).
Uso: HOME=/home/user python3 scripts/storyboard-sheet.py
"""
from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
# cortes REAIS com a narração v4 (voice-04): 0 · 390 · 828 · 1522 · 2084 · 2629 · 2951 · 3350 · 3720 quadros (/30)
_CUTS = [0, 390, 828, 1522, 2084, 2629, 2951, 3350, 3720]
PLANNED = [(_CUTS[i + 1] - _CUTS[i]) / 30 for i in range(8)]
NARR = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))

TITLE = "STORYBOARD - \"Petra: como foi construída — e por que ainda está de pé\" - Vídeo 7"
SUB = ("Short 124 s · 1080x1920 · 30 fps · pt-BR · narração: {words} palavras · quadros do diorama 3D gerado por código "
       "(prévia em 540x960, sem narração; não é o render final)")
SUB2 = [
    "Mundo único 3D (x leste · z sul · 1 u = 1 m): a rota do incenso no platô leste, a boca do Siq com a represa e o túnel, o desfiladeiro de paredes de 80 m,",
    "o Tesouro na praça, o vale da cidade (Qasr al-Bint, teatro, rua de colunas), os Túmulos Reais na parede leste, o Mosteiro no alto e Wadi Musa hoje.",
]
SUB3 = [
    "ameaça = vermelho (X) · solução = verde (OK) · fato = azul (i). Espinha: por que ali (2) → como (3–6: água → entalhe → cidade → escala) → por que está de pé (7–8: terremoto de 363, erosão, hoje).",
    "Cada cena responde à pergunta do gancho; nada de curiosidades soltas (reis, Arco de 1896, Indiana Jones e a câmara de 2024 ficam de fora, declarados no roteiro).",
]

SCENES = [
    ("Quase 40 m de fachada na rocha", "Gancho: Petra, Jordânia: uma cidade entalhada na rocha, quase quarenta metros de fachada no Tesouro. Terremotos derrubaram a cidade; as fachadas seguem de pé há dois mil anos. Como?",
     "Câmera dentro do Siq, baixa, avançando entre paredes de 80 m; o Tesouro surge na saída (39 m × 25 m); régua 39 m; selo 'TESOURO · SÉC. I'; título COMO? na pergunta final."),
    ("A rota do incenso", "Por quê: tudo começa com incenso: a rota passa por aqui. Os nabateus cobram pedágio e controlam os poços, num vale escondido atrás de um desfiladeiro.",
     "Visto de alto do platô leste: a caravana de camelos desce a rota até o portão do pedágio na boca do Siq (represa e túnel ao lado); selos 'ROTA DO INCENSO' e 'VALE ESCONDIDO'; Wadi Musa ao longe."),
    ("Domar a enchente: represa e túnel", "Como (1): chuva no deserto é enchente. Na entrada do desfiladeiro, represa de treze metros e um túnel de desvio de quase noventa. Lá dentro, canal e tubos de cerâmica; na cidade, duzentas cisternas.",
     "Temporal na boca do Siq e a enxurrada no leito; a represa de 13 m e o túnel de 88 m aparecem; dentro do Siq, o canal coberto e os tubos de cerâmica; na cidade, as cisternas rebocadas com água (raio-x); selos 'ENCHENTES RELÂMPAGO', 'REPRESA · 13 M', 'TÚNEL · 88 M', 'CANAL + TUBOS', '200 CISTERNAS'."),
    ("O Tesouro: de cima para baixo", "Como (2): o Tesouro: fachada entalhada de cima para baixo, sem andaimes. Seis colunas coríntias, um templo circular no segundo andar, uma urna no topo. Três anos de obra.",
     "A parede do Tesouro ainda lisa, com a plataforma de trabalho no topo; a fachada (6 colunas coríntias, entablamento, frontões partidos, tholos, urna) surge de cima para baixo em timelapse, de frente para a praça; pins numerados; selos 'DE CIMA PARA BAIXO', '6 COLUNAS CORÍNTIAS', '3 ANOS'; o carregamento da rocha (corte 'FACHADA = ROCHA')."),
    ("A cidade construída", "Como (3): a cidade construída: Qasr al-Bint, com vigas de junípero contra os abalos. Um teatro de quarenta e cinco fileiras na rocha. E uma longa rua de colunas.",
     "Centro do vale: o Qasr al-Bint (23 m) sobe bloco a bloco com as vigas de madeira nas paredes; o teatro de 45 fileiras é entalhado na rocha; a rua de colunas (82 colunas, 46 lojas) com moradores; selos 'QASR AL-BINT · 23 M', 'TEATRO · 45 FILEIRAS', 'RUA DE COLUNAS'."),
    ("800 fachadas e o Mosteiro", "Como (4): e paredes viram arquitetura: oitocentas fachadas. Os Túmulos Reais, na parede leste. O Mosteiro, quarenta e sete metros, no alto de oitocentos degraus.",
     "A câmera sobe e orbita para a parede leste: pins acendem nas centenas de fachadas dos paredões; os Túmulos Reais (Urna, Seda, Coríntio, Palácio); voo até o Mosteiro (47 × 48 m) no alto, com a escadaria; selos '800 FACHADAS', 'TÚMULOS REAIS', 'MOSTEIRO · 47 M'."),
    ("363: a cidade cai, o penhasco fica", "Por que ainda está de pé (1): em 363, um terremoto atinge Petra: quase metade rui. Templo, teatro, rua: o que foi construído vai ao chão. As fachadas ficam: elas são o penhasco. A cidade esvazia.",
     "O centro do vale ao entardecer; em 'terremoto' a terra treme, o Qasr al-Bint, o teatro e as colunas da rua ruem em etapas (ruin), o canal transborda; corte para os Túmulos Reais intactos ('INTACTAS HÁ 2 MIL ANOS') e ao painel de corte FACHADA = ROCHA; os moradores saem pelo Siq ('A CIDADE ESVAZIA.'; 419 · 551 · 747); selos 'TERREMOTO · 363' e 'O QUE FOI CONSTRUÍDO VAI AO CHÃO'."),
    ("Hoje: 1 cm por milênio", "Por que ainda está de pé (2): hoje, o vento e o sal roem cerca de um centímetro por milênio. Patrimônio em 1985, maravilha em 2007, quase seiscentas mil visitas por ano. Agora você sabe.",
     "Dia claro: o Tesouro de frente com turistas na praça; a trincheira arqueológica e a erosão na base; recuo para Wadi Musa no platô leste; contador '582 MIL VISITAS · 2025'; selos 'EROSÃO · 1 CM/MILÊNIO', 'PATRIMÔNIO · 1985', 'MARAVILHA MUNDIAL · 2007'; fecho 'AGORA VOCÊ SABE'; fade."),
]


def fmt(sec: float) -> str:
    m, s = int(sec // 60), sec - 60 * int(sec // 60)
    return f"{m:02d}:{s:04.1f}"


def main() -> None:
    try:
        font_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
        bold_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
        F = lambda size: ImageFont.truetype(font_path, size)  # noqa: E731
        B = lambda size: ImageFont.truetype(bold_path, size)  # noqa: E731
    except OSError:
        F = B = lambda size: ImageFont.load_default()  # noqa: E731

    cols, cw, gap = 4, 310, 14
    img_h = int(cw * 1376 / 768)
    cell_h = img_h + 166
    W = gap + cols * (cw + gap)
    H = 156 + 2 * (cell_h + gap) + 40
    sheet = Image.new("RGB", (W, H), (16, 20, 28))
    d = ImageDraw.Draw(sheet)
    words = sum(len(v.split()) for v in NARR.values())
    d.text((gap, 10), TITLE, font=B(22), fill=(255, 255, 255))
    d.text((gap, 40), SUB.format(words=words), font=F(14), fill=(200, 210, 225))
    d.text((gap, 60), SUB2[0], font=F(13), fill=(170, 185, 205))
    d.text((gap, 78), SUB2[1], font=F(13), fill=(170, 185, 205))
    d.text((gap, 96), SUB3[0], font=F(13), fill=(170, 185, 205))
    d.text((gap, 114), SUB3[1], font=F(13), fill=(170, 185, 205))

    t0 = 0.0
    for i, (title, desc, note) in enumerate(SCENES):
        x = gap + (i % cols) * (cw + gap)
        y = 134 + (i // cols) * (cell_h + gap)
        try:
            im = Image.open(ROOT / "storyboard" / f"s{i + 1}.png").convert("RGB").resize((cw, img_h), Image.LANCZOS)
            sheet.paste(im, (x, y))
        except FileNotFoundError:
            d.rectangle([x, y, x + cw, y + img_h], fill=(40, 46, 58))
        t1 = t0 + PLANNED[i]
        d.rectangle([x, y + img_h, x + cw, y + img_h + 26], fill=(10, 20, 36))
        d.text((x + 6, y + img_h + 5), f"CENA {i + 1} · {fmt(t0)}–{fmt(t1)}", font=B(15), fill=(83, 214, 255))
        d.text((x + 4, y + img_h + 32), title, font=B(15), fill=(255, 255, 255))
        # descrição em linhas de ~40 caracteres
        words_d = desc.split()
        lines, cur = [], ""
        for w in words_d:
            if len(cur) + len(w) + 1 > 40:
                lines.append(cur)
                cur = w
            else:
                cur = (cur + " " + w).strip()
        lines.append(cur)
        for k, line in enumerate(lines[:7]):
            d.text((x + 4, y + img_h + 54 + k * 16), line, font=F(11), fill=(205, 212, 222))
        t0 = t1

    d.text((gap, H - 30), "Folha da Fase 2 com os cortes reais da narração (voice-04). Arquivos: roteiro.md · scene-plan.ts · scripts/narration.json · storyboard/s1..s8.png (quadros do diorama em prévia).",
           font=F(12), fill=(150, 160, 175))
    out = ROOT / "storyboard" / "storyboard-sheet.png"
    sheet.save(out)
    print(out, sheet.size)


if __name__ == "__main__":
    main()
