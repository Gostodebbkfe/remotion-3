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
_CUTS = [0, 365, 696, 1066, 1414, 1746, 2072, 2398, 2700]
PLANNED = [(_CUTS[i + 1] - _CUTS[i]) / 30 for i in range(8)]
NARR = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))

TITLE = "STORYBOARD - \"Taj Mahal: como foi construído — e por que ainda está de pé\" - Vídeo 8"
SUB = ("Short 90 s · 1080x1920 · 30 fps · pt-BR · narração: {words} palavras · quadros do diorama 3D gerado por código "
       "(prévia em 540x960, sem narração; não é o render final)")
SUB2 = [
    "Mundo único 3D (x leste · z sul · 1 u = 1 m): o rio Yamuna ao norte, o terraço de arenito (300 × 450 m) sobre os poços de fundação, o pedestal e o túmulo (domo 73 m, 4 minaretes de 40 m),",
    "o charbagh com o espelho d'água, o portão, a mesquita e o jawab, a pedreira de Makrana a oeste. Espinha: gancho (1) → por que ali (2) → como (3–6) → por que está de pé (7) → hoje (8).",
]
SUB3 = [
    "ameaça = vermelho (X) · solução = verde (OK) · fato = azul (i). Cada cena responde à pergunta do gancho; curiosidades soltas ficam de fora (o mito do túmulo preto, o espelho de ouro).",
    "Cortes reais com a narração voice-04 (0 · 365 · 696 · 1066 · 1414 · 1746 · 2024 · 2350 · 2700 quadros, /30).",
]

SCENES = [
    ("73 m de mármore no Yamuna",
     "Gancho: Agra, Índia: um túmulo de mármore de setenta e três metros na margem de um rio. Quatro séculos de enchentes, terremotos e poluição — e ele continua de pé. Como?",
     "Do rio Yamuna, baixo: o Taj completo (domo 73 m, quatro minaretes) sobe com a régua de altura; a enchente sobe no rio, a câmera treme no terremoto, a fumaça amarela suja o mármore; 'COMO?' encerra."),
    ("1631: Mumtaz Mahal morre",
     "Por quê: em 1631, Mumtaz Mahal morre ao dar à luz do décimo quarto filho. Shah Jahan manda erguer o túmulo mais caro do império na margem do Yamuna.",
     "Visto de alto (Agra Fort a leste, rio ao norte): selo '1631 · Mumtaz Mahal morre'; a luz bate no local da obra na margem do Yamuna; pin 'O TÚMULO FICA AQUI'."),
    ("Poços até a camada firme",
     "Como (1): o solo da margem é macio. Os engenheiros cavam poços até a camada firme, enchem-nos de pedra e cal e erguem uma plataforma de arenito vermelho; sobre ela, o pedestal de mármore.",
     "Corte do solo: a camada firme, os poços de alvenaria (7 × 5) enchem-se de pedra e cal com os trabalhadores no corte; a plataforma de arenito vermelho (300 m) sobe e, sobre ela, o pedestal de mármore."),
    ("Makrana: 400 km de mármore",
     "Como (2): o mármore vem de Makrana, a quatrocentos quilômetros: mil elefantes e uma rampa de terra de dezesseis quilômetros. O corpo do edifício é de tijolo; o mármore é só o revestimento.",
     "Mapa a oeste: rota Makrana → Agra com elefantes; a rampa de terra sobe até o pedestal; o núcleo de tijolo cresce e o revestimento de mármore o fecha bloco a bloco."),
    ("Pietra dura e minaretes",
     "Como (3): nesse mármore, quarenta e três pedras diferentes viram flores. Versos do Alcorão em caligrafia contornam os portais. E quatro minaretes emolduram o domo.",
     "Close do portal: as gemas em flor (pietra dura), a caligrafia emoldurando o arco; recuo para os quatro minaretes de 40 m emoldurando o domo."),
    ("O charbagh e a simetria",
     "Como (4): o jardim é um charbagh: quatro quadrantes cortados por um espelho d'água. A mesquita de um lado, o jawab do outro — a simetria vale mais que a função.",
     "Visto do portão ao sul, alto: os quadrantes do charbagh, o espelho d'água refletindo o Taj; pins 'MESQUITA' e 'JAWAB' acendem em espelho; a linha de simetria."),
    ("Duas cascas, minaretes para fora",
     "Por que ainda está de pé: o domo é duplo: duas cascas, uma dentro da outra. Os minaretes foram erguidos com uma leve inclinação para fora: se um terremoto os derrubar, caem longe do túmulo.",
     "Raio-x do domo (corte: casca externa e casca interna); os minaretes se inclinam para fora; no terremoto a câmera treme e eles caem para longe do túmulo."),
    ("Hoje: 7 milhões de visitas",
     "Por que ainda está de pé (2): hoje, a poluição amarela o mármore e uma lama de argila o limpa. Patrimônio da humanidade em 1983, sete milhões de visitas por ano. Agora você sabe.",
     "Dia claro: o Taj com turistas; o mármore amarela e a lama de argila o limpa; selo '1983 · Patrimônio da Humanidade' e o contador de visitas; recuo final com 'AGORA VOCÊ SABE'."),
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
