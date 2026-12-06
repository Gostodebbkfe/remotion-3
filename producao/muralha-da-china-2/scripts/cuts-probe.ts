import { scenes } from "../src/data/scenes";
import { VO_START, HAS_VO } from "../src/utils/timing";
console.log("HAS_VO", HAS_VO);
console.log("cuts", scenes.map((s) => s.startFrame).join(" · "), scenes.reduce((a, s) => a + s.durationInFrames, 0));
console.log("voStart", Object.entries(VO_START).map(([k, v]) => `${k}=${v.toFixed(2)}`).join(" "));
