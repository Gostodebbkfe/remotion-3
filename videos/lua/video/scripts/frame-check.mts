/**
 * Verificador de enquadramento: usa a MESMA matemática de câmera do vídeo para dizer, em pixels,
 * onde a Terra e a Lua caem em cada frame — antes de renderizar. Ajuda a evitar assuntos cortados
 * ou escondidos atrás dos badges (262–400 px) e das legendas (~1300–1540 px).
 *
 * Uso: npx tsx scripts/frame-check.mts [passo]
 */
import { EARTH, MOON, ORBIT_R, scenes, track } from "../src/data/scenes";
import { cameraPoseAt, projectPoint } from "../src/components/CameraController";
import { HEIGHT, WIDTH } from "../src/utils/timing";

const step = Number(process.argv[2] ?? 10);
const PX = (dist: number) => 4518 / dist; // px por unidade (FOV 24°, altura 1920)

const moonPos = (angle: number, radius: number): [number, number, number] => [
  Math.cos(angle) * radius,
  EARTH.y + Math.sin(angle) * radius,
  0,
];

const fmt = (n: number) => n.toFixed(0).padStart(5);

console.log("fr  | cena                | Terra x,y   r | Lua x,y     r | notas");
for (let f = 0; f < 300; f += step) {
  const sc = scenes.find((s) => f >= s.startFrame && f < s.startFrame + s.durationInFrames)!;
  const local = f - sc.startFrame;
  const pose = cameraPoseAt(f);
  const dist = Math.hypot(pose.position[0] - pose.target[0], pose.position[1] - pose.target[1], pose.position[2] - pose.target[2]);
  const earth = projectPoint(pose, [0, EARTH.y, 0], WIDTH, HEIGHT);
  const m = moonPos(track("moon.orbitAngle", f), track("moon.orbitRadius", f, ORBIT_R));
  const moon = projectPoint(pose, m, WIDTH, HEIGHT);
  const earthDist = Math.hypot(pose.position[0], pose.position[1] - EARTH.y, pose.position[2]);
  const moonDist = Math.hypot(pose.position[0] - m[0], pose.position[1] - m[1], pose.position[2] - m[2]);
  const earthR = EARTH.radius * PX(earthDist);
  const moonR = MOON.radius * PX(moonDist);

  const notes: string[] = [];
  const inX = (x: number, r: number) => x - r > 60 && x + r < WIDTH - 60;
  const inY = (y: number, r: number) => y - r > 240 && y + r < 1560;
  if (earth.visible && earthR > 120) {
    if (!inX(earth.x, earthR * 0.6)) notes.push("Terra cortada X");
    if (!inY(earth.y, earthR * 0.6)) notes.push("Terra cortada Y");
    if (earthR > 700) notes.push(`Terra GIGANTE r=${earthR.toFixed(0)}`);
  }
  if (moon.visible) {
    if (!inX(moon.x, moonR)) notes.push("Lua cortada X");
    if (moon.y - moonR < 240) notes.push("Lua sob badges");
    if (moon.y + moonR > 1300) notes.push("Lua sob legendas");
  } else notes.push("Lua fora do quadro");
  if (moonDist < 2) notes.push("câmera perto demais");

  console.log(
    `${String(f).padStart(3)} | ${sc.id.padEnd(20)} | ${fmt(earth.x)},${fmt(earth.y)} ${fmt(earthR)} | ${fmt(moon.x)},${fmt(moon.y)} ${fmt(moonR)} | d=${dist.toFixed(1)} ${notes.join(", ")}`,
  );
}
