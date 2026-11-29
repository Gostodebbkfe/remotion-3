import { SCENE_FRAMES, VO_START, VO_KEYS, VO } from "../src/utils/timing";
console.log("cortes (s):", SCENE_FRAMES.map((s) => (s.from / 30).toFixed(2)).join(" · "), "fim", ((SCENE_FRAMES.at(-1)!.from + SCENE_FRAMES.at(-1)!.durationInFrames) / 30).toFixed(2));
console.log("falas começam (s):", VO_KEYS.map((k) => `${k}=${VO_START[k].toFixed(2)}`).join(" "));
console.log("fala termina (s):", VO.map((v) => `${v.id} até ${(v.at + v.seconds).toFixed(2)}`).join(" "));
console.log("frames das cenas:", SCENE_FRAMES.map((s) => `${s.from}+${s.durationInFrames}`).join(" "));
