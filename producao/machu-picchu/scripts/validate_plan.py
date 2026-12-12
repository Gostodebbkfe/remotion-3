"""Valida o scene-plan.ts da Fase 1 contra scripts/narration.json e as regras do contrato.

Checa: índices de palavra usados em W("sX", n); largura de badges (<= 24) e legendas (<= 17); destaques
presentes na narração; frames das trilhas (início < fim, dentro da cena, ordenados por alvo); chaves de
câmera em ordem crescente; continuidade da última pose de uma cena com a primeira da seguinte; soma dos
PLANNED_SECONDS. Antes do TTS, W() é estimado como em utils/timing.ts (~155 palavras/min, LEAD 0,25 s).
Uso: python3 scripts/validate_plan.py
"""
from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLAN = next((a for a in sys.argv[1:] if a.endswith(".ts")), "scene-plan.ts")
TS = (ROOT / PLAN).read_text(encoding="utf-8")
NARRATION = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))

FPS = 30
LEAD = 0.25
_args = [a for a in sys.argv[1:] if not a.endswith(".ts")]
WPM = float(_args[0]) if _args else 155.0  # só usado antes do TTS (sem vo.json)
planned = [11.5, 10, 13, 11.5, 11, 10, 12, 11]
assert abs(sum(planned) - 90) < 1e-9, sum(planned)
keys = list(NARRATION.keys())
words = {k: v.split() for k, v in NARRATION.items()}

# Com a narração medida (src/data/vo.json), os cortes e os quadros das palavras são os REAIS (mesma conta de utils/timing.ts):
# cada fala começa em FIRST_VO + durações + GAPS acumulados; o corte da cena i é VO_START − LEAD; a última cena termina em 2700.
VO_JSON = ROOT / "src" / "data" / "vo.json"
FIRST_VO, GAPS, SECONDS = 0.45, 0.45, 90
if VO_JSON.exists():
    VO = json.loads(VO_JSON.read_text(encoding="utf-8"))
    assert all(k in VO for k in keys), "vo.json incompleto"
    starts: dict[str, float] = {}
    t_acc = FIRST_VO
    for k in keys:
        starts[k] = t_acc
        t_acc += VO[k]["seconds"] + GAPS
    cuts = [0] + [round(starts[k] * FPS - LEAD * FPS) for k in keys[1:]] + [SECONDS * FPS]
    frames = [cuts[i + 1] - cuts[i] for i in range(len(keys))]
    cum = cuts[:-1]

    def f(sec: float) -> int:
        return round(sec * FPS)

    def w_idx(key: str, idx: int) -> int:
        i = keys.index(key)
        assert idx < len(words[key]), f"W({key},{idx}) fora da fala ({len(words[key])} palavras)"
        return round(starts[key] * FPS + VO[key]["words"][idx]["start"] * FPS) - cuts[i]

else:
    frames = [round(x * FPS) for x in planned]
    cum = [sum(planned[:i]) for i in range(len(planned))]

    def f(sec: float) -> int:
        return round(sec * FPS)

    def w_idx(key: str, idx: int) -> int:
        i = keys.index(key)
        assert idx < len(words[key]), f"W({key},{idx}) fora da fala ({len(words[key])} palavras)"
        return f(cum[i] + LEAD + idx * (60 / WPM)) - f(cum[i])


def eval_expr(expr: str, scene_i: int) -> float:
    e = expr.strip()
    e = re.sub(r'W\("(s\d+)",\s*(\d+)\)', lambda m: str(w_idx(m.group(1), int(m.group(2)))), e)
    e = re.sub(r"s\(([\d.]+)\)", lambda m: str(f(float(m.group(1)))), e)
    e = re.sub(r"end\((\d+)\)", lambda m: str(frames[int(m.group(1))]), e)
    e = e.replace("Math.min", "min")
    return eval(e, {"__builtins__": {}}, {"min": min})  # noqa: S307 - expressões numéricas do próprio plano


def split_args(body: str) -> list[str]:
    out, depth, cur = [], 0, ""
    for ch in body:
        if ch in "([":
            depth += 1
        elif ch in ")]":
            depth -= 1
        if ch == "," and depth == 0:
            out.append(cur.strip())
            cur = ""
        else:
            cur += ch
    if cur.strip():
        out.append(cur.strip())
    return out


EXPR = r'(?:Math\.min\(W\("\w+",\s*\d+\),\s*end\(\d+\)\s*-\s*\d+\)|W\("\w+",\s*\d+\)(?:\s*[+\-]\s*[\w().\d]+)*|[^,}\n]+)'


def strip_quotes(a: str) -> str:
    return a.strip().strip('"')



def balanced_calls(text: str, head: str) -> list[str]:
    """Conteúdo (entre parênteses balanceados) de cada chamada `head...` em `text`."""
    out: list[str] = []
    i = text.find(head)
    while i != -1:
        j = i + len(head)
        depth = 1
        start = j
        while j < len(text) and depth:
            if text[j] == "(":
                depth += 1
            elif text[j] == ")":
                depth -= 1
            j += 1
        out.append(text[start : j - 1])
        i = text.find(head, j)
    return out


