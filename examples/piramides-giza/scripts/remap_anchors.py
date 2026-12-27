"""Remapeia as âncoras de palavra do código quando o texto da narração muda.

O código referencia palavras por índice (`W("s6", 13)`, `wordLocal("s8", 5)`), o que
quebra quando uma fala é reescrita. Este script traduz cada índice antigo para o
índice da **mesma palavra** no texto novo:

1. pega a palavra antiga em `voice/vo-old.json`;
2. procura a mesma palavra (sem acento/pontuação) no texto novo (`voice/lines.json`),
   preferindo a ocorrência mais próxima da posição proporcional;
3. se a palavra desapareceu do roteiro, cai para a posição proporcional.

Uso:
    python scripts/remap_anchors.py --dry-run   # mostra a tabela
    python scripts/remap_anchors.py             # reescreve src/
"""

import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OLD = json.loads((ROOT / "voice" / "vo-old.json").read_text(encoding="utf-8"))
NEW = json.loads((ROOT / "voice" / "lines.json").read_text(encoding="utf-8"))
SRC = ROOT / "src"

PATTERN = re.compile(r'(?P<fn>\bW|\bwordLocal)\("(?P<key>s\d+)",\s*(?P<idx>\d+)\)')


def norm(word: str) -> str:
    w = unicodedata.normalize("NFD", word.lower())
    w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", w)


def tokens(text: str) -> list[str]:
    return [t for t in re.split(r"\s+", text.strip()) if t]


def build_map() -> dict[tuple[str, int], tuple[int, str, str]]:
    table = {}
    for key, old_line in OLD.items():
        old_words = [w["text"] for w in old_line["words"]]
        new_words = tokens(NEW[key])
        for i, word in enumerate(old_words):
            target = norm(word)
            candidates = [j for j, w in enumerate(new_words) if norm(w) == target]
            if not candidates and len(target) >= 4:
                stem = target[:4]
                candidates = [j for j, w in enumerate(new_words) if norm(w).startswith(stem)]
            ideal = i * (len(new_words) - 1) / max(len(old_words) - 1, 1)
            fallback = min(round(ideal), len(new_words) - 1)
            if candidates:
                j = min(candidates, key=lambda c: abs(c - ideal))
                # palavra mudou muito de lugar (frase reescrita): o tempo importa mais
                if abs(j - ideal) > 3:
                    table[(key, i)] = (fallback, word, new_words[fallback] + " (tempo)")
                else:
                    table[(key, i)] = (j, word, new_words[j])
            else:
                table[(key, i)] = (fallback, word, new_words[fallback] + " (tempo)")
    return table


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    dry = "--dry-run" in sys.argv
    table = build_map()

    missing = set()
    changed = 0
    for path in sorted(SRC.rglob("*.ts")) + sorted(SRC.rglob("*.tsx")):
        text = path.read_text(encoding="utf-8")
        original = text

        def repl(m: re.Match) -> str:
            nonlocal changed
            key, idx = m.group("key"), int(m.group("idx"))
            if (key, idx) not in table:
                missing.add((key, idx))
                return m.group(0)
            new_idx, old_word, new_word = table[(key, idx)]
            if new_idx != idx:
                changed += 1
            return f'{m.group("fn")}("{key}", {new_idx})'

        text = PATTERN.sub(repl, text)
        if text != original:
            print(f"{path.relative_to(ROOT)}: âncoras atualizadas")
            if not dry:
                path.write_text(text, encoding="utf-8")

    seen = {}
    for m in PATTERN.finditer("\n".join(p.read_text(encoding="utf-8") for p in SRC.rglob("*.ts*"))):
        pass
    print(f"\nâncoras reescritas: {changed}{' (dry-run)' if dry else ''}")
    if missing:
        print("sem correspondência no texto antigo:", sorted(missing))
    print("\nmapa usado (palavra antiga -> palavra nova):")
    for (key, idx), (new_idx, old_word, new_word) in sorted(table.items()):
        if new_idx != idx:
            print(f"  {key}[{idx:2}] {old_word!r} -> [{new_idx:2}] {new_word!r}")


main()
