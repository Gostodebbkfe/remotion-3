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
PLANNED = [10, 9, 10, 12.5, 10.5, 13, 12, 13]
NARR = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))

TITLE = "STORYBOARD - \"A Muralha da China: como e por que foi construída\" - Vídeo 3 v2"
SUB = ("Short 90 s · 1080x1920 · 30 fps · pt-BR · narração: {words} palavras · imagens-conceito no estilo low-poly do diorama "
       "(não são frames do vídeo final)")
SUB2 = ("Mundo único 3D de dia (cordilheira com a muralha na crista, torres, portão a leste, mar, capital ao sul, estepe ao norte) · "
        "ameaça = vermelho (X) · pergunta = amarelo (?) · solução = verde (OK) · fato = azul (i)")
SUB3 = "Espinha única: por quê (cenas 2–3) → quem/quando (4) → como (5–7) → quanto / para quê (8). Cada cena responde à pergunta do gancho; nada de curiosidades soltas."

SCENES = [
    ("Por quê? E como?", "Gancho: durante dois mil anos a China construiu a mesma parede — vinte e um mil quilômetros de muralha. Por quê? E como?",
     "Plano geral da cordilheira de dia; dolly-in pela crista; régua 2D 21.196 km; a imagem para nas duas perguntas."),
    ("A estepe ao norte", "Por quê (1): cavaleiros nômades, como os mongóis. Atacavam, saqueavam e sumiam. A muralha nasceu para parar esses cavaleiros.",
     "A câmera atravessa a muralha para o lado norte; a horda avança em 'Atacavam'; close entre os cavaleiros, a muralha ao fundo."),
    ("Mais que defesa", "Por quê (2): os portões controlavam o comércio da Rota da Seda, cobravam impostos e decidiam quem entrava e quem saía.",
     "Portão-fortaleza de dia, portas abrem; caravana esquemática; painel 2D 'fronteira viva' em 3 linhas; setas entram/saem."),
    ("Qin Shi Huang, 221 a.C.", "Quem: unificou a China e mandou ligar os muros antigos do norte. Quem fez foram 300 mil homens: soldados, camponeses e condenados.",
     "Ficha 221 a.C.; sob ela o tijolo vira terra socada (ameias somem, torres de terra); centenas de trabalhadores surgem na crista."),
    ("Terra socada (hangtu)", "Como (1): terra e brita prensadas com pilões, camada por camada, dentro de formas de madeira. Ficava dura como pedra.",
     "Close do topo do muro: formas de madeira, pilões sobem e descem, camadas de hangtu na face; painel 2D em 3 passos."),
    ("Pedra e tijolo (Ming)", "Como (2): base de pedra, miolo de terra e pedra, tijolo cozido por fora, unidos por argamassa de cal com sopa de arroz glutinoso.",
     "O muro volta ao tijolo em 'Ming'; corte transversal com 3 cotas (pedra · miolo · tijolo); lupa 2D da argamassa; cristais encolhem."),
    ("Tudo nas cristas", "Como (3): tijolo, pedra e cal subiam nas costas e em cestas, de mão em mão; burros ajudavam. Torres de vigia e fogueiras avisavam.",
     "Encosta sul vista de baixo: trilha, carregadores com cestas e 3 burros (peças novas) sobem; a fogueira acende na torre no alto."),
    ("Defender e controlar", "Resultado: 8.850 km só no Ming, 21 mil somando todas as dinastias — para defender a China e controlar a fronteira. Agora você sabe.",
     "Plano geral com névoa leve; régua 2D (Ming + total); brilho dourado suave no fecho; fade para preto."),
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

    d.text((gap, H - 30), "Fase 1 (v2) — roteiro em verificação; nenhum código final, áudio ou render produzido. Arquivos: roteiro.md · scene-plan.ts · scripts/narration.json · storyboard/s1..s8.png",
           font=F(12), fill=(150, 160, 175))
    out = ROOT / "storyboard" / "storyboard-sheet.png"
    sheet.save(out)
    print(out, sheet.size)


if __name__ == "__main__":
    main()
