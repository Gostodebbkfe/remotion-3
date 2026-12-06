// Narração local com eSpeak-NG (WASM, npm "espeak-ng") — substitui o edge-tts
// do roteiro quando o host do edge (speech.platform.bing.com) está inacessível.
// Gera public/audio/vo/sX.wav + scripts/out/vo-timings.json no mesmo formato
// que scripts/voiceover.py (edge) produz, para scripts/prepare_vo.py funcionar
// sem mudanças (ele lê sX.mp3; este script deixa um mp3 via ffmpeg ao final).
// Tempos por palavra: proporcionais ao tamanho das palavras (números lidos
// por extenso têm peso manual) sobre a duração real do áudio.
//
// Uso (na raiz do projeto):  node scripts/voiceover_espeak.mjs [wpm]   (padrão 165)
import ESpeakNg from "espeak-ng";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const WPM = process.argv[2] ?? "165";
const lines = JSON.parse(readFileSync(join(ROOT, "scripts/narration.json"), "utf-8"));
const VO_DIR = join(ROOT, "public/audio/vo");
mkdirSync(VO_DIR, { recursive: true });
mkdirSync(join(ROOT, "scripts/out"), { recursive: true });

// Pesos manuais: como o número é lido por extenso pelo sintetizador.
const NUM_WEIGHT = { "2.430": 13, "1450": 11, "1911": 10, "1983": 13 };
const weight = (word) => {
  const clean = word.replace(/[^\p{L}\p{N}]/gu, "");
  if (NUM_WEIGHT[clean] !== undefined) return NUM_WEIGHT[clean];
  return Math.max(2, clean.length) + 1.5;
};

const timings = { lines: {} };
let total = 0;

for (const [key, text] of Object.entries(lines)) {
  const mod = await ESpeakNg({
    arguments: ["-v", "pt-br", "-s", String(WPM), "-a", "130", "-w", "line.wav", text],
  });
  const wav = mod.FS.readFile("line.wav");
  const wavPath = join(VO_DIR, `${key}.wav`);
  writeFileSync(wavPath, wav);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", wavPath, join(VO_DIR, `${key}.mp3`)]);
  const probe = spawnSync("ffmpeg", ["-i", wavPath], { encoding: "utf-8" }).stderr;
  const m = probe.match(/Duration: (\d+):(\d+):([\d.]+)/);
  const seconds = (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]);
  total += seconds;
  const tokens = text.split(/\s+/).filter((t) => t && t !== "—");
  const weights = tokens.map(weight);
  const wsum = weights.reduce((a, b) => a + b, 0);
  let t = 0;
  const words = tokens.map((tok, i) => {
    const dur = (seconds * weights[i]) / wsum;
    const w = { text: tok, start: +t.toFixed(3), end: +(t + dur).toFixed(3) };
    t += dur;
    return w;
  });
  timings.lines[key] = { text, seconds, words };
  console.log(`${key}: ${seconds.toFixed(2)}s`);
}

writeFileSync(join(ROOT, "scripts/out/vo-timings.json"), JSON.stringify(timings, null, 2), "utf-8");
console.log(`total de fala: ${total.toFixed(2)}s a ${WPM} wpm (alvo <= ~82s para caber em 90s com pausas)`);
