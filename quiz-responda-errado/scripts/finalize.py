"""Normaliza um arquivo de áudio para o padrão de entrega (2 passes de loudnorm).

Uso:
    python scripts/finalize.py out/mix.wav out/audio_master.wav
"""

import json
import subprocess
import sys

import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()


def run(args):
    return subprocess.run([FF, "-hide_banner", *args], capture_output=True, text=True)


def main(src, dst):
    p1 = run([
        "-i", src, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
        "-f", "null", "-",
    ])
    blob = p1.stderr[p1.stderr.rfind("{") : p1.stderr.rfind("}") + 1]
    m = json.loads(blob)
    print("medido:", {k: m[k] for k in ("input_i", "input_tp", "input_lra", "input_thresh")})
    af = (
        "loudnorm=I=-14:TP=-1.5:LRA=11"
        f":measured_I={m['input_i']}:measured_TP={m['input_tp']}"
        f":measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:linear=true"
    )
    p2 = run(["-i", src, "-af", af, "-ar", "48000", "-y", dst])
    if p2.returncode != 0:
        print(p2.stderr[-2000:])
        sys.exit(1)
    print("ok", dst)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
