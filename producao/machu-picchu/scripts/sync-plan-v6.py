"""Gera src/data/scenesV6.ts a partir de scene-plan-v6.ts (o contrato da Fase 1 v6).
Mesma relação do sync-plan.py: o plano fica na raiz e é lido por validate_plan.py (regex);
scenesV6.ts é o arquivo que o Remotion importa. Diferenças aplicadas aqui: caminhos de import
("./src/x" -> "../x"), status das falas/sfx "planned" -> "ready" (os WAVs existem em public/audio/).
Uso: python3 scripts/sync-plan-v6.py
"""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / "scene-plan-v6.ts").read_text(encoding="utf-8")

out = src.replace('// scene-plan-v6.ts — vídeo 9 v6 (Machu Picchu, sets fechados por cena). Gere com scripts/gen-plan-v6.py.',
                  '// scenesV6.ts — GERADO a partir de scene-plan-v6.ts (gere com `python3 scripts/sync-plan-v6.py`);\n// não editar na mão. Vídeo 9 v6: oito sets fechados (um mini-mundo por cena) + crossfades.')
out = out.replace('from "./src/', 'from "../')

n = out.count('narration("s')
assert n == 8, n
out, k1 = re.subn(r'narration\("(s\d)", "planned"\)', r'narration("\1", "ready")', out)
assert k1 == 8, k1
out, k2 = re.subn(r'(const sfx = \([^\n]*?status: )"planned"', r'\1"ready"', out)
assert k2 == 1, k2
out, k3 = re.subn(r"\nconst scenes: ScenePlan\[\] = \[", "\nexport const scenes6: ScenePlan[] = [", out)
assert k3 == 1, k3
out = out.replace("export const SCENES = scenes;\nexport default SCENES;\n", "export const SCENES6 = scenes6;\n")
out = out.replace("evaluateTrack(scenes,", "evaluateTrack(scenes6,")
out = out.replace("scenes.flatMap(", "scenes6.flatMap(")
out = out.replace("for (let i = scenes.length - 1;", "for (let i = scenes6.length - 1;")
out = out.replace("if (frame >= scenes[i].startFrame) return scenes[i];", "if (frame >= scenes6[i].startFrame) return scenes6[i];")
out = out.replace("return scenes[0];", "return scenes6[0];")
assert "track6" not in out
out = out.replace("export const track =", "export const track6 =")
assert "export const track6 =" in out

(ROOT / "src" / "data" / "scenesV6.ts").write_text(out, encoding="utf-8")
print("src/data/scenesV6.ts gerado a partir de scene-plan-v6.ts")
