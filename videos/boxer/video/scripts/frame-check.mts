/**
 * Verificador de enquadramento do motor: projeta os pontos-chave (extremos dos cilindros,
 * coroa de cada pistão, eixo) na tela com a MESMA câmera do vídeo e aponta cortes ou
 * sobreposição com badges (262–400 px) e legendas (a partir de ~1300 px).
 *
 * Uso: npx tsx scripts/frame-check.mts [passo]
 */
import { ENGINE, scenes, track } from "../src/data/scenes";
import { cameraPoseAt, projectPoint } from "../src/components/CameraController";
import { HEIGHT, WIDTH } from "../src/utils/timing";
import { R, ROD, pistonTravel } from "../src/world/kinematics";

const step = Number(process.argv[2] ?? 10);
const TILT = -0.26;

/** aplica a inclinação de leitura do motor (rotação em Z) usada no World */
const tilt = (p: [number, number, number]): [number, number, number] => {
  const c = Math.cos(TILT);
  const s = Math.sin(TILT);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
};

const pistons = (theta: number) =>
  ([0, 1, 2, 3] as const).map((i) => {
    const sign = i < 2 ? -1 : 1;
    const s = pistonTravel(theta, i);
    const z = i === 0 || i === 2 ? -ENGINE.bankOffset : ENGINE.bankOffset;
    return tilt([sign * (s + ENGINE.cylinderLen / 2 + 0.1), 0, z]);
  });

console.log("fr  | cena                  | xmin xmax | ymin ymax | notas");
for (let f = 0; f < 300; f += step) {
  const sc = scenes.find((s) => f >= s.startFrame && f < s.startFrame + sc0Duration(s))!;
  const pose = cameraPoseAt(f);
  const theta = track("crank.angle", f);
  const pts = [...pistons(theta), tilt([0, R + ROD * 0.55, 0]), tilt([0, -1.3, 0])];
  const proj = pts.map((p) => projectPoint(pose, p, WIDTH, HEIGHT)).filter((p) => p.visible);
  const xs = proj.map((p) => p.x);
  const ys = proj.map((p) => p.y);
  const xmin = Math.min(...xs);
  const xmax = Math.max(...xs);
  const ymin = Math.min(...ys);
  const ymax = Math.max(...ys);
  const notes: string[] = [];
  if (xmin < 40) notes.push("cortado à esquerda");
  if (xmax > WIDTH - 40) notes.push("cortado à direita");
  if (ymin < 240) notes.push("sob os badges");
  if (ymax > 1300) notes.push("sob as legendas");
  console.log(
    `${String(f).padStart(3)} | ${sc.id.padEnd(21)} | ${xmin.toFixed(0).padStart(4)} ${xmax.toFixed(0).padStart(4)} | ${ymin.toFixed(0).padStart(4)} ${ymax.toFixed(0).padStart(4)} | ${notes.join(", ")}`,
  );
}

function sc0Duration(s: { durationInFrames: number }) {
  return s.durationInFrames;
}
