"""Monta o MP4 final: frames PNG (out/frames) + áudio mixado (public/audio/mix.wav).

- H.264 High, yuv420p, 1080×1920, 30 fps, CRF 17, +faststart
- AAC 192 kb/s 48 kHz estéreo, loudness normalizada a -14 LUFS / -1,5 dBTP (loudnorm 2 passos)
- Duração conferida com ffprobe ao final

Uso (na raiz de videos/lua/video): python scripts/mux.py
"""
import json
import re
import subprocess
import sys
from pathlib import Path

try:
    import imageio_ffmpeg

    FF = imageio_ffmpeg.get_ffmpeg_exe()
except Exception:
    FF = "ffmpeg"

def _find_ffprobe() -> str:
    """ffprobe ao lado do ffmpeg do imageio (nem sempre existe) ou no PATH."""
    import shutil
    for cand in (Path(FF).with_name("ffprobe"), Path(FF).parent / "ffprobe"):
        if cand.exists():
            return str(cand)
    return shutil.which("ffprobe") or "ffprobe"


FFPROBE = _find_ffprobe()
ROOT = Path.cwd()
FRAMES = ROOT / "out" / "frames"
AUDIO = ROOT / "public" / "audio" / "mix.wav"
OUT = ROOT.parent / "download" / "boxer-10s.mp4"


def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode != 0:
        print("FALHOU:", " ".join(map(str, cmd)))
        print(r.stderr[-2000:])
        sys.exit(1)
    return r


def loudnorm_pass1() -> dict:
    """Mede a mixagem com loudnorm (1º passo) para o 2º passo linear."""
    r = run([FF, "-hide_banner", "-i", str(AUDIO), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"])
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, flags=re.S)
    if not m:
        print("não mediu loudnorm:", r.stderr[-800:])
        sys.exit(1)
    return json.loads(m.group(0))


def probe(path: Path) -> str:
    if not Path(FFPROBE).exists() and FFPROBE == "ffprobe":
        # sem ffprobe: usa o próprio ffmpeg para relatar streams
        r = subprocess.run([FF, "-hide_banner", "-i", str(path), "-f", "null", "-"], capture_output=True, text=True)
        return "\n".join(l for l in r.stderr.splitlines() if "Stream" in l or "Duration" in l)
    r = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels", "-of", "json", str(path)],
        capture_output=True,
        text=True,
    )
    return r.stdout


def main() -> None:
    files = sorted(FRAMES.glob("f*.png"))
    if len(files) != 300:
        sys.exit(f"esperava 300 frames, achei {len(files)} em {FRAMES}")
    OUT.parent.mkdir(parents=True, exist_ok=True)

    meas = loudnorm_pass1()
    af = (
        f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={meas['input_i']}:measured_TP={meas['input_tp']}:"
        f"measured_LRA={meas['input_lra']}:measured_thresh={meas['input_thresh']}:offset={meas['target_offset']}:linear=true"
    )
    cmd = [
        FF, "-y", "-v", "error", "-framerate", "30", "-i", str(FRAMES / "f%04d.png"), "-i", str(AUDIO),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-profile:v", "high", "-level", "4.1",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-af", af,
        "-shortest", "-movflags", "+faststart", str(OUT),
    ]
    print("renderizando MP4…")
    run(cmd)
    print("-> ", OUT)
    print(probe(OUT))


if __name__ == "__main__":
    main()
