// Sonda: em que quadros as figuras (turma da pedreira, rebocadores, puxadores da rampa) caem dentro do quadro.
// npx tsx scripts/crew-probe.ts [início] [fim] [passo]
import { PerspectiveCamera, Vector3 } from "three";
import { cameraPoseAt } from "../src/utils/camera";
import { WIDTH, HEIGHT } from "../src/utils/timing";
import { PYRAMID_HALF } from "../src/components/siteConstants";

const from = Number(process.argv[2] ?? 608);
const to = Number(process.argv[3] ?? 2700);
const step = Number(process.argv[4] ?? 2);
const cam = new PerspectiveCamera(24, WIDTH / HEIGHT, 0.5, 900);
const v = new Vector3();
const y = 1.0;
const groups: [string, [number, number, number][]][] = [
  ["pedreira", [
    [65.7, y, 2.65], [65.2, y, 2.15],
    ...[10, 13, 16, 19].flatMap((z0) => [[64, y, z0 - 0.22], [63.05, y, z0 + 0.22]] as [number, number, number][]),
    [69.7, y, 15.1], [78.2, y, 15.5],
    ...[[72.6, 14.3], [72.6, 17.7], [70.4, 14.3], [70.4, 17.7], [68.2, 14.3], [68.2, 17.7]].map((c) => [c[0], y, c[1]] as [number, number, number]),
    [82, y, 21],
  ]],
  ["rebocadores", [-18, -14, -10, 8, 13, 18].map((x) => [x, y, -PYRAMID_HALF - 0.9] as [number, number, number])],
];
const ranges: Record<string, [number, number][]> = {};
for (let f = from; f <= to; f += step) {
  const pose = cameraPoseAt(f);
  cam.position.set(...pose.position);
  cam.lookAt(...pose.target);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  for (const [name, pts] of groups) {
    if (pts.some((p) => { v.set(...p).project(cam); return Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && v.z < 1; })) {
      const r = ranges[name] ??= [];
      const last = r[r.length - 1];
      if (last && f - last[1] <= step) last[1] = f; else r.push([f, f]);
    }
  }
}
for (const [name, r] of Object.entries(ranges)) {
  console.log(`${name}: ` + r.map(([a, b]) => `f${a}–f${b} (${(a / 30).toFixed(1)}–${(b / 30).toFixed(1)} s)`).join(" · "));
}
