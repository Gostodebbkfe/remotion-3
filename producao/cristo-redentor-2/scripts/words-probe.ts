// Depuração: frame GLOBAL de cada palavra das falas pedidas (um argumento por vez: s2 s3 ...).
import { scenes } from "../src/data/scenes";
import { wordLocal } from "../src/utils/timing";
import * as N from "../scripts/narration.json";
const keys = process.argv.slice(2);
for (const k of keys) {
  const sc = scenes.find((s) => s.voKey === k)!;
  const words = ((N as Record<string, string>)[k]).split(" ");
  console.log(`${k}: scene ${sc.id} start ${sc.startFrame}; ` + words.map((w, i) => `${i}:${w}@${sc.startFrame + wordLocal(k, i)}`).join(" "));
}
