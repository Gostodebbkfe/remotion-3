// Sonda: onde a régua da cena 1 e a cota de 20 m da cena 2 caem na tela — uso: npx tsx scripts/ruler-probe.ts
import { PerspectiveCamera, Vector3 } from "three";
import { cameraPoseAt } from "../src/utils/camera";
import { WIDTH, HEIGHT } from "../src/utils/timing";
const cam = new PerspectiveCamera(24, WIDTH / HEIGHT, 0.5, 900);
const v = new Vector3();
const proj = (f: number, p: [number, number, number]) => {
  const pose = cameraPoseAt(f);
  cam.position.set(...pose.position); cam.lookAt(...pose.target); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  v.set(...p).project(cam);
  return `${Math.round((v.x * 0.5 + 0.5) * WIDTH)},${Math.round((-v.y * 0.5 + 0.5) * HEIGHT)}`;
};
console.log("régua f215 (24,-31): base", proj(215, [24, 0, -31]), "topo", proj(215, [24, 30, -31]));
for (const f of [450, 470, 490]) console.log(`cota 20 m f${f}: topo`, proj(f, [-12, 0.6, -321.5]), "água", proj(f, [-12, -20, -321.5]), "· cabeça serpente", proj(f, [-5.4, 2.5, -31.6]), "· alfarda", proj(f, [-6.3, 9, -10]));
