import { cameraPoseAt6 } from "../src/utils/camera6";
const frames = process.argv.slice(2).map(Number);
for (const f of frames) {
  const p = cameraPoseAt6(f);
  console.log(f, "pos", p.position.map((x) => x.toFixed(1)).join(","), "tgt", p.target.map((x) => x.toFixed(1)).join(","), "fov", p.fov.toFixed(1));
}
