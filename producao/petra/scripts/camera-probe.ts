// Probe: percorre todos os frames e acusa câmera dentro de um maciço (abaixo do topo, dentro da planta) ou abaixo do piso.
import { cameraPoseAt } from "../src/utils/camera";
import { CLIFF_H, MASSIFS } from "../src/components/siteConstants";

const inside = (poly: [number, number][], x: number, z: number) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
};

const frames = Number(process.argv[2] ?? 2700);
let bad = 0;
let run: number[] = [];
const flush = () => {
  if (run.length) {
    const a = run[0];
    const b = run[run.length - 1];
    const p = cameraPoseAt(a).position;
    console.log(`ROCHA frames ${a}–${b} (${run.length}): pos ${p.map((v) => v.toFixed(0)).join(",")}`);
    bad += run.length;
    run = [];
  }
};
for (let f = 0; f < frames; f++) {
  const { position } = cameraPoseAt(f);
  const [x, y, z] = position;
  let hit = y < 1 || y > 2500;
  if (!hit) {
    for (const m of MASSIFS) {
      if (y < m.h + 1 && inside(m.poly, x, z)) {
        hit = true;
        break;
      }
    }
  }
  if (hit) run.push(f);
  else flush();
}
flush();
console.log(`CLIFF_H=${CLIFF_H} · ${bad} frames com a câmera em rocha/piso`);
