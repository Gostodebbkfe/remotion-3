"""Monta master.wav e data.json (legendas + lip-sync) a partir dos blocos narrados."""
from pathlib import Path
import wave, array, json, math

ROOT = Path(__file__).resolve().parents[2]
SR = 24000
FPS = 30
F_SAMPLES = SR // FPS  # 800 amostras por frame

CAPTIONS = [
    ["Quer morar no espaço?", "Na Estação Espacial,", "o aluguel é de graça!",
     "O problema é outro:", "a gravidade tirou folga!", "Aqui, um passo em falso",
     "vira voo... sem volta."],
    ["Tudo flutua aqui em cima:", "a comida, a chave,",
     "a água do café...", "e você, no meio da sala.",
     "Chorar aqui? Não rola:", "a lágrima gruda no olho",
     "e fica te olhando."],
    ["Comida de astronauta", "vem em pacotinho a vácuo:",
     "apertou, comeu.", "Garfo? Não precisa.",
     "E prenda bem o jantar,", "senão ele sai voando",
     "e o almoço nunca volta."],
    ["O dia lá em cima", "dura só 90 minutos:",
     "16 nasceres do sol por dia!", "Dormir? Saco de dormir",
     "preso na parede,", "flutuando de pé,",
     "igual morcego."],
    ["Banho? Nem pensar:", "lenço umedecido e fé.",
     "A água daqui é reciclada:", "ontem era café...",
     "hoje é café de novo.", "Reciclagem nota dez."],
    ["Mas olha aquela janela...", "A Terra inteira passando",
     "lá embaixo, 16 vezes por dia.", "E pra não virar gelatina,",
     "duas horas de exercício", "flutuando amarrado."],
    ["E sair lá fora?", "Capacete, corda no corpo",
     "e um friozinho na barriga.", "Você trocaria seu AP",
     "por um quarto flutuante?", "Comenta aí...",
     "se o enjoo deixar."],
]

TITLES = [
    "MUDANÇA PRO ESPAÇO", "TUDO FLUTUA", "SEM GARFO",
    "16 PÔRES DO SOL", "BANHO DE LENÇO", "QUE VISTA!", "LÁ FORA"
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
