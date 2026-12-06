"""Folha do storyboard (Fase 1): 8 imagens-conceito + legendas, a partir de storyboard/s1..s8.png.

As imagens são quadros do diorama 3D (prévias em 540x960, sem narração), NÃO frames do vídeo final. Os tempos vêm
de scripts/narration.json (contagem de palavras) e dos cortes reais da narração (0 · 364 · 662 · 1024 · 1355 · 1642 ·
1963 · 2377 · 2700 quadros).
Uso: HOME=/home/user python3 scripts/storyboard-sheet.py
"""
from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
# cortes REAIS com a narração (voice-02): 0 · 364 · 662 · 1024 · 1355 · 1642 · 1963 · 2377 · 2700 quadros (/30)
_CUTS = [0, 364, 662, 1024, 1355, 1642, 1963, 2377, 2700]
PLANNED = [(_CUTS[i + 1] - _CUTS[i]) / 30 for i in range(8)]
NARR = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))

TITLE = "STORYBOARD - \"Coliseu de Roma: como foi construído — e por que ainda está lá\" - Vídeo 6"
SUB = ("Short 90 s · 1080x1920 · 30 fps · pt-BR · narração: {words} palavras · quadros do diorama 3D gerado por código "
       "(prévia em 540x960, sem narração; não é o render final)")
SUB2 = [
    "Mundo único 3D de dia (vale entre as colinas de Roma, lago da Domus Aurea drenado, anel de concreto, o Coliseu que se constrói; "
    "pedreira de Tívoli a nordeste, palácios de Roma a sudeste):",
    "o anel sul desaba em 1349 e o norte aguenta até hoje · ameaça = vermelho (X) · pergunta = amarelo (?) · solução = verde (OK) · fato = azul (i)",
]
SUB3 = ["Espinha única: por que ali (cena 2: o lago de Nero) → como foi construído (3–6: pedra → arcos → velário → hipogeu) → por que ainda está lá (7–8: terremoto de 1349, saque, contrafortes, hoje).",
        "Cada cena responde à pergunta do gancho; nada de curiosidades soltas (gladiadores, Nero e a lenda dos mártires ficam de fora, declarados no roteiro)."]

SCENES = [
    ("48 metros e cinquenta mil lugares", "Gancho: Roma, ano 80. O maior anfiteatro do mundo: cinquenta mil lugares, quarenta e oito metros. O anel sul desabou; o resto aguenta há quase dois mil anos. Como?",
     "O Coliseu completo visto do sudeste; dolly-in; régua 48 m (muro externo) e 34 m (ático); selo 'COLOSEU · 48 M'; título COMO? na pergunta final."),
    ("Um lago no meio de Roma", "Por quê: tudo começa no lago do palácio de Nero. Vespasiano manda drenar e despeja um anel de concreto de doze metros. A base de tudo.",
     "O lago com a Domus Aurea na margem; a água baixa; o raio-x corta o quadrante sudeste e mostra a vala de 31 m e o anel de concreto de 12 m; fichas 'UM LAGO NO MEIO DE ROMA' e 'ANEL DE CONCRETO · 12 M'."),
    ("Dez anos de obra", "Como (1): dez anos de obra: cem mil metros cúbicos de travertino de Tívoli. Tufo por dentro, concreto nas abóbadas e trezentas toneladas de ferro prendendo pedra em pedra.",
     "O anel de arcos sobe em timelapse com carroças e operários; a pedreira a nordeste entrega blocos; ficha 'MATERIAIS' (travertino 100 mil m³ · tufo · concreto · ferro 300 t); selo 'TRAVERTINO DE TÍVOLI'."),
    ("Oitenta arcos por andar", "Como (2): o segredo está no vazio: oitenta arcos por andar; o peso desce pelos pilares e o prédio não racha. Abóbadas de concreto com cinza vulcânica: só endurece.",
     "Frontal da arcada externa com cota 189 m e selo '80 ARCOS POR ANDAR' (3 arcadas + ático, 76 entradas); de perto, as abóbadas de concreto; selo 'PESO NOS PILARES'."),
    ("O velário de mil marinheiros", "Como (3): lá em cima, duzentos e quarenta mastros erguem o velário: lona armada por mil marinheiros. Sombra para cinquenta mil, sem colunas no meio.",
     "Vista alta do anel com a lona abrindo em setores e a multidão nas arquibancadas; selos 'VELÁRIO · 240 MASTROS' e '1 000 MARINHEIROS'; marinheiros puxando as cordas junto à fachada."),
    ("A arena é um palco", "Como (4): embaixo da arena, outro mundo: dois andares de túneis e jaulas. Guinchos fazem subir leões e cenário por alçapões. A arena é um palco com armadilha.",
     "O piso da arena some no raio-x e o hipogeu aparece: túneis, jaulas, cabrestantes; ficha 'HIPOGEU' (2 andares · ~60 guinchos · ~60 alçapões); o elevador sobe com a jaula do leão pelo alçapão."),
    ("Pedreira e terremoto", "Por que ainda está lá (1): os jogos acabam; o prédio vira pedreira: arrancam o ferro. Em 1349, um terremoto derruba o anel sul, em terreno mais mole. A pedra vai para os palácios de Roma. O norte aguenta.",
     "Séculos em timelapse: a multidão sai, as grapas são arrancadas; noite do terremoto de 1349 com o anel sul caindo; os palácios de Roma crescem com a pedra; de dia, o contraforte de Stern (1820) no anel norte."),
    ("Hoje: ninguém mais luta aqui", "Por que ainda está lá (2): patrimônio da humanidade em 1980, maravilha do mundo em 2007, quinze milhões de visitas por ano. Ninguém mais luta aqui. Agora você sabe.",
     "O Coliseu de hoje (anel norte de pé, piso moderno, turistas) visto de oeste; selos 'PATRIMÔNIO · 1980', 'MARAVILHA MUNDIAL · 2007', '14,7 MILHÕES DE VISITAS' e 'NINGUÉM MAIS LUTA AQUI'; brilho dourado em 'Agora você sabe'; fade."),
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

    d.text((gap, H - 30), "Folha regenerada na Fase 2 com os cortes reais da narração (voice-02). Arquivos: roteiro.md · scene-plan.ts · scripts/narration.json · storyboard/s1..s8.png (quadros do diorama, frames 352 · 439 · 762 · 1115 · 1470 · 1870 · 2170 · 2600)",
           font=F(12), fill=(150, 160, 175))
    out = ROOT / "storyboard" / "storyboard-sheet.png"
    sheet.save(out)
    print(out, sheet.size)


if __name__ == "__main__":
    main()
