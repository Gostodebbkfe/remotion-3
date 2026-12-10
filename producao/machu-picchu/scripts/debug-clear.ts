import { cameraPoseAt } from "../src/utils/camera";
// cones: HUAYNA (0,-260) r130 h260 ; MACHU (0,+420) r210 h620 (base y=0)
const cones = [ { x: 0, z: -260, r: 130, h: 260 }, { x: 0, z: 420, r: 210, h: 620 } ];
let worst = { m: 1e9, f: 0, c: -1 };
for (let f = 240; f <= 423; f++) {
  const p = cameraPoseAt(f).position;
  cones.forEach((c, ci) => {
    if (p[1] >= c.h) return; // acima do apex: livre
    const rAt = c.r * (1 - p[1] / c.h);
    const m = Math.hypot(p[0] - c.x, p[2] - c.z) - rAt;
    if (m < worst.m) worst = { m, f, c: ci };
  });
}
console.log("pior margem s1:", worst.m.toFixed(1), "m no frame", worst.f, "cone", worst.c);
for (const f of [300, 320, 334, 340, 350, 360]) {
  const p = cameraPoseAt(f);
  console.log(f, "pos", p.position.map((v) => v.toFixed(0)).join(","));
}
