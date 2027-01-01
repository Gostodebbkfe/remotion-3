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

def cap_start(sec, txt, off=0.0):
    for c in data["caps"]:
        if c["section"] == sec and txt in c["text"]:
            return c["start"] + off
    return SECS[sec]

# Eventos por verso (cap_start sincroniza com as legendas)
# Abertura: aluguel grátis, boing da gravidade de folga e batida na parede
add_at(cap_start(0, 'aluguel', 0.1), tone_glide(0.14, 700, 1050, 0.3, tau=0.06))
add_at(cap_start(0, 'tirou folga'), noise_whoosh(0.7, 0.4))
add_at(cap_start(0, 'tirou folga', 0.15), tone_glide(0.55, 200, 680, 0.5, tau=0.16))
add_at(cap_start(0, 'sem volta', 1.05), tone_glide(0.3, 140, 60, 0.6, tau=0.08))
add_at(cap_start(0, 'O problema', 0.15), tone_glide(0.18, 500, 340, 0.2, tau=0.07))
add_at(cap_start(0, 'passo em falso', 0.05), noise_whoosh(0.55, 0.35))
add_at(cap_start(0, 'passo em falso', 1.1), tone_glide(0.16, 320, 85, 0.5, tau=0.08))
# Flutuando: plinks dos itens, whoosh da travessia e pop da lágrima
add_at(cap_start(1, 'Tudo flutua', 0.15), noise_whoosh(4.5, 0.2))
add_at(cap_start(1, 'a comida, a chave', 0.15), tone_glide(0.12, 1100, 800, 0.2, tau=0.05))
add_at(cap_start(1, 'a comida, a chave', 0.75), tone_glide(0.12, 900, 650, 0.18, tau=0.05))
add_at(cap_start(1, 'água do café'), tone_glide(0.3, 300, 540, 0.22, tau=0.1))
add_at(cap_start(1, 'no meio da sala'), noise_whoosh(0.9, 0.45))
add_at(cap_start(1, 'lágrima gruda'), tone_glide(0.14, 900, 480, 0.22, tau=0.05))
add_at(cap_start(1, 'te olhando'), tone_glide(0.2, 520, 760, 0.16, tau=0.08))
add_at(cap_start(1, 'Chorar', 0.05), noise_whoosh(0.3, 0.24))
# Comida: apertos, fuga do jantar
add_at(cap_start(2, 'pacotinho'), noise_whoosh(0.3, 0.3))
add_at(cap_start(2, 'apertou', 0.1), tone_glide(0.35, 950, 420, 0.26, tau=0.1))
add_at(cap_start(2, 'apertou', 0.85), tone_glide(0.28, 880, 400, 0.22, tau=0.09))
add_at(cap_start(2, 'sai voando'), noise_whoosh(0.7, 0.5))
add_at(cap_start(2, 'nunca volta'), tone_glide(0.55, 420, 110, 0.3, tau=0.18))
add_at(cap_start(2, 'Garfo', 0.1), tone_glide(0.14, 1800, 1350, 0.2, tau=0.05))
add_at(cap_start(2, 'Garfo', 0.6), tone_glide(0.3, 850, 280, 0.16, tau=0.1))
add_at(cap_start(2, 'prenda', 0.3), tone_glide(0.08, 320, 170, 0.3, tau=0.03, square=True))
add_at(cap_start(2, 'nunca volta', 0.45), tone_glide(0.4, 300, 125, 0.2, tau=0.14))
# Dia curto: sininhos dos nasceres do sol, zíper e ninar
for _i in range(5):
    add_at(cap_start(3, '16 nasceres', 0.15 + _i * 0.42), tone_glide(0.18, 1150 + _i * 160, 1400 + _i * 160, 0.14, tau=0.07))
add_at(cap_start(3, 'Saco de dormir'), noise_whoosh(0.3, 0.3))
add_at(cap_start(3, 'Saco de dormir', 0.05), tone_glide(0.22, 850, 380, 0.2, tau=0.06, square=True))
add_at(cap_start(3, 'morcego'), tone_glide(0.4, 660, 520, 0.18, tau=0.15))
add_at(cap_start(3, 'morcego', 0.45), tone_glide(0.5, 587, 440, 0.16, tau=0.18))
add_at(cap_start(3, 'Dormir?', 0.1), tone_glide(0.5, 520, 230, 0.2, tau=0.16))
add_at(cap_start(3, 'Dormir?', 0.25), noise_whoosh(1.6, 0.24))
add_at(cap_start(3, 'morcego', 0.05), tone_glide(0.09, 2400, 1850, 0.14, tau=0.03))
add_at(cap_start(3, 'morcego', 0.3), tone_glide(0.09, 2600, 2050, 0.14, tau=0.03))
add_at(cap_start(3, 'morcego', 0.1), noise_whoosh(0.5, 0.1))
# Banho de lenço: esfregadas, tanque enchendo, café reciclado
for _off in (0.1, 0.55, 1.0):
    add_at(cap_start(4, 'lenço', _off), noise_whoosh(0.14, 0.28 * (_off + 0.4)))
