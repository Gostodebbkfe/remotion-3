"""Gera a narração com o espeak-ng (offline, voz pt-br) e os tempos por palavra.

Por que offline: esta rede bloqueia a Microsoft (edge-tts) e o host de downloads do
GitHub (release-assets.githubusercontent.com), então vozes neurais não estão
disponíveis. O scripts/setup-espeak.sh compila o espeak-ng 1.52 a partir do fonte e
instala também o utilitário `espeak-ng-words`, que além do WAV exporta os eventos de
palavra do motor (posição de áudio em ms + posição no texto), de onde saem os tempos.

Uso:
    bash scripts/setup-espeak.sh                  # uma vez por sessão (compila em /tmp)
    python scripts/voiceover.py                   # gera public/audio/vo/raw/<fala>.wav
    python scripts/voiceover.py s3 s5             # regera só essas falas

Depois rode scripts/prepare_vo.py (normaliza, apara o silêncio e mede as durações).
"""

import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "public" / "audio" / "vo" / "raw"
TMP = ROOT / "scripts" / "out"
OUT_JSON = TMP / "vo-timings.json"

PREFIX = Path(os.environ.get("ESPEAK_PREFIX", "/tmp/espeak-build"))
ESPEAK_WORDS = PREFIX / "bin" / "espeak-ng-words"
DATA = PREFIX / "share" / "espeak-ng-data"

# Uma fala por cena, exatamente como no roteiro aprovado (12 cenas, 90 s).
LINES = {
    "s1": "Como empilhar dois milhões de blocos e formar a maior pirâmide do Egito, sem guindastes?",
    "s2": "A Grande Pirâmide de Quéops tem cento e quarenta e sete metros de altura e uma base de duzentos e trinta metros.",
    "s3": "Cada bloco pesa duas toneladas e meia. Sozinho, ninguém levanta. E a pedra nem estava perto da obra.",
    "s4": "A solução começava no rio Nilo. Barcos levavam os blocos das pedreiras até perto de Gizé.",
    "s5": "No canteiro, equipes arrastavam os blocos em trenós de madeira sobre areia molhada. A água reduzia o atrito.",
    "s6": "Mas como subir até o topo? Uma hipótese forte é uma rampa reta de terra e tijolos que crescia junto.",
    "s7": "Com a pirâmide alta, a rampa ficava gigante. Por isso há outras teorias: rampa em espiral e rampa interna.",
    "s8": "E o alinhamento perfeito? Mediam com água parada, cordas esticadas e as estrelas, seguindo os pontos cardeais.",
    "s9": "Por dentro, a câmara do rei usava granito de Assuã, trazido de oitocentos quilômetros. O teto tinha vigas enormes.",
    "s10": "Por fora, um revestimento branco de calcário de Tura cobria tudo. Era uma pirâmide brilhante, lisa como espelho.",
    "s11": "Não foram escravos nem alienígenas. Eram trabalhadores pagos, em equipes organizadas, com comida, ferramentas e engenharia.",
    "s12": "E assim, bloco por bloco, com rio, trenó e rampa, nasceu a maior pirâmide da história. Agora você entende como!",
}

# 190 palavras/minuto ≈ 150 ppm efetivos na timeline — didático sem arrastar.
SPEED = 190
VOLUME = 100
VOICE = "pt-br"


def synthesize(key: str, text: str) -> None:
    wav = RAW / f"{key}.wav"
    events = TMP / f"{key}.events"
    subprocess.run(
        [str(ESPEAK_WORDS), VOICE, str(SPEED), str(VOLUME), str(DATA), str(wav), str(events), text],
        check=True,
        capture_output=True,
    )


def words_from_events(events: Path, text: str, duration: float) -> list[dict]:
    """Converte os eventos do espeak em palavras com tempos.

    `text_position` do motor é o índice **1-based em caracteres** (code points) do início
    da palavra no texto. Como as palavras daqui têm acentos (2 bytes), a conversão para
    offset de byte é feita por prefixo — usar o número cru cortaria a 1ª letra.
    """
    chars = list(text)
    byte_at = [0]
    for ch in chars:
        byte_at.append(byte_at[-1] + len(ch.encode("utf-8")))
    starts: list[tuple[float, int]] = []
    for line in events.read_text(encoding="utf-8").splitlines():
        kind, ms, pos = line.split()
        if kind != "W":
            continue
        i = max(0, int(pos) - 1)
        while i < len(chars) and chars[i].isspace():
            i += 1
        starts.append((int(ms) / 1000.0, i))
    # o mesmo índice pode repetir (marcador de sentença): fica só o primeiro de cada posição
    uniq: list[tuple[float, int]] = []
    for at, i in starts:
        if uniq and uniq[-1][1] == i:
            continue
        uniq.append((at, i))
    words = []
    for i, (at, ci) in enumerate(uniq):
        end_ci = uniq[i + 1][1] if i + 1 < len(uniq) else len(chars)
        chunk = "".join(chars[ci:end_ci]).strip().strip(".,!?;:…\"'()")
        if not chunk:
            continue
        end = uniq[i + 1][0] if i + 1 < len(uniq) else duration
        words.append({"text": chunk, "start": round(at, 3), "end": round(min(end, duration), 3)})
    return words


def wav_seconds(path: Path) -> float:
    import wave

    with wave.open(str(path), "rb") as w:
        return w.getnframes() / w.getframerate()


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    only = set(sys.argv[1:])
    if not ESPEAK_WORDS.exists():
        sys.exit(f"{ESPEAK_WORDS} não existe — rode: bash scripts/setup-espeak.sh")
    RAW.mkdir(parents=True, exist_ok=True)
    TMP.mkdir(parents=True, exist_ok=True)
    timings = {"lines": {}}
    if only and OUT_JSON.exists():
        timings = json.loads(OUT_JSON.read_text(encoding="utf-8"))
    timings.update({"voice": f"espeak-ng {VOICE}", "model": f"espeak-ng 1.52 @ {SPEED} ppm", "engine": "espeak-ng"})
    for key, text in LINES.items():
        if only and key not in only:
            continue
        synthesize(key, text)
        duration = wav_seconds(RAW / f"{key}.wav")
        words = words_from_events(TMP / f"{key}.events", text, duration)
        timings["lines"][key] = {"text": text, "words": words}
        print(f"{key}: {words[-1]['end']:.2f}s  ({len(words)} palavras)  {text}")
    OUT_JSON.write_text(json.dumps(timings, ensure_ascii=False, indent=2), encoding="utf-8")
    total = sum(w["words"][-1]["end"] for k, w in timings["lines"].items() if not only or k in only)
    print(f"total falado: {total:.2f}s")


main()
