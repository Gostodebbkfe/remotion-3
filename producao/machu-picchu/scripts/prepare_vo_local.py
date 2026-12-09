"""Prepara a narração a partir dos clips brutos (public/audio/vo-raw/sX.wav) e gera src/data/vo.json.

Substitui scripts/voiceover.py + prepare_vo.py quando o TTS usado não devolve timestamps:
1. VAD por energia (frames de 10 ms) -> apara silêncio das bordas e comprime pausas internas
   (fim de frase >= 0,50 s vira 0,38 s; vírgula 0,18-0,50 s vira 0,24 s; menores ficam como estão).
2. atempo (ffmpeg, pitch preservado) com o fator mínimo para a fala total caber no orçamento
   BUDGET = SECONDS - FIRST_VO - (n-1)*GAP - TAIL.
3. Normaliza: RMS da fala em -18 dBFS, pico <= -1,5 dBFS.
4. Alinha palavras: pausas detectadas são casadas (DP, monótono) às pontuações do texto; entre
   âncoras, as palavras são distribuídas proporcionalmente às sílabas. É uma estimativa
   (não há alinhamento forçado offline disponível) -- declarar na entrega.
Uso: python3 scripts/prepare_vo_local.py [--seconds 90] [--gap 0.45] [--tail 0.6] [--max-tempo 1.3]
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import tempfile
from pathlib import Path

import imageio_ffmpeg
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "public" / "audio" / "vo-raw"
OUT = ROOT / "public" / "audio" / "vo"
SR = 44100
HOP_S = 0.01
FIRST_VO = 0.45

NUM_WORDS = {  # números falados -> palavras, para contagem de sílabas
    "30": "trinta", "710": "setecentos e dez", "15": "quinze", "28": "vinte e oito", "3": "três",
    "6": "seis", "12": "doze", "1931": "mil novecentos e trinta e um", "2014": "dois mil e quatorze",
    "1884": "mil oitocentos e oitenta e quatro", "700": "setecentos",
    # vídeo 3
    "221": "duzentos e vinte e um", "300": "trezentos", "8850": "oito mil oitocentos e cinquenta",
    "2003": "dois mil e três", "1644": "mil seiscentos e quarenta e quatro",
    # vídeo 9 (Machu Picchu)
    "1450": "mil quatrocentos e cinquenta", "2.430": "dois mil quatrocentos e trinta",
    "1550": "mil quinhentos e cinquenta", "1911": "mil novecentos e onze",
    "1983": "mil novecentos e oitenta e três",
    # vídeo 4 (Torre Eiffel)
    "1889": "mil oitocentos e oitenta e nove", "1909": "mil novecentos e nove", "20": "vinte",
    # vídeo 5 (Chichén Itzá)
    "91": "noventa e um", "365": "trezentos e sessenta e cinco", "1200": "mil e duzentos",
    "1843": "mil oitocentos e quarenta e três", "1920": "mil novecentos e vinte", "2006": "dois mil e seis", "2": "dois",
    # vídeo 6 (Coliseu)
    "80": "oitenta", "1349": "mil trezentos e quarenta e nove", "1980": "mil novecentos e oitenta", "2007": "dois mil e sete",
    # vídeo 8 (Taj Mahal)
    "363": "trezentos e sessenta e três", "1985": "mil novecentos e oitenta e cinco",
}
VOWELS = re.compile(r"[aeiouáéíóúâêôãõàü]+", re.I)


def syllables(word: str) -> int:
    w = re.sub(r"[^0-9A-Za-zÀ-ü]", "", word)
    w = NUM_WORDS.get(w, w)
    return max(1, len(VOWELS.findall(w.replace("qu", "q").replace("gu", "g"))))


def vad(x: np.ndarray, sr: int, floor_db: float = -38.0) -> tuple[np.ndarray, int]:
    """Máscera de fala por frame de 10 ms (limiar relativo ao 97º percentil do RMS)."""
    hop = int(sr * HOP_S)
    n = len(x) // hop
    rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    thr = np.percentile(rms, 97) * 10 ** (floor_db / 20)
    return rms > thr, hop


def internal_gaps(mask: np.ndarray) -> list[tuple[float, float]]:
    """Pausas internas (início, fim em s) de uma máscara de fala."""
    idx = np.where(mask)[0]
    gaps, i = [], idx[0]
    while i < idx[-1]:
        if mask[i]:
            i += 1
            continue
        j = i
        while j < len(mask) and not mask[j]:
            j += 1
        if j > idx[-1]:
            break
        gaps.append((i * HOP_S, j * HOP_S))
        i = j
    return gaps


def merge_gaps(gaps: list[tuple[float, float]], min_speech: float = 0.06) -> list[tuple[float, float]]:
    """Junta pausas separadas por um trecho de 'fala' mais curto que min_speech (blip do VAD divide uma pausa em duas)."""
    out: list[tuple[float, float]] = []
    for g in gaps:
        if out and g[0] - out[-1][1] < min_speech:
            out[-1] = (out[-1][0], g[1])
        else:
            out.append(g)
    return out


def compress_pauses(x: np.ndarray, sr: int, cap_sentence: float, cap_comma: float) -> tuple[np.ndarray, float]:
    """Apara bordas (~60 ms) e encurta pausas internas acima do teto. Devolve (áudio, segundos economizados)."""
    mask, hop = vad(x, sr)
    idx = np.where(mask)[0]
    f0, f1 = max(0, idx[0] - 6), min(len(mask), idx[-1] + 7)
    frames = x[f0 * hop: f1 * hop].reshape(-1, hop)
    m = mask[f0:f1]
    keep = np.ones(len(m), bool)
    saved = 0.0
    for gs, ge in internal_gaps(m):
        d = ge - gs
        cap = cap_sentence if d >= 0.50 else (cap_comma if d >= 0.18 else d)
        cut = int(round((d - cap) / HOP_S))
        if cut > 0:
            a, b = int(gs / HOP_S), int(ge / HOP_S)
            mid = (a + b) // 2
            lo = max(a, mid - cut // 2)
            keep[lo: lo + cut] = False
            saved += cut * HOP_S
    return frames[keep].reshape(-1).astype(np.float32), saved


def atempo(x: np.ndarray, sr: int, tempo: float) -> np.ndarray:
    with tempfile.TemporaryDirectory() as td:
        src, dst = Path(td) / "in.wav", Path(td) / "out.wav"
        sf.write(src, x, sr)
        subprocess.run(
            [imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-y", "-i", str(src), "-af", f"atempo={tempo:.4f}",
             "-ar", str(SR), "-ac", "1", str(dst)],
            check=True,
        )
        y, _ = sf.read(dst, dtype="float32")
    return y.mean(axis=1) if y.ndim > 1 else y


def normalize(x: np.ndarray, mask: np.ndarray) -> np.ndarray:
    sel = x[: len(mask) * int(SR * HOP_S)].reshape(-1, int(SR * HOP_S))[mask]
    rms = np.sqrt(np.mean(sel**2) + 1e-12) if len(sel) else np.sqrt(np.mean(x**2) + 1e-12)
    y = x * (10 ** (-18 / 20) / max(rms, 1e-9))
    peak, limit = np.abs(y).max(), 10 ** (-1.5 / 20)
    return y * (limit / peak) if peak > limit else y


def match_pauses(expected: list[tuple[int, float, str]], gaps: list[tuple[float, float]], pos_exp: list[float], pos_gap: list[float]) -> list[int]:
    """DP monótono: cada pontuação casa com uma pausa detectada distinha (em ordem) OU fica sem pausa (penalidade);
    pausas sem pontuação são ignoradas. Devolve, por pontuação, o índice da pausa escolhida ou -1.
    Uma vírgula sem pausa no áudio é comum (skip barato); um ponto final sem pausa é raro (skip caro)."""
    if not expected or not gaps:
        return [-1] * len(expected)
    K, M, INF = len(expected), len(gaps), float("inf")
    F = [[INF] * (M + 1) for _ in range(K + 1)]
    B = [[None] * (M + 1) for _ in range(K + 1)]
    F[0][0] = 0.0
    for m in range(1, M + 1):
        F[0][m], B[0][m] = F[0][m - 1], ("gap", m - 1)
    for j in range(K):
        widx, tgt, kind = expected[j]
        skip = 1.0 if kind == "sentence" else 0.04
        for m in range(M + 1):
            val, dec = F[j][m] + skip, ("skip", None)
            if m >= 1:
                if F[j + 1][m - 1] < val:
                    val, dec = F[j + 1][m - 1], ("gap", m - 1)
                gs, ge = gaps[m - 1]
                c = F[j][m - 1] + ((ge - gs) - tgt) ** 2 + 0.004 + 0.5 * (pos_gap[m - 1] - pos_exp[j]) ** 2  # posição esperada pela voz
                if ge - gs < 0.10:
                    c += 0.5  # pausa mínima: provável falha do VAD, não separador de frase
                if c < val:
                    val, dec = c, ("match", m - 1)
            F[j + 1][m], B[j + 1][m] = val, dec
    res = [-1] * K
    if F[K][M] == INF:
        return res
    j, m = K, M
    while (j > 0 or m > 0) and B[j][m] is not None:
        kind, idx = B[j][m]
        if kind == "skip":
            j -= 1
        elif kind == "match":
            res[j - 1] = idx
            j, m = j - 1, idx
        else:
            m -= 1
    return res


def align_words(words: list[str], gaps: list[tuple[float, float]], start: float, end: float, tgt_sentence: float, tgt_comma: float) -> list[dict]:
    """Tempos (s, relativos ao áudio final) por palavra: âncoras nas pausas pontuadas + sílabas entre elas."""
    expected: list[tuple[int, float, str]] = []
    for i, w in enumerate(words[:-1]):
        if re.search(r"[.!?…]$", w):
            expected.append((i, tgt_sentence, "sentence"))
        elif re.search(r"[,;:]$", w):
            expected.append((i, tgt_comma, "comma"))
    gaps = merge_gaps(gaps)
    span_total = max(1e-6, end - start)
    syl = [syllables(w) + 0.6 for w in words]
    cum, acc = [], 0.0
    for s in syl:
        acc += s
        cum.append(acc)
    pos_exp = [cum[i] / acc for i, _, _ in expected]
    pos_gap = [max(0.0, min(1.0, (gs - start) / span_total)) for gs, _ in gaps]
    chosen = match_pauses(expected, gaps, pos_exp, pos_gap)
    # âncora = (última palavra antes da pausa, instante em que ela termina, instante em que a próxima começa)
    anchors: list[tuple[int, float, float]] = [(-1, start, start)]
    for j, m in enumerate(chosen):
        if m >= 0:
            anchors.append((expected[j][0], gaps[m][0], gaps[m][1]))
    anchors.append((len(words) - 1, end, end))
    times = [[0.0, 0.0] for _ in words]
    for (wa, _, t_start), (wb, t_end, _) in zip(anchors, anchors[1:]):
        span = list(range(wa + 1, wb + 1))
        if not span:
            continue
        weights = [syllables(words[i]) + 0.6 for i in span]
        total, t = sum(weights), t_start
        for i, wgt in zip(span, weights):
            dur = (t_end - t_start) * wgt / total
            times[i] = [t, t + dur]
            t += dur
    for i in range(len(words) - 1):  # contíguas dentro de um trecho de fala
        if times[i + 1][0] < times[i][1]:
            times[i + 1][0] = times[i][1]
    return [{"text": w, "start": round(a, 3), "end": round(b, 3)} for w, (a, b) in zip(words, times)]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--seconds", type=float, default=90.0)
    ap.add_argument("--gap", type=float, default=0.45)
    ap.add_argument("--tail", type=float, default=0.6)
    ap.add_argument("--max-tempo", type=float, default=1.3)
    ap.add_argument("--cap-sentence", type=float, default=0.38)
    ap.add_argument("--cap-comma", type=float, default=0.24)
    args = ap.parse_args()

    narration = json.loads((ROOT / "scripts" / "narration.json").read_text(encoding="utf-8"))
    keys = list(narration.keys())
    OUT.mkdir(parents=True, exist_ok=True)
    (ROOT / "src" / "data").mkdir(parents=True, exist_ok=True)

    compressed, saved_total = {}, 0.0  # key -> (áudio comprimido, taxa real do clip)
    for k in keys:
        x, sr = sf.read(RAW / f"{k}.wav", dtype="float32")
        if x.ndim > 1:
            x = x.mean(axis=1)
        y, saved = compress_pauses(x, sr, args.cap_sentence, args.cap_comma)
        compressed[k] = (y, sr)
        saved_total += saved
    total = sum(len(y) / sr for y, sr in compressed.values())
    budget = args.seconds - FIRST_VO - (len(keys) - 1) * args.gap - args.tail
    tempo = min(args.max_tempo, max(1.0, total / budget))

    vo: dict[str, dict] = {}
    report = {"budget_s": round(budget, 2), "compressed_total_s": round(total, 2), "pause_savings_s": round(saved_total, 2), "atempo": round(tempo, 4), "scenes": {}}
    for k in keys:
        y = atempo(*compressed[k], tempo)
        mask, _ = vad(y, SR)
        y = normalize(y, mask)
        sf.write(OUT / f"{k}.wav", y, SR, subtype="PCM_16")
        gaps = internal_gaps(mask)
        idx = np.where(mask)[0]
        words = narration[k].split()
        # (pausas de < 60 ms entre dois silêncios são blips do VAD; são fundidas em align_words)
        dur = len(y) / SR
        vo[k] = {
            "text": narration[k],
            "seconds": round(dur, 3),
            "words": align_words(words, gaps, idx[0] * HOP_S, (idx[-1] + 1) * HOP_S, args.cap_sentence / tempo, args.cap_comma / tempo),
        }
        report["scenes"][k] = {"seconds": round(dur, 2), "pauses": len(gaps), "words": len(words)}
    (ROOT / "src" / "data" / "vo.json").write_text(json.dumps(vo, ensure_ascii=False, indent=1), encoding="utf-8")
    speech_total = sum(v["seconds"] for v in vo.values())
    report["final_total_s"] = round(speech_total, 2)
    report["timeline_end_s"] = round(FIRST_VO + speech_total + (len(keys) - 1) * args.gap, 2)
    print(json.dumps(report, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
