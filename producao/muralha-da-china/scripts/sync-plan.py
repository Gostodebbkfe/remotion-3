"""Gera src/data/scenes.ts a partir de scene-plan.ts (o contrato da Fase 1), mantendo os dois em sincronia.

scene-plan.ts fica na raiz do projeto e é lido por validate_plan.py (regex); scenes.ts é o arquivo que o
Remotion importa. A única diferença entre eles: os caminhos de import e o status das falas
(ambos "planned" no plano; "ready" em runtime — o Soundtrack só toca cues "ready").
Uso: python3 scripts/sync-plan.py
"""
from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / "scene-plan.ts").read_text(encoding="utf-8")

header_old = src.split("export type VideoConfig")[0]
header_new = """// scenes.ts — dados do vídeo 3 (roteiro v1, Fase 1 2026-12-04). Origem: scene-plan.ts da raiz (gere com
// `python3 scripts/sync-plan.py`). Vídeo 3 ("A Muralha da China à noite"). Frames de animações/badges/câmera/
// áudio são LOCAIS à cena; startFrame é global.
import { evaluateTrack, orbit, type EaseName, type TrackAnimation, type Vec3 } from "../utils/animation";
import { FPS, HEIGHT, WIDTH, s, SCENE_FRAMES, voLocal, wordLocal, type VoKey } from "../utils/timing";
import { CUT_TARGET, FIRE_TARGET, GATE_TARGET, SENTRY_TARGET, TODAY_TARGET } from "../components/wallConstants";

"""
out = header_new + src[len(header_old):]
out = out.replace('narration(k, status: AudioCue["status"])', 'narration(k, status: AudioCue["status"])')
n = out.count('narration("s', 0)  # só para conferir que há 8 falas
assert n == 8, n
# em runtime as falas existem (public/audio/vo/*.wav) e os sfx também (public/audio/sfx/*.wav, scripts/sfx.py):
# o Soundtrack só toca cues "ready". No vídeo 2 os sfx ficaram "planned" e não entraram na mixagem —
# aqui os dois viram "ready"; `python3 scripts/check-audio.py` confirma que todo WAV citado existe.
import re

out, k1 = re.subn(r'narration\("(s\d)", "planned"\)', r'narration("\1", "ready")', out)
assert k1 == 8, k1
out, k2 = re.subn(r'(const sfx = \([^\n]*?status: )"planned"', r'\1"ready"', out)
assert k2 == 1, k2
# em runtime o array precisa ser exportado (MainSequence, Soundtrack, utils/camera e AnimatedCaptions importam `scenes`)
out, k3 = re.subn(r"\nconst scenes: ScenePlan\[\] = \[", "\nexport const scenes: ScenePlan[] = [", out)
assert k3 == 1, k3
(ROOT / "src" / "data" / "scenes.ts").write_text(out, encoding="utf-8")
print("src/data/scenes.ts gerado a partir de scene-plan.ts")
