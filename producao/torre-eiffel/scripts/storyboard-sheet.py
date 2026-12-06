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
PLANNED = [10, 10.5, 11, 11.5, 10.5, 13, 11.5, 12]
NARR = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))

TITLE = "STORYBOARD - \"A Torre Eiffel: como foi construída — e por que ainda está lá\" - Vídeo 4"
SUB = ("Short 90 s · 1080x1920 · 30 fps · pt-BR · narração: {words} palavras · imagens-conceito no estilo low-poly do diorama "
       "(não são frames do vídeo final)")
SUB2 = ("Mundo único 3D de dia (Champ de Mars, Sena e Trocadéro ao norte, Paris de telhados de zinco, torre de ferro marrom como herói; "
       "pavilhões da Exposição de 1889 vêm e vão) · ameaça = vermelho (X) · pergunta = amarelo (?) · solução = verde (OK) · fato = azul (i)")
SUB3 = "Espinha única: por que existiu (cenas 2–3) → como foi construída (4–7) → por que ainda está lá (8). Cada cena responde à pergunta do gancho; nada de curiosidades soltas."

SCENES = [
    ("300 metros com prazo", "Gancho: em 1889 Paris ergueu uma torre de 300 metros. Tinha 20 anos para ser desmontada. Como foi construída? E por que ainda está lá?",
     "Do Trocadéro, a torre completa em 1889; dolly-in e o olhar sobe; régua 2D 300 m; a imagem para nas duas perguntas."),
    ("A Exposição Universal", "Por quê (1): a Exposição Universal de 1889, cem anos da Revolução Francesa. O concurso escolheu a entrada: um arco de ferro de 300 metros, de Gustave Eiffel.",
     "Do Champ de Mars, a torre como arco de entrada entre os pavilhões e a multidão; ficha 1889; painel do concurso (107 projetos); a câmera passa por baixo do arco."),
    ("Inútil e monstruosa", "Por quê (2): artistas de Paris protestaram. Eiffel respondeu: a torre terá sua própria beleza. E o contrato dizia: vinte anos. Depois, seria desmontada.",
     "Sob o painel-jornal (Le Temps, 1887) a torre volta a ser só as 4 bases e os pavilhões somem; resposta de Eiffel; ficha vermelha '20 anos de prazo'."),
    ("Cápsulas de ar comprimido", "Como (1): quatro pilares de pedra. Os dois perto do Sena desceram abaixo do rio, em cápsulas de ar comprimido. Tudo no mesmo nível.",
     "Lado do Sena: as 4 bases de alvenaria; a câmera desce ao corte do solo — cápsula estanque com trabalhadores, mangueira de ar, argila firme; cotas 2D."),
    ("Tudo pré-fabricado", "Como (2): o ferro veio pronto da fábrica: dezoito mil peças, dois milhões e meio de rebites. Cada furo já vinha perfurado, com precisão de décimos de milímetro.",
     "Pátio a sul da torre: pilhas de peças, carroças, desenhos; planta 2D com os furos (0,1 mm); fábrica de Levallois ao fundo."),
    ("Dois anos, dois meses e cinco dias", "Como (3): a montagem levou dois anos, dois meses e cinco dias, com 300 operários. Guindastes subiam junto com a torre. Cada rebite pedia quatro homens: um aquecia, um segurava, dois martelavam.",
     "Timelapse: a torre sobe (pernas → 1º → 2º → topo) com guindastes trepadores e andaimes; linha do tempo 2D; close da turma de rebites na fornalha."),
    ("As curvas são cálculo", "Como (4): em março de 1889, o topo: 300 metros, a estrutura mais alta do mundo. E o vento? As curvas das pernas são cálculo: o topo balança poucos centímetros.",
     "Topo com a bandeira subindo; cota 300 m; a câmera recua, linhas de vento na torre inteira; chamada '6–9 cm de balanço' (movimento exagerado, declarado)."),
    ("Salva pelo telégrafo", "Por que ainda está lá: em 1909 o prazo venceu. Só não foi desmontada porque virou antena para o telégrafo sem fio. Hoje, seis milhões de visitas por ano. Agora você sabe.",
     "Os pavilhões somem, a antena cresce no topo, ondas de rádio 2D; Paris de hoje; brilho dourado suave no fecho; fade para preto."),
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
    H = 134 + 2 * (cell_h + gap) + 40
    sheet = Image.new("RGB", (W, H), (16, 20, 28))
    d = ImageDraw.Draw(sheet)
    words = sum(len(v.split()) for v in NARR.values())
    d.text((gap, 10), TITLE, font=B(22), fill=(255, 255, 255))
    d.text((gap, 40), SUB.format(words=words), font=F(14), fill=(200, 210, 225))
    d.text((gap, 60), SUB2, font=F(13), fill=(170, 185, 205))
    d.text((gap, 80), SUB3, font=F(13), fill=(170, 185, 205))

    t0 = 0.0
    for i, (title, desc, note) in enumerate(SCENES):
        x = gap + (i % cols) * (cw + gap)
        y = 104 + (i // cols) * (cell_h + gap)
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

    d.text((gap, H - 30), "Fase 1 (vídeo 4) — roteiro em verificação; nenhum código final, áudio ou render produzido. Arquivos: roteiro.md · scene-plan.ts · scripts/narration.json · storyboard/s1..s8.png",
           font=F(12), fill=(150, 160, 175))
    out = ROOT / "storyboard" / "storyboard-sheet.png"
    sheet.save(out)
    print(out, sheet.size)


if __name__ == "__main__":
    main()
