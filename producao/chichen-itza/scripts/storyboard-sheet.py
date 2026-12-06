"""Folha do storyboard (Fase 1): 8 imagens-conceito + legendas, a partir de storyboard/s1..s8.png.

As imagens são conceitos no estilo do diorama (geradas por IA), NÃO frames do vídeo final. Os tempos vêm
de scripts/narration.json (contagem de palavras) e dos PLANNED_SECONDS aprovados no roteiro.
Uso: HOME=/home/user python3 scripts/storyboard-sheet.py
"""
from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PLANNED = [10.5, 11, 12, 12, 9, 11, 12, 12.5]
NARR = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))

TITLE = "STORYBOARD - \"Chichén Itzá: como foi construída — e por que ainda está lá\" - Vídeo 5"
SUB = ("Short 90 s · 1080x1920 · 30 fps · pt-BR · narração: {words} palavras · imagens-conceito no estilo low-poly do diorama "
       "(não são frames do vídeo final)")
SUB2 = [
    "Mundo único 3D de dia (planície de calcário do Yucatán, praça de saibro branco, El Castillo no centro, cenote sagrado ao norte, mata ao redor):",
    "a pirâmide se constrói, ganha cal branca, é coberta pela selva e volta a ficar limpa hoje · ameaça = vermelho (X) · pergunta = amarelo (?) · solução = verde (OK) · fato = azul (i)",
]
SUB3 = ["Espinha única: por que ali (cena 2) → como foi construída (3–6: pedra → calendário → equinócio → pirâmides encaixadas) → por que ainda está lá (7–8).",
        "Cada cena responde à pergunta do gancho; nada de curiosidades soltas (jogo de bola, Caracol e sacrifícios ficam de fora, declarados no roteiro)."]

SCENES = [
    ("30 metros sem metal nem roda", "Gancho: há mil anos, os maias ergueram no Yucatán uma pirâmide de 30 metros. Sem metal, sem roda, sem rio. Como? E por que ainda está lá?",
     "A pirâmide completa (como hoje) da praça norte; dolly-in; régua 2D 30 m; selo 'El Castillo · 30 m'; título COMO? / POR QUÊ nas duas perguntas."),
    ("A água dos cenotes", "Por quê: sem rios, a água vinha dos cenotes, buracos naturais no calcário. Chichén Itzá: na boca do poço dos Itzá. Ao redor do poço sagrado, a cidade nasceu.",
     "Do lado do cenote, o corte 2D/3D abre o poço (paredes verticais, água a −20 m); ficha com o nome traduzido; a cidade de palha cresce ao redor; oferendas caem na água."),
    ("Pedra contra pedra", "Como (1): tudo é calcário local, cortado com pedra mais dura. Sem roda, sem animais: rampas, cordas e gente. Por dentro, entulho; por fora, blocos; por cima, cal branca.",
     "Pedreira a leste com blocos cortados e forno de cal; timelapse: a pirâmide sobe pela rampa com operários; a cal branca varre os terraços na face norte."),
    ("Um calendário de pedra", "Como (2): El Castillo é um calendário: nove terraços, quatro escadas de 91 degraus. Com a plataforma do topo, 365: os dias do ano. Dezoito seções, cinquenta e dois painéis.",
     "Frontal da face norte com cotas 2D (9 terraços · 91 degraus · 18 seções · 52 painéis) acendendo com a voz; depois 3/4 para ler o conjunto."),
    ("A serpente de luz", "Como (3): no equinócio, o sol da tarde desenha na escada norte uma serpente de luz, que desce até as cabeças de pedra de Kukulcán.",
     "O sol baixa a oeste; sete triângulos de sombra aparecem um a um na alfarda norte; close das cabeças de serpente brilhando; fichas 20 MAR / 22 SET."),
    ("Pirâmide dentro de pirâmide", "Como (4): ela esconde outra pirâmide: cada geração ergueu um templo maior por cima do anterior. Lá dentro, um trono de jaguar vermelho. Embaixo, um cenote.",
     "A pirâmide externa vira fantasma translúcido e a interior aparece; brilho no trono vermelho; o corte do solo revela o cenote embaixo (2015)."),
    ("A selva cobriu, a selva não derrubou", "Por que ainda está lá (1): por volta de 1200, a cidade foi abandonada. A selva cobriu tudo; o morro maciço aguentou. Em 1843, desenhos a mostraram ao mundo; nos anos 1920, começou a restauração.",
     "A cidade esvazia, a mata cresce sobre os terraços; lito-gravura 2D de 1843; andaimes e arqueólogos nos anos 1920, a pirâmide volta a ficar limpa."),
    ("Hoje: ninguém mais sobe", "Por que ainda está lá (2): hoje é Patrimônio da Humanidade e Maravilha do Mundo: 2 milhões de visitas por ano. E ninguém mais sobe, desde 2006. Ela aguentou mil anos. Agora você sabe.",
     "Praça de hoje: turistas atrás do cordão, caminhos; selos 1988 · 2007 · 2 mi/ano · 'ninguém mais sobe'; brilho dourado em 'Agora você sabe'; fade."),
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
    cell_h = img_h + 150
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
            if len(cur) + len(w) + 1 > 44:
                lines.append(cur)
                cur = w
            else:
                cur = (cur + " " + w).strip()
        lines.append(cur)
        for k, line in enumerate(lines[:6]):
            d.text((x + 4, y + img_h + 54 + k * 16), line, font=F(11), fill=(205, 212, 222))
        t0 = t1

    d.text((gap, H - 30), "Fase 1 (vídeo 5) — roteiro em verificação; nenhum áudio ou render final produzido. Arquivos: roteiro.md · scene-plan.ts · scripts/narration.json · storyboard/s1..s8.png",
           font=F(12), fill=(150, 160, 175))
    out = ROOT / "storyboard" / "storyboard-sheet.png"
    sheet.save(out)
    print(out, sheet.size)


if __name__ == "__main__":
    main()
