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


def _build() -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    questions: list[dict[str, Any]] = []
    transitions: list[dict[str, Any]] = []
    cursor = INTRO_FRAMES
    index = 0

    for level in LEVELS:
        tr = level.get("transition")
        if tr:
            transitions.append(
                {
                    "levelId": level["id"],
                    "levelLabel": level["label"],
                    "subtitle": level["subtitle"],
                    "title": tr["title"],
                    "button": tr["button"],
                    "vo": tr["vo"],
                    "start": cursor,
                    "frames": tr["frames"],
                    "end": cursor + tr["frames"],
                }
            )
            cursor += tr["frames"]

        level_start = cursor
        for q in level["questions"]:
            index += 1
            questions.append(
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
                    "levelStart": level_start,
                }
            )
            cursor += level["questionFrames"]

    return questions, transitions


QUESTIONS, TRANSITIONS = _build()
QUIZ_END = QUESTIONS[-1]["end"] if QUESTIONS else INTRO_FRAMES
FINALE_START = QUIZ_END
TOTAL_FRAMES = QUIZ_END + FINALE_FRAMES
DURATION = TOTAL_FRAMES / FPS


def sec(frame: float) -> float:
    return frame / FPS


def level_start(level_id: int) -> int:
    rows = [q for q in QUESTIONS if q["level"] == level_id]
    return rows[0]["start"]


if __name__ == "__main__":
    print(f"total {TOTAL_FRAMES}f = {DURATION:.3f}s @ {FPS}fps")
    print(f"intro 0..{INTRO_FRAMES}, finale {FINALE_START}..{TOTAL_FRAMES}")
    for t in TRANSITIONS:
        print(f"  >> chamada {t['levelLabel']}: {t['start']}..{t['end']}  \"{t['title']}\"")
    for q in QUESTIONS:
        print(
            f"  #{q['index']:02d} L{q['level']} start {q['start']:4d} timer {q['timerStart']:4d}"
            f" reveal {q['revealStart']:4d} end {q['end']:4d} | {q['text']}"
        )
