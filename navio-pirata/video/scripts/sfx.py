"""Sintetiza music.wav (cantiga de marinheiro) e sfx.wav (efeitos por verso) sincronizados às seções."""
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

# ---------------- MÚSICA (loop Am - F - C - G, marimba + baixo + pad) ----------------
music = [0.0] * N
BPM = 124
EIGHTH = 60 / BPM / 2
CHORDS = [45, 41, 48, 43]
TRIADS = [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]]
MELODY = [
    69,72,76,72, 74,72,69,67,
    65,69,72,69, 71,69,67,64,
    69,72,76,79, 76,74,72,69,
    74,76,74,72, 69,64,67,69,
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
                env = min(1.0, t / 0.35) * min(1.0, max(0.0, (8 * EIGHTH - t) / 0.35))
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

def cap_start(sec, txt, off=0.0):
    for c in data["caps"]:
        if c["section"] == sec and txt in c["text"]:
            return c["start"] + off
    return SECS[sec]

def creaks(t0, t1, step=0.55, gain=0.10):
    t = t0
    k = 0
    while t < t1:
        add_at(t, tone_glide(0.16, 95 + (k % 3) * 22, 70 + (k % 3) * 14, gain, tau=0.06, square=True))
        t += step
        k += 1

# Abertura: sino do convés, brilho do mar, rangidos e escorregada
add_at(cap_start(0, 'navio pirata', 0.1), tone_glide(0.22, 1568, 1568, 0.18, tau=0.09))
add_at(cap_start(0, 'vizinho é o mar', 0.05), tone_glide(0.35, 900, 1450, 0.2, tau=0.1))
add_at(cap_start(0, 'vizinho é o mar', 0.3), noise_whoosh(0.5, 0.14))
add_at(cap_start(0, 'O problema', 0.15), tone_glide(0.18, 500, 340, 0.2, tau=0.07))
creaks(cap_start(0, 'gravidade aqui balança'), cap_start(0, 'chão resolve'), 0.5, 0.09)
add_at(cap_start(0, 'chão resolve', 0.05), noise_whoosh(0.85, 0.4))
add_at(cap_start(0, 'chão resolve', 1.05), tone_glide(0.16, 320, 85, 0.5, tau=0.08))
# Balanço geral: plinks, zigue-zague e a virada escorrega
add_at(cap_start(1, 'caneca', 0.1), tone_glide(0.12, 1100, 800, 0.2, tau=0.05))
add_at(cap_start(1, 'lamparina', 0.5), tone_glide(0.12, 1350, 1000, 0.18, tau=0.05))
add_at(cap_start(1, 'convés', 0.15), noise_whoosh(0.9, 0.35))
creaks(cap_start(1, 'Tudo balança'), cap_start(1, 'Andar reto'), 0.7, 0.06)
add_at(cap_start(1, 'Andar reto', 0.1), tone_glide(0.5, 620, 300, 0.22, tau=0.16))
add_at(cap_start(1, 'ladeira', 0.05), noise_whoosh(1.1, 0.4))
add_at(cap_start(1, 'escorrega', 0.1), tone_glide(0.55, 700, 180, 0.3, tau=0.18))
add_at(cap_start(1, 'escorrega', 0.95), tone_glide(0.15, 240, 80, 0.5, tau=0.07))
# Comida: batida no biscoito, trinca, garfo ao vento, caneca navegando
add_at(cap_start(2, 'porco salgado'), tone_glide(0.12, 880, 660, 0.18, tau=0.05))
add_at(cap_start(2, 'biscoito duro', 0.35), tone_glide(0.07, 190, 150, 0.32, tau=0.03, square=True))
for _off in (0.05, 0.22, 0.4):
    add_at(cap_start(2, 'quebrou o dente', _off), tone_glide(0.05, 2400, 1700, 0.16, tau=0.02, square=True))
add_at(cap_start(2, 'quebrou o dente', 0.3), tone_glide(0.45, 520, 210, 0.24, tau=0.15))
add_at(cap_start(2, 'Garfo', 0.1), tone_glide(0.14, 1800, 1350, 0.2, tau=0.05))
add_at(cap_start(2, 'Garfo', 0.45), noise_whoosh(0.45, 0.28))
add_at(cap_start(2, 'prenda bem', 0.3), tone_glide(0.08, 340, 180, 0.3, tau=0.03, square=True))
add_at(cap_start(2, 'sai navegando', 0.05), noise_whoosh(0.9, 0.45))
add_at(cap_start(2, 'nunca volta', 0.1), tone_glide(0.5, 430, 140, 0.28, tau=0.18))
add_at(cap_start(2, 'nunca volta', 0.5), tone_glide(0.3, 300, 150, 0.18, tau=0.12))
# Rede: rangidos, ninar e susto noturno
add_at(cap_start(3, 'Rede amarrada', 0.1), tone_glide(0.14, 300, 420, 0.16, tau=0.05, square=True))
add_at(cap_start(3, 'bercinho', 0.15), tone_glide(0.3, 660, 660, 0.16, tau=0.12))
add_at(cap_start(3, 'bercinho', 0.55), tone_glide(0.35, 880, 880, 0.14, tau=0.16))
add_at(cap_start(3, 'bercinho', 0.95), tone_glide(0.4, 660, 587, 0.14, tau=0.18))
add_at(cap_start(3, 'noite?', 0.1), tone_glide(0.16, 1500, 1100, 0.22, tau=0.05))
creaks(cap_start(3, 'navio virando'), cap_start(3, 'rolando junto', 0.9), 0.5, 0.1)
add_at(cap_start(3, 'rolando junto', 0.1), noise_whoosh(0.6, 0.35))
add_at(cap_start(3, 'rolando junto', 0.35), tone_glide(0.4, 300, 620, 0.2, tau=0.14))
# Banho: albedo de balde, goteiras, esfregadas e dentes batendo
add_at(cap_start(4, 'Nem pensar', 0.08), tone_glide(0.22, 165, 150, 0.26, tau=0.08, square=True))
add_at(cap_start(4, 'balde', 0.25), noise_whoosh(0.4, 0.32))
_dt = cap_start(4, 'água é do mar')
while _dt < cap_start(4, 'lava o rosto'):
    add_at(_dt, tone_glide(0.07, 1400, 1900, 0.07, tau=0.03))
    _dt += 0.34
for _off in (0.1, 0.05+0.55, 0.1+1.0):
    add_at(cap_start(4, 'lava o rosto', _off), noise_whoosh(0.16, 0.3))
add_at(cap_start(4, 'lava de novo', 0.15), noise_whoosh(0.5, 0.4))
add_at(cap_start(4, 'lava de novo', 0.3), tone_glide(0.25, 500, 900, 0.2, tau=0.09))
_ct = cap_start(4, 'Salgada', 0.08)
for _i in range(9):
    add_at(_ct + _i * 0.07, tone_glide(0.03, 2200, 1750, 0.09, tau=0.012, square=True))
for _off, _f in ((0.1, 1319), (0.28, 1568), (0.46, 2093)):
    add_at(cap_start(4, 'nota dez', _off), tone_glide(0.22, _f, _f, 0.16, tau=0.09))
wind(cap_start(4, 'Salgada', 0.2), cap_start(5, 'vem a tormenta'), 0.13)
# Tormenta: vento, chuva, onda gigante e chapéu voador
add_at(cap_start(5, 'escurece', 0.1), tone_glide(0.8, 95, 55, 0.3, tau=0.3))
add_at(cap_start(5, 'escurece', 0.7), noise_whoosh(0.55, 0.4))
wind(cap_start(5, 'vem a tormenta'), SECS[6] - 0.2, 0.34)
_rt = cap_start(5, 'vem a tormenta')
while _rt < cap_start(5, 'chapéu'):
    add_at(_rt, noise_whoosh(0.14, 0.07))
    _rt += 0.31
add_at(cap_start(5, 'onda maior', 0.05), noise_whoosh(1.3, 0.55))
add_at(cap_start(5, 'onda maior', 0.5), tone_glide(0.6, 300, 70, 0.45, tau=0.22))
for _off in (0.15, 0.45, 0.75):
    add_at(cap_start(5, 'molho', _off), noise_whoosh(0.18, 0.3))
add_at(cap_start(5, 'amarrado', 0.25), tone_glide(0.09, 700, 500, 0.2, tau=0.03, square=True))
add_at(cap_start(5, 'amarrado', 0.7), tone_glide(0.09, 800, 560, 0.18, tau=0.03, square=True))
for _i in range(4):
    add_at(cap_start(5, 'chapéu', 0.1 + _i * 0.16), noise_whoosh(0.11, 0.3))
# Tesouro: brilhos, cavada, baú e a última garoa
for _off, _f in ((0.05, 1568), (0.18, 2093), (0.31, 2637)):
    add_at(cap_start(6, 'tesouro', _off), tone_glide(0.2, _f, _f, 0.13, tau=0.08))
add_at(cap_start(6, 'Mapa', 0.1), noise_whoosh(0.25, 0.22))
_dg = cap_start(6, 'Cavar')
while _dg < cap_start(6, 'trocaria seu AP'):
    add_at(_dg, tone_glide(0.08, 150, 110, 0.3, tau=0.03, square=True))
    add_at(_dg + 0.2, noise_whoosh(0.1, 0.18))
    _dg += 0.52
add_at(cap_start(6, 'baú', 0.55), tone_glide(0.18, 220, 140, 0.35, tau=0.06, square=True))
for _off, _f in ((0.75, 2093), (0.9, 2637), (1.05, 3136)):
    add_at(cap_start(6, 'baú', _off), tone_glide(0.16, _f, _f, 0.13, tau=0.07))
add_at(cap_start(6, 'trocaria seu AP', 0.2), tone_glide(0.35, 587, 587, 0.16, tau=0.14))
add_at(cap_start(6, 'Comenta', 0.1), tone_glide(0.25, 1175, 1175, 0.2, tau=0.1))
wind(cap_start(6, 'tormenta deixar'), SECS[6] + 6, 0.16)
add_at(cap_start(6, 'tormenta deixar', 0.4), noise_whoosh(0.3, 0.3))

def write_wav(path, buf):
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(array.array("h", [int(max(-1.0, min(1.0, v)) * 32767) for v in buf]).tobytes())

write_wav(ROOT / "video/public/audio/music.wav", music)
write_wav(ROOT / "video/public/audio/sfx.wav", sfx)
print("music/sfx ok:", round(N / SR, 2), "s cada")