errors: list[str] = []
notes: list[str] = []
prev_last_pose = None
# v6 (sets fechados + crossfade) não exige pose contínua entre cenas; v5 e anteriores, sim
CONTINUITY = "v6" not in PLAN

# ---- cenas
scene_blocks = re.split(r"\n  // -+ \d+ · ", TS)[1:]
assert len(scene_blocks) == 8, len(scene_blocks)
for si, block in enumerate(scene_blocks):
    sid = re.search(r'id:\s*"([^"]+)"', block).group(1)
    vo = re.search(r'voKey:\s*"(s\d+)"', block).group(1)
    assert vo == keys[si], (sid, vo, keys[si])
    narr = re.search(r'narration:\s*"([^"]+)"', block).group(1)
    if narr != NARRATION[vo]:
        errors.append(f"{sid}: narração difere de narration.json")
    clean = {re.sub(r"[.,!?:;]", "", w).upper() for w in words[vo]}
    # destaques
    hl = re.search(r"highlights:\s*\[(.*?)\]", block, re.S).group(1)
    for h in [strip_quotes(x) for x in split_args(hl) if x.strip()]:
        if h not in clean:
            errors.append(f"{sid}: destaque {h!r} não está na narração")
    # badges e legendas
    badges_part = block.split("badges:")[1].split("highlights:")[0]
    for m in re.finditer(r'text:\s*"([^"]+)",\s*variant:\s*"(\w+)"(.*?)(?=\n\s*\{|\s*\],)', badges_part, re.S):
        text, variant, rest = m.group(1), m.group(2), m.group(3)
        if len(text) > 24:
            errors.append(f"{sid}: badge {text!r} tem {len(text)} caracteres (> 24)")
        ap = re.search(r"appearAt:\s*" + EXPR, rest)
        if ap and eval_expr(ap.group(0).split(":", 1)[1], si) >= frames[si]:
            errors.append(f"{sid}: badge {text!r} aparece depois do fim da cena")
    caps_part = block.split("captions:")[1].split("audioCues:")[0]
    prev_to = None
    for m in re.finditer(r'text:\s*"([^"]+)",\s*from:\s*(' + EXPR + r'),\s*to:\s*(' + EXPR + r')', caps_part):
        text, fr, to = m.group(1), eval_expr(m.group(2), si), eval_expr(m.group(3), si)
        if len(text) > 17:
            errors.append(f"{sid}: legenda {text!r} tem {len(text)} caracteres (> 17)")
        if not (fr < to):
            errors.append(f"{sid}: legenda {text!r} com from>=to ({fr},{to})")
        if prev_to is not None and abs(fr - prev_to) > 0:
            errors.append(f"{sid}: legendas não contíguas ({prev_to} -> {fr}) em {text!r}")
        prev_to = to
    # trilhas
    anim_part = block.split("animations:")[1].split("badges:")[0]
    tracks: dict[str, list[tuple[int, int]]] = {}
    for name in ("lin", "spr"):
      for raw in balanced_calls(anim_part, name + "("):
        args = split_args(raw)
        target = strip_quotes(args[0])
        a, b = eval_expr(args[1], si), eval_expr(args[2], si)
        if not (a < b):
            errors.append(f"{sid}: trilha {target} com start>=end ({a},{b})")
        if a < -6 or b > frames[si]:
            errors.append(f"{sid}: trilha {target} fora da cena ({a},{b}; duração {frames[si]})")
        tracks.setdefault(target, []).append((a, b))
    for target, iv in tracks.items():
        iv_sorted = sorted(iv)  # utils/animation resolve() ordena por início; a última que começa vence
        for (a1, b1), (a2, _) in zip(iv_sorted, iv_sorted[1:]):
            if a2 < b1:
                notes.append(f"{sid}: trilha {target} sobreposta ({a1}-{b1} e {a2}) — a última que começa vence")
    # câmera
    cam_part = block.split("camera:")[1].split("objects:")[0]
    ats = [eval_expr(split_args(args)[0], si) for args in balanced_calls(cam_part, "key(")]
    if ats != sorted(ats) or len(set(ats)) != len(ats):
        errors.append(f"{sid}: chaves de câmera fora de ordem: {ats}")
    pose_names = re.findall(r"key\([^,]+,\s*P\.(\w+)", cam_part)
    if pose_names:
        last_pose, first_pose = pose_names[-1], pose_names[0]
        if si > 0 and prev_last_pose is not None and CONTINUITY and first_pose != prev_last_pose:
            errors.append(f"{sid}: começa em P.{first_pose} mas a cena anterior terminou em P.{prev_last_pose}")
        prev_last_pose = last_pose
    else:
        # v6: sets fechados — as cenas se ligam por crossfade, não por pose contínua
        first_pose, last_pose = cam_part.split("key(")[1][:18], cam_part.rsplit("key(")[1][:18]
        prev_last_pose = None
    notes.append(f"{sid}: ok — {frames[si]} frames, {len(tracks)} trilhas, câmera {first_pose}→{last_pose}")

print("cortes reais (vo.json):", cuts if VO_JSON.exists() else f"— sem vo.json; estimativa a {WPM:g} palavras/min")
print("\n".join(notes))
if errors:
    print("\nERROS:")
    print("\n".join(errors))
    raise SystemExit(1)
print("\nOK — plano consistente com narration.json e com as regras do contrato.")
