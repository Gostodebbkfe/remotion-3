import { SCENE_FRAMES, VO_START, VO, SECONDS } from "../src/utils/timing";
console.log("cortes:", SCENE_FRAMES.map((s) => s.from).join(" · "), "→", SECONDS * 30);
console.log("durações (frames):", SCENE_FRAMES.map((s) => s.durationInFrames).join(" · "));
console.log("inícios de fala (s):", VO.map((v) => `${v.id}@${v.at.toFixed(2)}+${v.seconds.toFixed(2)}`).join(" "));
