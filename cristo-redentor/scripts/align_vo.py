"""Normaliza os MP3 gerados, apara silêncios, detecta pausas internas de frase
por envelope acústico e exporta public/audio/vo/<fala>.wav + src/data/vo.json
com tempos precisos por palavra.
"""

import json
import re
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.ndimage import uniform_filter1d

ROOT = Path.cwd()
VO_DIR = ROOT / "public" / "audio" / "vo"
NARRATION = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))
OUT_JSON = ROOT / "src" / "data" / "vo.json"

SR = 48000
TARGET_RMS_DB = -17.0
FADE = 0.012


def load_audio(path: Path) -> np.ndarray:
    # Aplica atempo=1.10 (preservando pitch natural) para cadência ágil de Short (~155 wpm)
    raw = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-i",
            str(path),
            "-filter:a",
            "atempo=1.10",
            "-ac",
            "1",
            "-ar",
            str(SR),
            "-f",
            "f32le",
            "-",
        ],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def trim_bounds(x: np.ndarray) -> tuple[int, int]:
    idx = np.flatnonzero(np.abs(x) > 10 ** (-42 / 20))
    if len(idx) == 0:
        return 0, len(x)
    return max(idx[0] - int(0.015 * SR), 0), min(idx[-1] + int(0.08 * SR), len(x))


def normalize(x: np.ndarray) -> np.ndarray:
    speech = x[np.abs(x) > 10 ** (-45 / 20)]
    rms = np.sqrt(np.mean(speech**2)) if len(speech) else 1.0
    y = x * (10 ** (TARGET_RMS_DB / 20) / rms)
    peak = np.max(np.abs(y))
    return y * (0.89 / peak) if peak > 0.89 else y


def apply_fade(x: np.ndarray) -> np.ndarray:
    n = min(int(FADE * SR), len(x) // 2)
    ramp = np.linspace(0, 1, n, dtype=np.float32)
    x[:n] *= ramp
    x[-n:] *= ramp[::-1]
    return x


def syllable_weight(word: str) -> float:
    clean = re.sub(r"[^\wÀ-ÿ-]", "", word)
    vowels = re.findall(r"[aeiouáéíóúâêôãõàü]+", clean.lower())
    base = max(len(vowels), 1) * 1.0 + len(clean) * 0.18
    return base


def split_clauses(words: list[str]) -> list[list[str]]:
    clauses: list[list[str]] = []
    cur: list[str] = []
    for w in words:
        cur.append(w)
        if re.search(r"[.!?:;,]$", w):
            clauses.append(cur)
            cur = []
    if cur:
        clauses.append(cur)
    return clauses


def align_words_with_envelope(y: np.ndarray, text: str) -> list[dict]:
    dur = len(y) / SR
    words = text.split()
    if not words:
        return []

    # Envelope de energia em janelas de 10 ms (480 amostras)
    hop = 480
    n_frames = max(1, len(y) // hop)
    frames = y[: n_frames * hop].reshape(n_frames, hop)
    rms = np.sqrt(np.mean(frames**2, axis=1) + 1e-12)
    smooth = uniform_filter1d(rms, size=6)
    thresh = max(np.percentile(smooth, 18), 10 ** (-39 / 20))
    voiced = smooth > thresh

    # Encontra intervalos contínuos de silêncio >= 110 ms (11 frames de 10ms)
    silences: list[tuple[float, float, float]] = []  # (start_s, end_s, dur_s)
    in_sil = False
    s0 = 0
    for i, v in enumerate(voiced):
        if not v and not in_sil:
            in_sil = True
            s0 = i
        elif v and in_sil:
            in_sil = False
            s_len = i - s0
            if s_len >= 11 and s0 > 8 and i < n_frames - 8:
                silences.append((s0 * 0.01, i * 0.01, s_len * 0.01))

    clauses = split_clauses(words)
    n_breaks = len(clauses) - 1

    # Associa as quebras de pontuação às pausas acústicas mais próximas da posição esperada por peso
    clause_weights = [sum(syllable_weight(w) for w in c) for c in clauses]
    total_cw = sum(clause_weights)
    chosen_breaks: list[tuple[float, float]] = []

    if n_breaks > 0 and silences:
        used = set()
        cum_w = 0.0
        for b_idx in range(n_breaks):
            cum_w += clause_weights[b_idx]
            expected_t = (cum_w / total_cw) * dur
            # Busca pausa livre dentro de +-1.4s da posição esperada
            candidates = [
                (idx, abs(((s[0] + s[1]) / 2) - expected_t) - s[2] * 0.5, s)
                for idx, s in enumerate(silences)
                if idx not in used and abs(((s[0] + s[1]) / 2) - expected_t) < 1.45
            ]
            if candidates:
                candidates.sort(key=lambda item: item[1])
                best_idx, _, best_s = candidates[0]
                used.add(best_idx)
                chosen_breaks.append((best_s[0], best_s[1]))
            else:
                chosen_breaks.append((-1.0, -1.0))
    else:
        chosen_breaks = [(-1.0, -1.0)] * n_breaks

    # Reconstrói intervalos temporais monotônicos para cada grupo de cláusulas separado por pausas reais
    # Agrupa cláusulas onde não houve pausa detectada
    groups: list[list[str]] = []
    group_spans: list[tuple[float, float]] = []

    cur_words = list(clauses[0])
    cur_start = 0.01
    for b_idx, (bs, be) in enumerate(chosen_breaks):
        if bs > cur_start + 0.15 and be < dur - 0.15:
            groups.append(cur_words)
            group_spans.append((cur_start, bs))
            cur_words = list(clauses[b_idx + 1])
            cur_start = be
        else:
            cur_words.extend(clauses[b_idx + 1])
    groups.append(cur_words)
    group_spans.append((cur_start, max(cur_start + 0.1, dur - 0.03)))

    # Garante monotonicidade estrita caso heurística tenha cruzado intervalos
    valid = all(a < b for a, b in group_spans) and all(
        group_spans[i][1] <= group_spans[i + 1][0] for i in range(len(group_spans) - 1)
    )
    if not valid:
        groups = [words]
        group_spans = [(0.01, max(0.1, dur - 0.03))]

    aligned: list[dict] = []
    for g_words, (t0, t1) in zip(groups, group_spans):
        span = max(0.05, t1 - t0)
        weights = [syllable_weight(w) for w in g_words]
        w_sum = sum(weights)
        acc = 0.0
        for w, wt in zip(g_words, weights):
            ws = t0 + (acc / w_sum) * span
            acc += wt
            we = t0 + (acc / w_sum) * span
            aligned.append({"text": w, "start": round(ws, 3), "end": round(max(ws + 0.04, we - 0.01), 3)})

    return aligned


def main() -> None:
    out = {}
    for key, text in NARRATION.items():
        mp3_path = VO_DIR / f"{key}.mp3"
        x = normalize(load_audio(mp3_path))
        a, b = trim_bounds(x)
        y = apply_fade(x[a:b].copy())
        sf.write(VO_DIR / f"{key}.wav", y, SR, subtype="PCM_16")
        words = align_words_with_envelope(y, text)
        secs = round(len(y) / SR, 3)
        out[key] = {"text": text, "seconds": secs, "words": words}
        print(f"{key}: {secs:.3f}s | {len(words)} palavras")

    total = sum(v["seconds"] for v in out.values())
    print(f"Total falado: {total:.2f}s (com pausas 8x0.55s + 0.45s + 1.1s ≈ {total + 8*0.55 + 1.55:.2f}s)")
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
