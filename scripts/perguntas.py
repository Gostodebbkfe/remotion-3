#!/usr/bin/env python3
"""Registro e verificação das perguntas já usadas na série.

Regra da série: **nenhuma pergunta se repete entre vídeos**. Cada pergunta usada
fica registrada aqui com o vídeo onde apareceu; antes de produzir um vídeo novo
rode este script para conferir se alguma pergunta planejada já foi usada.

Uso:
    python3 scripts/perguntas.py registro      # grava/atualiza o registro a partir dos quiz.json
    python3 scripts/perguntas.py checar "Quanto é 7 x 8?" "Qual é o maior órgão?"
    python3 scripts/perguntas.py listar

A comparação normaliza o texto: maiúsculas, acentos, pontuação e espaços não
contam. Então "Qual é o maior órgão do corpo?" e "QUAL E O MAIOR ORGAO DO
CORPO" são a mesma pergunta.
"""
from __future__ import annotations

import argparse
import difflib
import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REGISTRO = ROOT / "perguntas-usadas.json"

# Perguntas do primeiro vídeo de "Quiz Curiosidade" (v1). Elas não estão mais no
# quiz.json do projeto — o arquivo foi reescrito na v3 — mas foram publicadas,
# então continuam valendo contra repetição.
CURIOSIDADE_V1 = [
    "QUAL É O MAIOR OCEANO DO PLANETA?",
    "QUAL É O ANIMAL TERRESTRE MAIS RÁPIDO?",
    "QUANTAS PATAS TEM UMA ARANHA?",
    "QUAL É O MAIOR ANIMAL DO PLANETA?",
    "QUAL PLANETA É O MAIS QUENTE?",
    "O QUE A PLANTA ABSORVE NA FOTOSSÍNTESE?",
    "QUAL É O MAIOR ÓRGÃO DO CORPO?",
    "QUAL GÁS É O MAIS ABUNDANTE NO AR?",
    "QUANTOS OSSOS TEM UM ADULTO?",
    "QUANTO A LUZ DO SOL LEVA ATÉ A TERRA?",
    "QUAL METAL É LÍQUIDO À TEMPERATURA AMBIENTE?",
    "QUAL É O MAIOR DESERTO QUENTE DO MUNDO?",
]

# projeto -> nome do vídeo
PROJETOS = {
    "quiz-do-senku": "Quiz do Senku · Desafio Científico",
    "quiz-do-senku-2": "Quiz do Senku · Desafio Geral",
    "quiz-curiosidade": [("v1", "Quiz Curiosidade · Por Natureza"),
                         ("v3", "Quiz Curiosidade · Temas Variados")],
    "quiz-curiosidade-animais": "Quiz Curiosidade · Mundo Animal",
    "quiz-curiosidade-espaco": "Quiz Curiosidade · Espaço",
    "quiz-curiosidade-matematica": "Quiz Curiosidade · Matemática",
    "quiz-curiosidade-corpo": "Quiz Curiosidade · Corpo Humano",
}


def normalizar(texto: str) -> str:
    t = unicodedata.normalize("NFKD", texto)
    t = "".join(c for c in t if not unicodedata.combining(c))
    t = t.lower()
    t = re.sub(r"[^a-z0-9 ]", " ", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def ler_quiz(projeto: str) -> list[dict]:
    caminho = ROOT / projeto / "src" / "data" / "quiz.json"
    if not caminho.exists():
        return []
    d = json.loads(caminho.read_text())
    itens = []
    for nivel in d.get("levels", []):
        for q in nivel.get("questions", []):
            itens.append({
                "pergunta": q["text"],
                "chave": normalizar(q["text"]),
                "categoria": q.get("category", ""),
                "nivel": nivel.get("id"),
            })
    return itens


def carregar() -> dict:
    if REGISTRO.exists():
        return json.loads(REGISTRO.read_text())
    return {"regra": "Nenhuma pergunta se repete entre vídeos da série.", "videos": {}, "perguntas": []}


def cmd_registro(_: argparse.Namespace) -> int:
    """Reconstrói o registro a partir dos quiz.json + as perguntas do v1."""
    dados = {"regra": "Nenhuma pergunta se repete entre vídeos da série.", "videos": {}, "perguntas": []}
    conhecidas: dict[str, dict] = {}

    def adicionar(pergunta: str, projeto: str) -> None:
        chave = normalizar(pergunta)
        atual = conhecidas.get(chave)
        if atual:
            if projeto not in atual["videos"]:
                atual["videos"].append(projeto)
                print(f"  REPETIDA em {projeto}: {pergunta}  (já usada em {', '.join(atual['videos'][:-1])})")
            return
        item = {"pergunta": pergunta, "chave": chave, "videos": [projeto]}
        dados["perguntas"].append(item)
        conhecidas[chave] = item

    for pergunta in CURIOSIDADE_V1:
        adicionar(pergunta, "quiz-curiosidade-v1")

    for projeto, video in PROJETOS.items():
        itens = ler_quiz(projeto)
        if not itens:
            print(f"  (sem quiz.json em {projeto})")
            continue
        dados["videos"][projeto] = video if isinstance(video, str) else " / ".join(v for _, v in video)
        for it in itens:
            adicionar(it["pergunta"], projeto)

    dados["videos"]["quiz-curiosidade-v1"] = "Quiz Curiosidade · Por Natureza (v1)"
    dados["perguntas"].sort(key=lambda p: p["chave"])
    REGISTRO.write_text(json.dumps(dados, indent=2, ensure_ascii=False) + "\n")
    print(f"registro reconstruído com {len(dados['perguntas'])} perguntas")
    return 0


def mais_parecida(chave: str, usadas: list[dict]) -> tuple[dict | None, float]:
    melhor, nota = None, 0.0
    for item in usadas:
        r = difflib.SequenceMatcher(None, chave, item["chave"]).ratio()
        if r > nota:
            melhor, nota = item, r
    return melhor, nota


def cmd_checar(args: argparse.Namespace) -> int:
    dados = carregar()
    usadas = dados["perguntas"]
    por_chave = {p["chave"]: p for p in usadas}
    repetidas = 0
    parecidas = 0
    for texto in args.perguntas:
        chave = normalizar(texto)
        if chave in por_chave:
            repetidas += 1
            print(f"REPETIDA: \"{texto}\"  (já usada em {', '.join(por_chave[chave]['videos'])})")
            continue
        match, nota = mais_parecida(chave, usadas)
        if match and nota >= 0.72:
            parecidas += 1
            print(f"PARECIDA: \"{texto}\"  ~ \"{match['pergunta']}\" ({nota:.0%}) em {', '.join(match['videos'])}")
        else:
            print(f"livre:    \"{texto}\"")
    print()
    if repetidas:
        print("BLOQUEADO — troque as perguntas repetidas.")
    elif parecidas:
        print("ATENÇÃO — nada repetido, mas confira as parecidas (mesma pergunta com outra roupa conta como repetida).")
    else:
        print("pode gravar: nenhuma pergunta repetida.")
    return 1 if repetidas else 0


def cmd_listar(_: argparse.Namespace) -> int:
    dados = carregar()
    for p in dados["perguntas"]:
        print(f"{p['pergunta']:60s} {', '.join(p['videos'])}")
    print(f"\n{len(dados['perguntas'])} perguntas no registro")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("registro").set_defaults(func=cmd_registro)
    c = sub.add_parser("checar")
    c.add_argument("perguntas", nargs="+")
    c.set_defaults(func=cmd_checar)
    sub.add_parser("listar").set_defaults(func=cmd_listar)
    args = ap.parse_args()
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())
