import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const vo = JSON.parse(readFileSync(path.join(root, "src/data/vo.json"), "utf8"));
const keys = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12"];
const gaps = [1.05, 0.95, 1.05, 0.95, 1.05, 0.95, 1.05, 0.95, 1.05, 1.05, 1.0];
const fps = 30;
const lead = 0.3;
const firstVo = 0.45;
const starts = [];
let t = firstVo;
for (let i = 0; i < keys.length; i += 1) {
  starts.push(i === 0 ? 0 : Math.round((t - lead) * fps));
  t += vo[keys[i]].seconds + (gaps[i] ?? 0);
}
const total = 90 * fps;
const ends = [...starts.slice(1), total];
const frames = new Set([0, total - 1]);
for (let i = 0; i < keys.length; i += 1) {
  const start = starts[i];
  const end = ends[i];
  const duration = end - start;
  for (const ratio of [0.15, 0.5, 0.85]) frames.add(Math.min(total - 1, start + Math.round(duration * ratio)));
  if (i > 0) {
    frames.add(Math.max(0, start - 2));
    frames.add(start);
    frames.add(Math.min(total - 1, start + 2));
  }
}
const ordered = [...frames].sort((a, b) => a - b);
mkdirSync(path.join(root, "out"), { recursive: true });
console.log("Capturando", ordered.length, "frames:", ordered.join(", "));
const stills = spawnSync(process.execPath, [path.join(root, "scripts/stills.mjs"), ...ordered.map(String)], { cwd: root, stdio: "inherit" });
if (stills.status !== 0) process.exit(stills.status ?? 1);
const names = ordered.map((f) => `f${String(f).padStart(4, "0")}`);
const sheet = spawnSync("python3", [path.join(root, "scripts/sheet.py"), path.join(root, "out/visual-review-contact.png"), ...names], { cwd: root, stdio: "inherit" });
if (sheet.status !== 0) process.exit(sheet.status ?? 1);
console.log("Contato visual:", path.join(root, "out/visual-review-contact.png"));
