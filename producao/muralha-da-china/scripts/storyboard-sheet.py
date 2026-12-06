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
PLANNED = [11, 10.5, 8.5, 13, 11, 11, 11.5, 13.5]
NARR = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))

TITLE = "STORYBOARD - \"A Muralha da China à noite\" - Vídeo 3 · tema Muralha da China"
SUB = ("Short 90 s · 1080x1920 · 30 fps · pt-BR · narração: {words} palavras · imagens-conceito no estilo low-poly do diorama "
       "(não são frames do vídeo final)")
SUB2 = ("Mundo único 3D (cordilheira com a muralha na crista, torres com braseiros, mar a leste, capital ao sul) · problema = amarelo (?) · "
        "solução = verde (OK) · mito/queda = vermelho (X) · termo = azul (i)")

SCENES = [
    ("Como avisar a capital?", "Problema: você é um sentinela à noite; dez mil cavaleiros no horizonte; a capital fica a centenas de km e não há telefone.",
     "Gancho em 2ª pessoa; a torre da sentinela é o objeto em destaque."),
    ("O código de fogo", "Solução: fogo. De dia fumaça, de noite chama. Regra Ming (1466): 1 fogueira + 1 tiro = 100 inimigos; 5 fogueiras = 10.000.",
     "Close do braseiro e do canhão; tabela 2D do código vai preenchendo com a narração."),
    ("De torre em torre", "O aviso corre pelas montanhas mais rápido que qualquer mensageiro: centenas de quilômetros em poucas horas.",
     "As torres acendem em cadeia; linha pontilhada do aviso; a capital acorda."),
    ("Não é uma muralha só", "São várias, de dois mil anos. Em 221 a.C. Qin Shi Huang ligou os muros do norte com 300 mil homens, em terra socada.",
     "Lista de dinastias (2D); ficha 221 a.C.; de dia, o muro vira terra socada com camadas."),
    ("Pedra e tijolo (Ming)", "A dinastia Ming a refez em pedra e tijolo ao longo de quase 300 anos: 8.850 km, de Hushan a Jiayuguan.",
     "O muro se reconstrói em tijolo com ameias; faixa 1368→1644; régua Hushan→Jiayuguan (esquemática)."),
    ("A argamassa de arroz", "Segredo Ming: cal + sopa de arroz glutinoso → cristais menores de carbonato de cálcio; resiste à água e quase não racha.",
     "Corte transversal com cotas (7,5 m · 6,5 m · 5,8 m) + lupa 2D da argamassa; chuva sobre o corte."),
    ("Dá para ver do espaço?", "Não. Em 2003 Yang Liwei voltou e disse: \"não vi a Muralha\". Poucos metros de largura somem de lá (só com teleobjetiva).",
     "A câmera sobe até a \"órbita\"; névoa; o diorama vira um fio. Mito derrubado com a fonte primária."),
    ("Nunca caiu: foi aberta", "Em 1644 Wu Sangui abriu os portões de Shanhaiguan aos manchus. Hoje Badaling recebe 9,9 milhões de visitantes por ano (2018).",
     "Portão aberto à noite, cavaleiros passando; flash para o dia de hoje com turistas; fecho \"Agora você sabe\"."),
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
    H = 130 + 2 * (cell_h + gap) + 40
    sheet = Image.new("RGB", (W, H), (16, 20, 28))
    d = ImageDraw.Draw(sheet)
    words = sum(len(v.split()) for v in NARR.values())
    d.text((gap, 10), TITLE, font=B(22), fill=(255, 255, 255))
    d.text((gap, 40), SUB.format(words=words), font=F(14), fill=(200, 210, 225))
    d.text((gap, 60), SUB2, font=F(13), fill=(170, 185, 205))

    t0 = 0.0
    for i, (title, desc, note) in enumerate(SCENES):
        x = gap + (i % cols) * (cw + gap)
        y = 100 + (i // cols) * (cell_h + gap)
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

    d.text((gap, H - 30), "Fase 1 — roteiro em verificação; nenhum código final, áudio ou render produzido. Arquivos: roteiro.md · scene-plan.ts · scripts/narration.json",
           font=F(12), fill=(150, 160, 175))
    out = ROOT / "storyboard" / "storyboard-sheet.png"
    sheet.save(out)
    print(out, sheet.size)


if __name__ == "__main__":
    main()
