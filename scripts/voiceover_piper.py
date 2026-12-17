"""Gera a narração com Piper (TTS offline) mantendo o contrato do voiceover.py.

Provedor offline escolhido para este sandbox: o edge-tts não conecta
(speech.platform.bing.com bloqueado) e o ElevenLabs exige chave paga, então a
voz pt_BR-faber-medium roda 100% local com piper-tts + onnxruntime.

As falas vêm de um JSON {"s1": "texto da cena 1", "s2": "...", ...} (mesma
ordem das cenas), igual ao voiceover.py.

Saída idêntica ao contrato original:
  - public/audio/vo/<fala>.mp3
  - scripts/out/vo-timings.json  -> {provider, voice, lines:{chave:{text, words}}}
Depois rode scripts/prepare_vo.py (normaliza, apara o silêncio e grava
src/data/vo.json) — funciona sem alterações.

Os tempos por palavra são REAIS: o piper expõe a quantidade de amostras de
áudio de cada fonema (include_alignments), os fonemas são agrupados por
palavra (espaço) e cada token do texto consome seus próprios grupos conforme
a fonemização isolada do mesmo token (números, ex.: "45", expandem para mais
de um grupo e continuam sendo um só token). Se a contagem não fechar, o
script falha com erro explícito em vez de inventar tempos.

Uso (na raiz do projeto Remotion):
    python scripts/voiceover_piper.py --lines scripts/narration.json
    python scripts/voiceover_piper.py --lines scripts/narration.json --only s3 s5
    python scripts/voiceover_piper.py --lines narration.json --length-scale 0.96

Modelo: procure .tools/piper-voices/pt_BR-faber-medium/{.onnx,.onnx.json}
subindo a partir do diretório atual (ou use --model-dir / PIPER_VOICES_DIR).
"""

import argparse
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

ROOT = Path.cwd()  # rode da raiz do projeto Remotion
OUT_AUDIO = ROOT / "public" / "audio" / "vo"
OUT_JSON = ROOT / "scripts" / "out" / "vo-timings.json"
PROVIDER = "piper"


def find_voices_dir(explicit: str | None) -> Path:
    if explicit:
        p = Path(explicit)
        if not p.is_dir():
            sys.exit(f"--model-dir não encontrado: {p}")
        return p
    if os.environ.get("PIPER_VOICES_DIR"):
        p = Path(os.environ["PIPER_VOICES_DIR"])
        if p.is_dir():
            return p
    for base in [ROOT, *ROOT.parents]:
        cand = base / ".tools" / "piper-voices"
        if cand.is_dir():
            return cand
    sys.exit(
        "Diretório de vozes do Piper não encontrado. Esperado "
        ".tools/piper-voices/ (veja .tools/setup-env.sh) ou use --model-dir."
    )


def groups_of(sentences: list[list[str]]) -> int:
    """Quantos grupos de palavra uma fonemização produz (espaço separa).

    Espaços nas pontas são aparados: o espeak às vezes emite um ' ' final
    para tokens terminados em vírgula (ex.: "areia,") e esse espaço seria um
    grupo vazio fantasma.
    """
    total = 0
    for sent in sentences:
        if not sent:
            continue
        i, j = 0, len(sent)
        while i < j and sent[i] == " ":
            i += 1
        while j > i and sent[j - 1] == " ":
            j -= 1
        if i >= j:
            continue
        total += 1 + sum(1 for p in sent[i:j] if p == " ")
    return total


def chunk_word_samples(chunk) -> list[int]:
    """Amostras de áudio por palavra de um chunk (espaço separa palavras).

    O silêncio do separador (' ') e os marcadores BOS/EOS ('^', '$') são
    absorvidos pelo grupo vizinho, cobrindo o áudio de forma contígua.
    """
    if not chunk.phoneme_alignments:
        raise RuntimeError(
            "O modelo não retornou alinhamentos fonema->áudio. "
            "Rode com include_alignments=True e tenha o pacote 'onnx' instalado."
        )
    groups: list[int] = []
    cur = 0
    for a in chunk.phoneme_alignments:
        if a.phoneme == " ":
            cur += a.num_samples
            groups.append(cur)
            cur = 0
        else:
            cur += a.num_samples
    if cur > 0 or not groups:
        groups.append(cur)
    return groups


