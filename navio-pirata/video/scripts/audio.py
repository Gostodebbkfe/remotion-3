"""Monta master.wav e data.json (legendas + lip-sync) a partir dos blocos narrados."""
from pathlib import Path
import wave, array, json, math

ROOT = Path(__file__).resolve().parents[2]
SR = 24000
FPS = 30
F_SAMPLES = SR // FPS  # 800 amostras por frame

CAPTIONS = [
    ["Quer morar num navio pirata?", "Seu quarto é este navio,",
     "e seu vizinho é o mar!", "O problema é outro:",
     "a gravidade aqui balança,", "e o chão resolve fugir."],
    ["Tudo balança aqui em cima:", "a caneca, a lamparina,",
     "e você, no meio do convés.", "Andar reto? Nem pensar:",
     "o chão vira ladeira,", "e você vira escorrega."],
    ["Comida de pirata",
     "é porco salgado e biscoito duro:",
     "bateu, quebrou o dente.", "Garfo? Não precisa.",
     "E prenda bem a sua caneca,", "senão ela sai navegando",
     "e o almoço nunca volta."],
    ["Dormir? Rede amarrada", "entre dois mastros,",
     "balançando igual bercinho.", "Acordou no meio da noite?",
     "É só o navio virando,", "e você rolando junto."],
    ["Banho? Nem pensar:", "balde de água do mar e fé.",
     "A água é do mar mesmo:", "hoje lava o rosto...",
     "amanhã lava de novo.", "Salgada, mas limpa.",
     "Marinheiro nota dez."],
    ["Mas quando o céu escurece...", "vem a tormenta:",
     "onda maior que o navio!", "E pra não virar marinheiro de molho,",
     "amarrado no mastro,", "segurando o chapéu."],
    ["E achar um tesouro?", "Mapa, pá e um X no chão...",
     "Cavar, achar o baú,", "e você trocaria seu AP",
     "por um quarto balançante?", "Comenta aí...",
     "se a tormenta deixar."],
]

TITLES = [
    "MUDANÇA PRA NAVIO", "TUDO BALANÇA", "COMER DE MÃO",
    "DORMIR NA REDE", "BANHO DE MARÉ", "TORMENTA!", "TESOURO À VISTA"
]

def read_wav(path):
    with wave.open(str(path), "rb") as w:
        assert w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2
        a = array.array("h")
        a.frombytes(w.readframes(w.getnframes()))
    return [x / 32768.0 for x in a]

INTRO = 15   # 0.5s
GAP = 6      # 0.2s
TAIL = 18    # 0.6s

clips = [read_wav(ROOT / "audio" / f"0{i+1}.wav") for i in range(7)]
starts = []
lengths = []
cursor = INTRO
for i, clip in enumerate(clips):
    starts.append(cursor)
    lengths.append(math.ceil(len(clip) / F_SAMPLES))
    cursor += lengths[-1] + (GAP if i < 6 else 0)
total_frames = cursor + TAIL
master = [0.0] * (total_frames * F_SAMPLES)
for i, clip in enumerate(clips):
    off = starts[i] * F_SAMPLES
    for j, v in enumerate(clip):
        master[off + j] = v

# Energia por frame (mantida no data.json; o Téo NÃO narra mais — fica só para referência)
speech = [round(float(min(1.0, max(0.0, (math.sqrt(sum(v*v for v in master[f*F_SAMPLES:(f+1)*F_SAMPLES]) / F_SAMPLES) - 0.014) * 6.2))), 3)
          for f in range(total_frames)]

# Legendas alinhadas por peso de caracteres com refinamento em mínimos de energia
caps = []
for s, (clip, lines) in enumerate(zip(clips, CAPTIONS)):
    dur = len(clip) / SR
    energy = [math.sqrt(sum(v*v for v in clip[j:j+480]) / 480) for j in range(0, len(clip), 480)]
    weights = [sum(c.isalnum() for c in line) + 3 for line in lines]
    total_w = sum(weights)
    bounds = [0.0]
    acc = 0
    for w in weights[:-1]:
        acc += w
        target = dur * acc / total_w
        lo = max(int((target - 0.28) * 50), int(bounds[-1] * 50) + 10)
        hi = min(len(energy) - 1, int((target + 0.28) * 50))
        bounds.append(min(range(lo, hi), key=lambda k: energy[k]) / 50 if hi > lo else max(target, bounds[-1] + 0.22))
    bounds.append(dur - 0.03)
    for j, line in enumerate(lines):
        t0 = starts[s] / FPS + bounds[j]
        t1 = starts[s] / FPS + bounds[j+1] - 0.02
        caps.append({"start": round(t0, 3), "end": round(t1, 3), "text": line, "section": s})

data = {
    "caps": caps,
    "sections": starts,
    "lengths": lengths,
    "titles": TITLES,
    "frames": total_frames,
    "speech": speech,
}
out = ROOT / "video/public/audio/master.wav"
with wave.open(str(out), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(array.array("h", [int(max(-1.0, min(1.0, v)) * 32767) for v in master]).tobytes())
(ROOT / "video/src/data.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print("duration", round(total_frames / FPS, 2), "s /", total_frames, "frames")
for i, (st, ln) in enumerate(zip(starts, lengths)):
    print(f"section {i+1}: frame {st}..{st+ln} ({ln/FPS:.2f}s) {TITLES[i]}")
