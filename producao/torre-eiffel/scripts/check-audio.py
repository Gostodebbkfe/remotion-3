"""Confere que todo arquivo de áudio citado em src/data/scenes.ts com status "ready" existe em public/.

O Soundtrack só toca cues "ready"; o render falha se um cue apontar para um WAV inexistente. Como o sync-plan.py
marca narração e efeitos como "ready", rode isto antes de qualquer render/still:
    python3 scripts/check-audio.py
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ts = (ROOT / "src" / "data" / "scenes.ts").read_text(encoding="utf-8")
# scenes.ts monta os cues com os helpers narration(k, status) e sfx(name, at, volume) (src em template literal),
# então lemos as chamadas: sfx("nome", ...) -> public/audio/sfx/nome.wav · narration("sN", "ready") -> public/audio/vo/sN.wav
ready = sorted(set(f"audio/sfx/{m}.wav" for m in re.findall(r'sfx\(\s*"([a-z0-9-]+)"\s*,', ts)))
ready += sorted(set(f"audio/vo/{m}.wav" for m in re.findall(r'narration\(\s*"(s\d+)"\s*,\s*"ready"', ts)))
soundtrack = (ROOT / "src" / "audio" / "Soundtrack.tsx").read_text(encoding="utf-8")
if re.search(r"HAS_MUSIC\s*=\s*true", soundtrack):
    ready.append("audio/music.wav")
if not ready:
    print("nenhum cue 'ready' encontrado em scenes.ts")
    sys.exit(1)
missing = [s for s in ready if not (ROOT / "public" / s).exists()]
print(f"{len(ready)} arquivos de áudio citados como ready; {len(missing)} faltando")
for m in missing:
    print("  FALTA:", m)
sys.exit(1 if missing else 0)