def synth_line(voice, text: str, sentence_pause: float, length_scale: float) -> tuple[np.ndarray, list[dict]]:
    """Sintetiza uma fala e devolve (áudio float32, palavras com start/end)."""
    from piper_tts import SynthesisConfig

    tokens = text.split()
    if not tokens:
        return np.zeros(0, dtype=np.float32), []

    # grupos de palavra que cada token produz (fonemização isolada do token);
    # pontuação solta pode produzir 0 grupos — vira palavra de duração zero
    ks: list[int] = [groups_of(voice.phonemize(tok)) for tok in tokens]

    chunks = list(
        voice.synthesize(
            text,
            syn_config=SynthesisConfig(sentence_silence=0.0, length_scale=length_scale),
            include_alignments=True,
        )
    )
    if not chunks:
        raise RuntimeError("Piper não produziu áudio para o texto.")

    sr = voice.config.sample_rate
    gap = int(round(sentence_pause * sr))

    # agenda: [(chunk_idx, samples_da_palavra), ...] na ordem do áudio
    flat: list[tuple[int, int]] = []
    arrays: list[np.ndarray] = []
    for ci, c in enumerate(chunks):
        arrays.append(c.audio_float_array.astype(np.float32))
        for g in chunk_word_samples(c):
            flat.append((ci, g))

    need = sum(ks)
    if need != len(flat):
        raise RuntimeError(
            f"Inconsistência de palavras: tokens exigem {need} grupos, "
            f"fonemas produziram {len(flat)}. Texto: {text!r}"
        )

    # linha do tempo (pausas entre frases estendem a palavra anterior)
    words: list[dict] = []
    timeline = 0
    gidx = 0
    prev_chunk = None
    for ti, tok in enumerate(tokens):
        w_start = w_end = None
        for _ in range(ks[ti]):
            ci, g = flat[gidx]
            gidx += 1
            if prev_chunk is None:
                prev_chunk = ci
            elif ci != prev_chunk:
                if words:
                    words[-1]["end"] = round((timeline + gap) / sr, 3)
                timeline += gap
                prev_chunk = ci
            if w_start is None:
                w_start = timeline
            timeline += g
            w_end = timeline
        if w_start is None:
            # token sem áudio (pontuação solta): duração zero no ponto atual
            words.append({"text": tok, "start": round(timeline / sr, 3), "end": round(timeline / sr, 3)})
        else:
            words.append({"text": tok, "start": round(w_start / sr, 3), "end": round(w_end / sr, 3)})

    # áudio final com as mesmas pausas entre frases
    parts: list[np.ndarray] = []
    for i, arr in enumerate(arrays):
        if i > 0:
            parts.append(np.zeros(gap, dtype=np.float32))
        parts.append(arr)
    audio = np.concatenate(parts) if parts else np.zeros(0, dtype=np.float32)

    if timeline != len(audio):
        raise RuntimeError(f"Linha do tempo ({timeline} amostras) difere do áudio ({len(audio)}).")
    return audio, words


def write_mp3(audio: np.ndarray, sr: int, dest: Path) -> None:
    """Grava MP3 com folga de pico (o prepare_vo.py re-normaliza depois)."""
    peak = float(np.max(np.abs(audio))) if len(audio) else 0.0
    scaled = audio * (0.89 / peak) if peak > 0.89 else audio
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_path = Path(tmp.name)
    try:
        import soundfile as sf

        sf.write(tmp_path, scaled, sr, subtype="PCM_16")
        subprocess.run(
            [
                "ffmpeg", "-v", "error", "-y",
                "-i", str(tmp_path),
                "-codec:a", "libmp3lame", "-q:a", "2",
                str(dest),
            ],
            check=True,
        )
    finally:
        tmp_path.unlink(missing_ok=True)


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description="Narração offline com Piper (pt_BR-faber-medium)")
    p.add_argument("--lines", required=True, help="JSON {chave: texto}, uma fala por cena")
    p.add_argument("--voice", default="pt_BR-faber-medium", help="nome da voz em .tools/piper-voices/")
    p.add_argument("--model-dir", default=None, help="diretório que contém a pasta da voz")
    p.add_argument(
        "--length-scale",
        type=float,
        default=1.5,
        help="velocidade do Piper: padrão 1.5 (≈158 wpm, faixa didática 145–170); <1.5 mais rápido, >1.5 mais lento",
    )
    p.add_argument("--sentence-pause", type=float, default=0.30, help="segundos de pausa entre frases")
    p.add_argument("--only", nargs="*", default=[], help="regenera só essas chaves")
    args = p.parse_args()

    try:
        import onnx  # noqa: F401  (necessário para include_alignments)
    except ImportError:
        sys.exit("Pacote 'onnx' ausente: python -m pip install --user onnx")

    from piper_tts import PiperVoice

    voices_dir = find_voices_dir(args.model_dir)
    model = voices_dir / args.voice / f"{args.voice}.onnx"
    config = voices_dir / args.voice / f"{args.voice}.onnx.json"
    for f in (model, config):
        if not f.exists():
            sys.exit(f"Modelo não encontrado: {f}")

    lines: dict[str, str] = json.loads(Path(args.lines).read_text(encoding="utf-8-sig"))
    OUT_AUDIO.mkdir(parents=True, exist_ok=True)
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)

    only = set(args.only)
    timings = json.loads(OUT_JSON.read_text(encoding="utf-8")) if OUT_JSON.exists() and only else {"lines": {}}
    timings.update({"provider": PROVIDER, "voice": args.voice})

    print(f"carregando {model.name} (length_scale={args.length_scale})...", flush=True)
    voice = PiperVoice.load(model, config_path=config, include_alignments=True)

    for key, text in lines.items():
        if only and key not in only:
            continue
        audio, words = synth_line(voice, text, args.sentence_pause, args.length_scale)
        write_mp3(audio, voice.config.sample_rate, OUT_AUDIO / f"{key}.mp3")
        timings["lines"][key] = {"text": text, "words": words}
        print(f"{key}: {words[-1]['end']:.2f}s  {text}")

    # mantém a ordem das cenas
    timings["lines"] = {k: timings["lines"][k] for k in lines if k in timings["lines"]}
    OUT_JSON.write_text(json.dumps(timings, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"gravado: {OUT_JSON}")


main()