_bt = cap_start(4, 'reciclada')
_bi = 0
while _bt < cap_start(4, 'ontem era café'):
    add_at(_bt, tone_glide(0.07, 480 + ((_bi * 137) % 420), 700 + ((_bi * 137) % 420), 0.06, tau=0.03))
    _bt += 0.33; _bi += 1
add_at(cap_start(4, 'café de novo', 0.3), tone_glide(0.35, 950, 420, 0.26, tau=0.1))
add_at(cap_start(4, 'nota dez'), tone_glide(0.16, 1250, 900, 0.2, tau=0.05))
add_at(cap_start(4, 'Nem pensar', 0.08), tone_glide(0.22, 165, 150, 0.26, tau=0.08, square=True))
add_at(cap_start(4, 'ontem era café', 0.15), noise_whoosh(0.18, 0.28))
add_at(cap_start(4, 'ontem era café', 0.45), tone_glide(0.2, 300, 175, 0.18, tau=0.07))
add_at(cap_start(4, 'café de novo', 0.02), noise_whoosh(0.3, 0.26))
add_at(cap_start(4, 'nota dez', 0.12), tone_glide(0.16, 1568, 1568, 0.16, tau=0.06))
add_at(cap_start(4, 'nota dez', 0.28), tone_glide(0.2, 2093, 2093, 0.16, tau=0.08))
# Janela/ Terra: brilho e rangidos do exercício
add_at(cap_start(5, 'janela'), tone_glide(0.35, 900, 1450, 0.2, tau=0.1))
add_at(cap_start(5, '16 vezes', 0.05), noise_whoosh(0.6, 0.28))
add_at(cap_start(5, 'gelatina', 0.05), tone_glide(0.16, 480, 300, 0.24, tau=0.06))
add_at(cap_start(5, 'gelatina', 0.22), tone_glide(0.16, 300, 480, 0.22, tau=0.06))
add_at(cap_start(5, 'gelatina', 0.39), tone_glide(0.16, 480, 320, 0.2, tau=0.06))
_et = cap_start(5, 'duas horas')
_alt = False
while _et < cap_start(5, 'flutuando amarrado') + 1.9:
    add_at(_et, tone_glide(0.06, 620 if _alt else 500, 720 if _alt else 580, 0.07, tau=0.02))
    _alt = not _alt
    _et += 0.42
# Passeio espacial: bipes de rádio, deriva e enjoo
for _off in (0.1, 0.5, 0.9):
    add_at(cap_start(6, 'Capacete', _off), tone_glide(0.09, 1500, 1500, 0.12, tau=0.03, square=True))
add_at(cap_start(6, 'Capacete', 0.02), tone_glide(0.12, 280, 880, 0.32, tau=0.04))
add_at(cap_start(6, 'sair lá fora', 0.05), noise_whoosh(0.9, 0.4))
add_at(cap_start(6, 'sair lá fora', 0.3), tone_glide(0.7, 900, 300, 0.18, tau=0.2))
_ct = cap_start(6, 'friozinho', 0.08)
for _i in range(9):
    add_at(_ct + _i * 0.07, tone_glide(0.03, 2200, 1750, 0.09, tau=0.012, square=True))
add_at(cap_start(6, 'corda no corpo'), noise_whoosh(0.6, 0.4))
add_at(cap_start(6, 'friozinho'), tone_glide(0.3, 500, 300, 0.2, tau=0.1))
add_at(cap_start(6, 'Comenta'), tone_glide(0.5, 880, 880, 0.28, tau=0.18))
add_at(cap_start(6, 'enjoo'), tone_glide(0.5, 320, 170, 0.3, tau=0.2))
add_at(cap_start(6, 'enjoo', 0.3), tone_glide(0.4, 260, 140, 0.22, tau=0.16))

def write_wav(path, buf):
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(array.array("h", [int(max(-1.0, min(1.0, v)) * 32767) for v in buf]).tobytes())

write_wav(ROOT / "video/public/audio/music.wav", music)
write_wav(ROOT / "video/public/audio/sfx.wav", sfx)
print("music/sfx ok:", round(N / SR, 2), "s cada")
