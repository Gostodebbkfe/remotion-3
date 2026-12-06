// Depuração de enquadramento: projeta pontos do mundo na tela em frames dados.
// Uso: npx tsx scripts/cam-probe.ts 300 440 520
import { cameraPoseAt } from "../src/utils/camera";
import { track } from "../src/data/scenes";
import * as THREE from "three";

const frames = process.argv.slice(2).map(Number);
const scratch = new THREE.PerspectiveCamera(24, 1080 / 1920, 0.5, 600);
const v = new THREE.Vector3();
const project = (pose: ReturnType<typeof cameraPoseAt>, p: [number, number, number]) => {
  scratch.position.set(...pose.position); scratch.lookAt(...pose.target); scratch.updateMatrixWorld(true);
  v.set(...p).project(scratch);
  return `(${((v.x * 0.5 + 0.5) * 1080).toFixed(0)},${((-v.y * 0.5 + 0.5) * 1920).toFixed(0)})`;
};
for (const fr of frames) {
  const pose = cameraPoseAt(fr);
  console.log(`frame ${fr}: cam=(${pose.position.map((x) => x.toFixed(1)).join(",")}) target=(${pose.target.map((x) => x.toFixed(1)).join(",")}) fov=${pose.fov.toFixed(1)} train=${track("train.progress", fr).toFixed(2)}`);
  const pts: Record<string, [number, number, number]> = { tremBase: [11.3, 0.8, 6.0], tremMid: [7.4, 6.1, 6.6], tremTop: [1.24, 19.9, 2.34], cabeca: [0, 29.6, 0], maoDireita: [3.55, 27.3, 0], base: [0, 20, 0] };
  for (const [k, p] of Object.entries(pts)) console.log(`   ${k.padEnd(11)} -> ${project(pose, p)}`);
}
