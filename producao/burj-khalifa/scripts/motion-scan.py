#!/usr/bin/env python3
"""Varre movimento quadro a quadro: trechos visualmente mortos e saltos bruscos.
uso: motion-scan.py MP4 [dead_thresh] [pop_thresh]"""
import subprocess, sys
import numpy as np

mp4 = sys.argv[1]
DEAD = float(sys.argv[2]) if len(sys.argv) > 2 else 0.7   # média |diff| abaixo disso = quadro parado
POP = float(sys.argv[3]) if len(sys.argv) > 3 else 26.0  # acima disso = salto/pop
W, H = 54, 96
raw = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", mp4, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"],
    capture_output=True, check=True).stdout
n = len(raw) // (W * H)
fr = np.frombuffer(raw[: n * W * H], dtype=np.uint8).reshape(n, H, W).astype(np.float32)
d = np.abs(fr[1:] - fr[:-1]).mean(axis=(1, 2))  # d[i] = diff i -> i+1

# trechos mortos: >= 45 quadros consecutivos (1.5 s) quase parados
run, dead = 0, []
for i, v in enumerate(d):
    run = run + 1 if v < DEAD else 0
    if run == 45:
        dead.append((i - 44, i + 1))
print(f"quadros: {n} · média diff {d.mean():.2f}")
print("trechos >=1.5s quase parados:", [(a, b, round(float(d[a:b].mean()), 2)) for a, b in dead] or "nenhum")
pops = [(i + 1, round(float(v), 1)) for i, v in enumerate(d) if v > POP]
print("saltos >thresh:", pops or "nenhum")
