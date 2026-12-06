// Sonda: a água do Cenote Sagrado está no quadro? Vista de fora (f560) e de dentro (f470) — uso: npx tsx scripts/cenote-probe.ts
import { PerspectiveCamera, Vector3 } from "three";
import { cameraPoseAt } from "../src/utils/camera";
import { WIDTH, HEIGHT } from "../src/utils/timing";
import { CENOTE_CENTER, CENOTE_R, CENOTE_WATER_Y } from "../src/components/siteConstants";
const cam = new PerspectiveCamera(24, WIDTH / HEIGHT, 0.5, 900);
const v = new Vector3();
const cz = CENOTE_CENTER[2], k = Math.SQRT1_2;
const proj = (f: number, p: [number, number, number]) => {
  const pose = cameraPoseAt(f);
  cam.position.set(...pose.position); cam.lookAt(...pose.target); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  v.set(...p).project(cam);
  const x = (v.x * 0.5 + 0.5) * WIDTH, y = (-v.y * 0.5 + 0.5) * HEIGHT;
  return `${Math.round(x)},${Math.round(y)}${Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && v.z < 1 ? "" : "✗"}`;
};
const nearRim: [number, number, number] = [CENOTE_R * k, 0, cz - CENOTE_R * k];
const farWater: [number, number, number] = [-CENOTE_R * 0.9 * k, CENOTE_WATER_Y, cz + CENOTE_R * 0.9 * k];
const farRim: [number, number, number] = [-CENOTE_R * k, 0, cz + CENOTE_R * k];
const midWater: [number, number, number] = [0, CENOTE_WATER_Y, cz];
for (const f of [300, 330, 420, 470, 520, 560, 600]) {
  const pose = cameraPoseAt(f);
  console.log(`f${f}: cam y ${pose.position[1].toFixed(1)} · nearRim ${proj(f, nearRim)} · farRim ${proj(f, farRim)} · farWater ${proj(f, farWater)} · midWater ${proj(f, midWater)} · NW água ${proj(f, [-12, CENOTE_WATER_Y, cz - 24])} · NW laje-10 ${proj(f, [-12, -10, cz - 22])}`);
}
