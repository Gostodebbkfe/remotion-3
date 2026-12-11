"""Timeline compartilhada (espelho do src/data/timeline.ts) para os scripts de áudio.

Fonte única de verdade: src/data/quiz.json.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
QUIZ = json.loads((ROOT / "src" / "data" / "quiz.json").read_text())

FPS = QUIZ["fps"]
INTRO_FRAMES = QUIZ["intro"]["frames"]
FINALE_FRAMES = QUIZ["finale"]["frames"]
LEVELS = QUIZ["levels"]


def schedule() -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    cursor = INTRO_FRAMES
    index = 0
    for level in LEVELS:
        for q in level["questions"]:
            index += 1
            out.append(
                {
                    "index": index,
                    "level": level["id"],
                    "category": q["category"],
                    "text": q["text"],
                    "answer": q["answer"],
                    "vo": q["vo"],
                    "start": cursor,
                    "frames": level["questionFrames"],
                    "cardIn": level["cardIn"],
                    "timerFrames": level["timerFrames"],
                    "timerSeconds": level["timerSeconds"],
                    "tickEvery": level["tickEvery"],
                    "timerStart": cursor + level["cardIn"],
                    "timerEnd": cursor + level["cardIn"] + level["timerFrames"],
                    "revealStart": cursor + level["cardIn"] + level["timerFrames"],
                    "end": cursor + level["questionFrames"],
                    "levelStart": None,  # preenchido abaixo
                }
            )
            cursor += level["questionFrames"]

    # início de cada nível
    for level in LEVELS:
        rows = [r for r in out if r["level"] == level["id"]]
        for r in rows:
            r["levelStart"] = rows[0]["start"]

    return out


QUESTIONS = schedule()
QUIZ_END = QUESTIONS[-1]["end"] if QUESTIONS else INTRO_FRAMES
FINALE_START = QUIZ_END
TOTAL_FRAMES = QUIZ_END + FINALE_FRAMES
DURATION = TOTAL_FRAMES / FPS


def sec(frame: float) -> float:
    return frame / FPS


def level_start(level_id: int) -> int:
    rows = [r for r in QUESTIONS if r["level"] == level_id]
    return rows[0]["start"]


if __name__ == "__main__":
    print(f"total {TOTAL_FRAMES}f = {DURATION:.3f}s @ {FPS}fps")
    print(f"intro 0..{INTRO_FRAMES}, finale {FINALE_START}..{TOTAL_FRAMES}")
    for r in QUESTIONS:
        print(
            f"  #{r['index']:02d} L{r['level']} start {r['start']:4d} timer {r['timerStart']:4d}"
            f" reveal {r['revealStart']:4d} end {r['end']:4d} | {r['text']}"
        )
