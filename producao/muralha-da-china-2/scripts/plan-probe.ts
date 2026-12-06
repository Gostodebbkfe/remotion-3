// Sonda do plano com o timing REAL (vo.json): confere, por cena, trilhas (start<end, dentro da cena),
// chaves de câmera (estritamente crescentes, dentro da cena, contíguas entre cenas), badges e legendas.
// Uso: npx tsx scripts/plan-probe.ts
import { SCENE_FRAMES } from "../src/utils/timing";
import { scenes } from "../src/data/scenes";

let problems = 0;
const flag = (msg: string) => {
  problems += 1;
  console.log("  ✖ " + msg);
};

console.log(`cortes reais: ${SCENE_FRAMES.map((s) => s.from).join(" · ")} · 2700`);
SCENE_FRAMES.forEach((s, i) => console.log(`  s${i + 1} ${String(s.from).padStart(4)}–${String(s.from + s.durationInFrames).padEnd(4)} (${(s.durationInFrames / 30).toFixed(2)} s)`));

scenes.forEach((sc, i) => {
  const dur = sc.durationInFrames;
  console.log(`\n${sc.id} (${dur} f)`);
  if (sc.startFrame !== SCENE_FRAMES[i].from || dur !== SCENE_FRAMES[i].durationInFrames) flag("startFrame/duração divergem do timing");
  // trilhas
  const seen = new Map<string, number>();
  for (const a of sc.animations) {
    const s0 = a.startFrame, s1 = a.endFrame;
    if (!(s1 > s0)) flag(`trilha ${a.target} com start>=end (${s0},${s1})`);
    if (s0 < -6 || s1 > dur) flag(`trilha ${a.target} fora da cena (${s0},${s1}; duração ${dur})`);
    const prev = seen.get(a.target);
    if (prev !== undefined && s0 < prev) flag(`trilha ${a.target} sobreposta (${s0} < ${prev})`);
    seen.set(a.target, s1);
  }
  // câmera
  const keys = sc.camera.keys;
  keys.forEach((k, j) => {
    if (k.at < 0 || k.at > dur) flag(`chave de câmera ${j} fora da cena (${k.at}; duração ${dur})`);
    if (j > 0 && !(k.at > keys[j - 1].at)) flag(`chaves de câmera fora de ordem: [${keys.map((x) => x.at).join(", ")}]`);
  });
  if (i > 0) {
    const prevLast = scenes[i - 1].camera.keys[scenes[i - 1].camera.keys.length - 1];
    const first = keys[0];
    const same = prevLast.position.every((v, j) => Math.abs(v - first.position[j]) < 1e-6) && prevLast.target.every((v, j) => Math.abs(v - first.target[j]) < 1e-6);
    if (!same) flag("câmera não contínua com a cena anterior");
  }
  // badges
  for (const b of sc.badges) {
    if (b.appearAt >= b.disappearAt) flag(`badge "${b.text}" appear>=disappear (${b.appearAt},${b.disappearAt})`);
    if (b.disappearAt > dur) flag(`badge "${b.text}" disappearAt ${b.disappearAt} > duração ${dur}`);
  }
  // legendas
  sc.captions.forEach((c, j) => {
    if (!(c.to > c.from)) flag(`legenda "${c.text}" from>=to (${c.from},${c.to})`);
    if (j > 0 && sc.captions[j - 1].to !== c.from) flag(`legenda "${c.text}" não contígua`);
    if (j === sc.captions.length - 1 && c.to !== dur) flag(`última legenda termina em ${c.to}, não em ${dur}`);
  });
  // áudio
  for (const c of sc.audioCues) if (c.at < 0 || c.at >= dur) flag(`cue ${c.src} em ${c.at} fora da cena`);
  const tracks = [...new Set(sc.animations.map((a) => a.target))].map((t) => {
    const list = sc.animations.filter((a) => a.target === t).map((a) => `${a.startFrame}→${a.endFrame}:${a.from}>${a.to}`).join(" ");
    return `${t} [${list}]`;
  });
  console.log("  trilhas: " + tracks.join(" · "));
  console.log("  câmera: " + keys.map((k) => `${k.at}${k.easing ? `(${k.easing})` : ""}`).join(" → ") + `  badges: ${sc.badges.map((b) => `${b.text}@${b.appearAt}-${b.disappearAt}`).join("; ")}`);
});
console.log(problems === 0 ? "\nOK — nenhuma inconsistência com o timing real." : `\n${problems} problema(s).`);
