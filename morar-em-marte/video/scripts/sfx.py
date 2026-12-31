"""Sintetiza music.wav (trilha leve) e sfx.wav (efeitos de comédia) sincronizados às seções."""
from pathlib import Path
import wave, array, json, math, random

ROOT = Path(__file__).resolve().parents[2]
SR = 24000
data = json.loads((ROOT / "video/src/data.json").read_text(encoding="utf-8"))
FRAMES = data["frames"]
N = FRAMES * (SR // 30)
SECS = [f / 30 for f in data["sections"]]
random.seed(42)
sin = math.sin

def freq(midi): return 440.0 * (2 ** ((midi - 69) / 12))

# ---------------- MÚSICA (loop C - Am - F - G, marimba + baixo + pad suave) ----------------
music = [0.0] * N
BPM = 116
EIGHTH = 60 / BPM / 2
CHORDS = [48, 45, 41, 43]
TRIADS = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
MELODY = [
    72,76,79,76, 81,79,76,74,
    69,72,76,72, 74,72,69,67,
    69,72,77,72, 79,77,72,74,
    71,74,79,74, 76,74,71,74,
]
total_eighths = int(N / SR / EIGHTH) + 1
for i in range(total_eighths):
    t0 = i * EIGHTH
    idx = int(t0 * SR)
    if idx >= N: break
    bar = (i // 8) % 4
    note = MELODY[i % 32]
    if note:
        f = freq(note)
        dur = int(0.26 * SR)
        for j in range(dur):
            if idx + j >= N: break
            t = j / SR
            music[idx + j] += (sin(2 * math.pi * f * t) * math.exp(-t / 0.09) * 0.42
                               + sin(4 * math.pi * f * t) * math.exp(-t / 0.05) * 0.15)
    if i % 2 == 0:  # baixo nos tempos
        f = freq(CHORDS[bar])
        dur = int(0.4 * SR)
        for j in range(dur):
            if idx + j >= N: break
            t = j / SR
            music[idx + j] += sin(2 * math.pi * f * t) * math.exp(-t / 0.22) * 0.3
    if i % 8 == 0:  # pad do compasso
        dur = int(8 * EIGHTH * SR)
        for m in TRIADS[bar]:
            f = freq(m)
            for j in range(dur):
                if idx + j >= N: break
                t = j / SR
                env = min(1.0, t / 0.35) * min(1.0, (8 * EIGHTH - t) / 0.35)
                music[idx + j] += sin(2 * math.pi * f * t) * env * 0.045
for i in range(N):  # fades + teto de ganho
    t = i / SR
    g = min(1.0, t / 0.8) * min(1.0, max(0.0, (N / SR - t) / 1.5))
    music[i] = max(-0.85, min(0.85, music[i] * g * 0.8))

# ---------------- SFX ----------------
sfx = [0.0] * N

def add_at(start_s, samples):
    idx = int(start_s * SR)
    for j, v in enumerate(samples):
        if 0 <= idx + j < N:
            sfx[idx + j] += v

def tone_glide(dur, f0, f1, gain, tau=None, square=False):
    n = int(dur * SR)
    out = [0.0] * n
    phase = 0.0
    for j in range(n):
        t = j / SR
        f = f0 + (f1 - f0) * (j / max(1, n - 1))
        phase += 2 * math.pi * f / SR
        v = 1.0 if (square and (phase % (2 * math.pi)) < math.pi) else sin(phase)
        if square and (phase % (2 * math.pi)) >= math.pi: v = -1.0
        env = math.exp(-t / tau) if tau else (1 - j / n)
        out[j] = v * env * gain
    return out

def noise_whoosh(dur, gain):
    n = int(dur * SR)
    out = [0.0] * n
    lp = 0.0
    for j in range(n):
        a = 0.02 + 0.3 * sin(math.pi * j / n) ** 2
        lp += a * (random.uniform(-1, 1) - lp)
        out[j] = lp * sin(math.pi * j / n) * gain * 2.2
    return out

def wind(t0, t1, gain):
    i0, i1 = int(t0 * SR), min(N, int(t1 * SR))
    lp = 0.0
    for j in range(i0, i1):
        t = (j - i0) / SR
        lp += 0.035 * (random.uniform(-1, 1) - lp)
        env = min(1.0, t / 0.6) * min(1.0, max(0.0, (t1 - t0 - t) / 0.8))
        gust = 0.65 + 0.35 * sin(t * 1.7)
        sfx[j] += lp * env * gust * gain * 3.0

S0, S1, S2, S3, S4, S5, S6 = SECS
add_at(S0 + 2.2, tone_glide(0.14, 620, 300, 0.35, tau=0.05))                    # pop troca de expressão
for k in range(5):                                                              # voo geladeira <-> sofá
    add_at(S1 + 0.15 + k * 2.5, noise_whoosh(0.85, 0.5))
for k, g in [(2.5, 0.6), (7.5, 0.6)]:                                           # pouso no sofá
    add_at(S1 + k, tone_glide(0.5, 340, 80, g, tau=0.16))
for k in [5.0, 10.0]:                                                           # pouso na geladeira
    add_at(S1 + k, tone_glide(0.4, 220, 65, 0.38, tau=0.13))
t = S2 + 0.5                                                                    # tic-tac do relógio
alt = False
while t < S3 - 0.3:
    add_at(t, tone_glide(0.05, 950 if alt else 720, 800 if alt else 620, 0.06, tau=0.02))
    alt = not alt
    t += 0.5
wind(S3 - 0.1, S4 + 0.1, 0.5)                                                   # tempestade
add_at(S3 + 4.0, noise_whoosh(0.7, 0.3))
add_at(S4 + 2.0, tone_glide(0.14, 640, 260, 0.5, tau=0.05))                     # OI?
add_at(S4 + 5.5, tone_glide(0.14, 480, 220, 0.4, tau=0.05))                     # ...
add_at(S4 + 9.5, tone_glide(0.5, 987, 987, 0.3, tau=0.18))                      # oi! (ding)
add_at(S4 + 9.5, tone_glide(0.14, 700, 300, 0.45, tau=0.05))
add_at(S5 + 0.4, tone_glide(0.16, 520, 240, 0.3, tau=0.06))                     # janela com X
add_at(S6 + 6.5, tone_glide(0.5, 880, 880, 0.28, tau=0.18))                     # CTA
last_cap = max(c["start"] for c in data["caps"] if c["section"] == 6)
add_at(last_cap + 0.05, tone_glide(0.45, 132, 118, 0.16, tau=0.3, square=True))  # sinal falhando

def write_wav(path, buf):
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(array.array("h", [int(max(-1.0, min(1.0, v)) * 32767) for v in buf]).tobytes())

write_wav(ROOT / "video/public/audio/music.wav", music)
write_wav(ROOT / "video/public/audio/sfx.wav", sfx)
print("music/sfx ok:", round(N / SR, 2), "s cada")
