// Sonda: quais figuras/objetos da pedreira caem no quadro do close dos cortadores — npx tsx scripts/quarry-probe.ts [frame]
import { PerspectiveCamera, Vector3 } from "three";
import { cameraPoseAt } from "../src/utils/camera";
import { WIDTH, HEIGHT } from "../src/utils/timing";
const f = Number(process.argv[2] ?? 640);
const cam = new PerspectiveCamera(24, WIDTH / HEIGHT, 0.5, 900);
const pose = cameraPoseAt(f);
cam.position.set(...pose.position); cam.lookAt(...pose.target); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
const v = new Vector3();
const items: [string, [number, number, number]][] = [
  ["herói segurador", [65.7, 1.0, 2.65]], ["herói batedor", [65.2, 1.0, 2.15]], ["bloco herói", [66, 0.5, 4]],
  ...[10.0, 13.0, 16.0, 19.0].flatMap((z0, i) => [[`dupla${i} bate`, [64.0, 1.0, z0 - 0.22]], [`dupla${i} cinzel`, [63.05, 1.0, z0 + 0.22]]] as [string, [number, number, number]][]),
  ...[[69.7, 15.1], [78.2, 15.5]].map((c, i) => [`aparelhador${i}`, [c[0], 1.0, c[1]]] as [string, [number, number, number]]),
  ...[[72.6, 14.3], [72.6, 17.7], [70.4, 14.3], [70.4, 17.7], [68.2, 14.3], [68.2, 17.7]].map((c, i) => [`puxador${i}`, [c[0], 1.0, c[1]]] as [string, [number, number, number]]),
  ["foguenteiro vara", [82.0, 1.0, 21]], ["lenha", [81.6, 1.0, 23.9]],
  ...[[65, 20.5], [69.5, 13.2], [69.5, 19.2], [74, 21], [78, 13.6], [82.5, 19.6]].map((c, i) => [`bloco${i}`, [c[0], 0.7, c[1]]] as [string, [number, number, number]]),
  ["frente de corte", [61.8, 1.4, 14.8]], ["forno", [78, 1.4, 21]],
];
console.log(`f${f}: cam ${pose.position.map((x) => x.toFixed(1)).join(",")} → alvo ${pose.target.map((x) => x.toFixed(1)).join(",")}`);
for (const [name, p] of items) {
  v.set(...p).project(cam);
  const inFrame = Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && v.z < 1;
  const dist = Math.hypot(p[0] - pose.position[0], p[1] - pose.position[1], p[2] - pose.position[2]);
  if (inFrame) console.log(`  ${name.padEnd(18)} ${Math.round((v.x * 0.5 + 0.5) * WIDTH)},${Math.round((-v.y * 0.5 + 0.5) * HEIGHT)}  dist ${dist.toFixed(1)} m`);
}
