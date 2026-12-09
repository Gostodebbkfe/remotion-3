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
const from = Number(process.argv[3] ?? 0);
// margem acima do topo de um maciço: com a câmera a menos de MARGIN m sobre a planta, a superfície do topo invade o quadro
const MARGIN = 10;
let bad = 0;
let run: number[] = [];
let low: number[] = [];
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
for (let f = from; f < frames; f++) {
  const { position } = cameraPoseAt(f);
  const [x, y, z] = position;
  let hit = y < 1 || y > 2500;
  let near = false;
  if (!hit) {
    for (const m of MASSIFS) {
      if (inside(m.poly, x, z)) {
        if (y < m.h + 1) {
          hit = true;
          break;
        }
        if (y < m.h + MARGIN) near = true;
      }
    }
  }
  if (near) low.push(f);
  if (hit) run.push(f);
  else flush();
}
flush();
if (low.length) console.log(`BAIXO (${low.length}): sobre a planta de um maciço a < ${MARGIN} m do topo — frames ${low.join(",")}`);
console.log(`CLIFF_H=${CLIFF_H} · ${bad} frames com a câmera em rocha/piso`);
