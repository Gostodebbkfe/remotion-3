// Verificação numérica do movimento contínuo da câmera (sem renderizar).
//
// Uso:  node scripts/camera-motion-check.mjs
// Requer as dependências instaladas (usa o esbuild que vem com @remotion/bundler
// para executar o TypeScript do projeto em Node). Avalia cameraPoseAt() em todos
// os frames e falha (exit 1) se:
//  - algum enquadramento autorado deixar de ser atingido nas suas chaves;
//  - a câmera ficar praticamente parada por >= 12 frames seguidos;
//  - houver salto de velocidade (aceleração) alto demais ou salto angular;
//  - qualquer pose resultar em NaN/Infinity.
//
// Limiares calibrados contra a implementação original (picos de aceleração de
// ~0,47 u/frame² numa fronteira "linear" e parada de ~77 frames na cena 6).
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeFileSync } from "node:fs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = mkdtempSync(path.join(tmpdir(), "camera-check-"));
const entry = path.join(tmp, "entry.ts");
const bundle = path.join(tmp, "bundle.cjs");
writeFileSync(
  entry,
  `export { cameraPoseAt, CAMERA_KEYS, sphericalToPosition } from ${JSON.stringify(path.join(root, "src/components/CameraController.tsx"))};\n`,
);
execFileSync(path.join(root, "node_modules/.bin/esbuild"), [
  entry,
  "--bundle",
  "--platform=node",
  "--format=cjs",
  `--outfile=${bundle}`,
  "--log-level=warning",
  "--loader:.woff=file",
  "--loader:.woff2=file",
  "--loader:.css=empty",
]);

const { cameraPoseAt, CAMERA_KEYS, sphericalToPosition } = createRequire(import.meta.url)(bundle);

const FRAMES = 1350;
const isFinitePose = (p) => [...p.position, ...p.target, p.fov].every(Number.isFinite);
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const poses = [];
for (let f = 0; f < FRAMES; f++) poses.push(cameraPoseAt(f));

const failures = [];

// 1) poses finitas
if (!poses.every(isFinitePose)) failures.push("pose não-finita em algum frame");

// 2) passagem pelas chaves autoradas (tolerância só para a deriva senoidal)
let maxKeyPosDev = 0;
let maxKeyTgtDev = 0;
for (const key of CAMERA_KEYS) {
  if (key.frame >= FRAMES) continue;
  const authored = sphericalToPosition(key.target, key.distance, key.azimuth, key.elevation);
  const pose = poses[key.frame];
  maxKeyPosDev = Math.max(maxKeyPosDev, (dist3(pose.position, authored) / key.distance) * 100);
  maxKeyTgtDev = Math.max(maxKeyTgtDev, dist3(pose.target, key.target));
}
if (maxKeyPosDev > 2.5) failures.push(`desvio de posição nas chaves: ${maxKeyPosDev.toFixed(2)}% > 2,5%`);
if (maxKeyTgtDev > 0.01) failures.push(`desvio de alvo nas chaves: ${maxKeyTgtDev.toFixed(3)} > 0,01`);

// 3) pausas: velocidade da posição E do alvo abaixo do limiar por >= 12 frames
const SLOW = 0.004;
const runs = [];
let runStart = null;
for (let f = 0; f < FRAMES - 1; f++) {
  const slow = dist3(poses[f + 1].position, poses[f].position) < SLOW && dist3(poses[f + 1].target, poses[f].target) < SLOW;
  if (slow && runStart === null) runStart = f;
  if (!slow && runStart !== null) {
    if (f - runStart >= 12) runs.push([runStart, f - runStart]);
    runStart = null;
  }
}
if (runStart !== null && FRAMES - 1 - runStart >= 12) runs.push([runStart, FRAMES - 1 - runStart]);
if (runs.length > 0) failures.push(`pausas >= 12 frames: ${JSON.stringify(runs)}`);

// 4) aceleração máxima (saltos de velocidade) e continuidade angular
let maxAccel = 0;
let maxAccelFrame = -1;
let maxAzStep = 0;
const azimuthAt = (p) => Math.atan2(p.position[0] - p.target[0], p.position[2] - p.target[2]);
for (let f = 0; f < FRAMES - 2; f++) {
  const a = dist3(
    [poses[f + 2].position[0] - 2 * poses[f + 1].position[0] + poses[f].position[0], poses[f + 2].position[1] - 2 * poses[f + 1].position[1] + poses[f].position[1], poses[f + 2].position[2] - 2 * poses[f + 1].position[2] + poses[f].position[2]],
    [0, 0, 0],
  );
  if (a > maxAccel) {
    maxAccel = a;
    maxAccelFrame = f + 1;
  }
  let dAz = Math.abs(azimuthAt(poses[f + 1]) - azimuthAt(poses[f]));
  if (dAz > Math.PI) dAz = Math.PI * 2 - dAz;
  maxAzStep = Math.max(maxAzStep, dAz);
}
if (maxAccel > 0.25) failures.push(`aceleração máxima ${maxAccel.toFixed(3)} u/f² @f${maxAccelFrame} > 0,25`);
if (maxAzStep > 0.05) failures.push(`salto angular por frame ${maxAzStep.toFixed(4)} rad > 0,05`);

// 5) fronteiras de cena: velocidade logo antes/depois (sem solavanco)
const boundaries = [123, 273, 445, 593, 775, 991, 1193];
const boundaryReport = boundaries.map((b) => {
  const before = dist3(poses[b - 1].position, poses[b - 2].position);
  const after = dist3(poses[b + 1].position, poses[b].position);
  return `f${b}: ${before.toFixed(3)} → ${after.toFixed(3)} u/f`;
});

console.log("Verificação do movimento de câmera — PocoArtesiano (1350 frames)");
console.log(`chaves globais deduplicadas: ${CAMERA_KEYS.length}`);
console.log(`desvio máx. de posição nas chaves (deriva): ${maxKeyPosDev.toFixed(2)}% da distância`);
console.log(`desvio máx. de alvo nas chaves: ${maxKeyTgtDev.toFixed(4)} u`);
console.log(`pausas >= 12f abaixo de ${SLOW} u/f: ${runs.length === 0 ? "nenhuma" : JSON.stringify(runs)}`);
console.log(`aceleração máx.: ${maxAccel.toFixed(4)} u/f² @f${maxAccelFrame} (original: ~0,47)`);
console.log(`salto angular máx./frame: ${maxAzStep.toFixed(4)} rad`);
console.log(`velocidade nas fronteiras de cena:\n  ${boundaryReport.join("\n  ")}`);

if (failures.length > 0) {
  console.log("\nFALHOU:");
  for (const f of failures) console.log(` - ${f}`);
  process.exit(1);
}
console.log("\nOK: câmera contínua, sem pausas nem saltos, enquadramentos preservados.");
