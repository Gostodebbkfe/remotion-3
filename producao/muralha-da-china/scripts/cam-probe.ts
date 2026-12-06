// Depuração de enquadramento: projeta pontos do mundo na tela (1080×1920) em frames dados.
// Uso: npx tsx scripts/cam-probe.ts 120 500 '{"portao":[40,5,0],"torre":[-4,20,0]}'
// Sem o JSON, usa um conjunto de pontos do diorama da muralha. Também imprime a pose e trilhas úteis.
import { cameraPoseAt } from "../src/utils/camera";
import { track } from "../src/data/scenes";
import * as THREE from "three";

const frames = process.argv.slice(2).filter((a) => /^\d+$/.test(a)).map(Number);
const jsonArg = process.argv.slice(2).find((a) => a.startsWith("{"));
const pts: Record<string, [number, number, number]> = jsonArg
  ? JSON.parse(jsonArg)
  : { sentinela: [-4, 21, 0], topoTorre: [-4, 20.8, 0], peMuralha: [-4, 16, 1.3], portao: [40, 5, 0], capital: [24, 2, 34], horda: [0, 1, -36], mar: [52, 0, 0] };
const TRACKS = ["night.amount", "wall.era", "fire.count", "relay.progress", "cut.reveal", "haze.amount", "gate.open"];
const scratch = new THREE.PerspectiveCamera(24, 1080 / 1920, 0.5, 600);
const v = new THREE.Vector3();
const project = (pose: ReturnType<typeof cameraPoseAt>, p: [number, number, number]) => {
  scratch.fov = pose.fov; scratch.aspect = 1080 / 1920; scratch.updateProjectionMatrix();
  scratch.position.set(...pose.position); scratch.lookAt(...pose.target); scratch.updateMatrixWorld(true);
  v.set(...p).project(scratch);
  const x = (v.x * 0.5 + 0.5) * 1080, y = (-v.y * 0.5 + 0.5) * 1920;
  const inside = x >= 0 && x <= 1080 && y >= 0 && y <= 1920 && v.z < 1;
  return `(${x.toFixed(0)},${y.toFixed(0)})${inside ? "" : " FORA"}`;
};
for (const fr of frames) {
  const pose = cameraPoseAt(fr);
  console.log(`frame ${fr}: cam=(${pose.position.map((x) => x.toFixed(1)).join(",")}) target=(${pose.target.map((x) => x.toFixed(1)).join(",")}) fov=${pose.fov.toFixed(1)} dist=${Math.hypot(pose.position[0]-pose.target[0],pose.position[1]-pose.target[1],pose.position[2]-pose.target[2]).toFixed(1)}`);
  for (const [k, p] of Object.entries(pts)) console.log(`   ${k.padEnd(14)} -> ${project(pose, p)}`);
  console.log("   trilhas: " + TRACKS.map((t) => `${t}=${track(t, fr).toFixed(2)}`).join(" "));
}
