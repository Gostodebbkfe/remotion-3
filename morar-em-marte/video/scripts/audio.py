"""Monta master.wav e data.json (legendas + lip-sync) a partir dos blocos narrados."""
from pathlib import Path
import wave, array, json, math

ROOT = Path(__file__).resolve().parents[2]
SR = 24000
FPS = 30
F_SAMPLES = SR // FPS  # 800 amostras por frame

CAPTIONS = [
    ["E se você se mudasse", "para Marte?", "A boa notícia:", "o aluguel caiu muito.",
     "A ruim: o condomínio", "cobra oxigênio...", "e o vizinho mais próximo",
     "está a duzentos", "milhões de quilômetros."],
    ["Com só trinta e oito", "por cento da gravidade,", "qualquer passo",
     "vira pulo de canguru.", "Ótimo pra chegar", "rápido ao sofá...",
     "péssimo pra levantar.", "O Téo tentou ontem:", "ainda está no ar."],
    ["Um dia marciano dura", "vinte e quatro horas", "e trinta e sete minutos.",
     "Trinta e sete minutinhos", "extras todo dia!", "Parece presente...",
     "até o prazo vencer", "antes de você acordar."],
    ["Faz menos sessenta", "graus, e tempestades", "de poeira cobrem",
     "o planeta por semanas.", "Sair de casa não é", "dar uma volta:",
     "é virar biscoito", "marciano crocante.", "Com capacete, claro."],
    ["E o céu?", "O pôr do sol em Marte", "é azul, lindo...",
     "mas o ar é tão fino", "que a voz não se espalha.", "Briga com o vizinho?",
     "Só por mensagem.", "E com até vinte minutos", "de atraso."],
    ["No cardápio:", "comida em tubo,", "café por canudinho", "e banho...",
     "bem, água reciclada", "com orçamento apertado.", "E abrir a janela?",
     "Nem pensar: é vácuo."],
    ["No fim, dá pra morar", "em Marte sim.", "Só precisa aceitar",
     "academia obrigatória,", "poeira em todo lugar", "e vizinhos que demoram",
     "pra responder um oi.", "Você trocaria seu", "apartamento por esse?",
     "Conta nos comentários!"],
]

TITLES = [
    "MUDANÇA PARA MARTE", "38% DE GRAVIDADE", "DIA DE 24h37",
    "TEMPESTADE DE POEIRA", "PÔR DO SOL AZUL", "ROTINA EM TUBO", "VOCÊ ACEITARIA?"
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

# Energia por frame para lip-sync do Téo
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
