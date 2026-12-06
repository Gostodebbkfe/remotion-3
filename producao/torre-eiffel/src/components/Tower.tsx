import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { MATTE, PALETTE } from "../theme";
import { ANTENNA_Y, BUILD_PIERS, FLAG_Y, LEVEL1_Y, LEVEL2_Y, PIER_HALF, PIER_TOP, PIERS, TOP_Y, halfWidth, ironHeight, legCenter, legHalf } from "./towerConstants";

// A TORRE EIFFEL — objeto herói. Treliça low-poly: 4 pernas em gaiola (4 montantes curvos + anéis + diagonais em X)
// do pilar de alvenaria ao 1º andar e do 1º ao 2º, fuste único até o topo, plataformas dos 3 andares, os 4 arcos
// decorativos sob o 1º andar, campanário, bandeira (1889) e antena (hoje). Tudo instanciado numa InstancedMesh de
// vigas; a trilha tower.build monta a torre de baixo para cima (cada viga cresce quando a "frente" de montagem passa
// por ela) — a mesma trilha desmonta a torre na cena 3. O vento (wind.amount) inclina o fuste (balanço exagerado e
// declarado) e final.glow tinge o ferro de dourado no fecho.

type Beam = { a: THREE.Vector3; b: THREE.Vector3; w: number; sz: number; y0: number; y1: number; mid: number };
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const CORNERS: [number, number][] = [[1, 1], [1, -1], [-1, -1], [-1, 1]];

const push = (out: Beam[], a: THREE.Vector3, b: THREE.Vector3, w: number, sz = w) => {
  out.push({ a, b, w, sz, y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y), mid: (a.y + b.y) / 2 });
};

/** Gaiola treliçada entre yA e yB: centro (x, z) e meia-largura funções de y. */
const cage = (out: Beam[], ctr: (y: number) => [number, number], half: (y: number) => number, yA: number, yB: number, panels: number, cw: number, bw: number) => {
  const corner = (y: number, cx: number, cz: number) => {
    const [x, z] = ctr(y);
    const h = half(y);
    return V(x + cx * h, y, z + cz * h);
  };
  const ys = Array.from({ length: panels + 1 }, (_, i) => yA + ((yB - yA) * i) / panels);
  for (const [cx, cz] of CORNERS) for (let i = 0; i < panels; i++) push(out, corner(ys[i], cx, cz), corner(ys[i + 1], cx, cz), cw);
  for (const y of ys) for (let f = 0; f < 4; f++) {
    const p = CORNERS[f], q = CORNERS[(f + 1) % 4];
    push(out, corner(y, p[0], p[1]), corner(y, q[0], q[1]), bw);
  }
  for (let i = 0; i < panels; i++) for (let f = 0; f < 4; f++) {
    const p = CORNERS[f], q = CORNERS[(f + 1) % 4];
    push(out, corner(ys[i], p[0], p[1]), corner(ys[i + 1], q[0], q[1]), bw * 0.75);
    push(out, corner(ys[i + 1], p[0], p[1]), corner(ys[i], q[0], q[1]), bw * 0.75);
  }
};

/** Arco decorativo (meia-elipse treliçada) entre duas pernas, no plano de uma face da torre. */
const arch = (out: Beam[], axis: "x" | "z", sign: number, yBase: number, ax: number, ay: number, plane: number, n = 10) => {
  const pt = (t: number, k: number) => {
    const u = ax * k * Math.cos(t), v = yBase + ay * k * Math.sin(t);
    return axis === "x" ? V(u, v, sign * plane) : V(sign * plane, v, u);
  };
  for (let i = 0; i < n; i++) {
    const t0 = (Math.PI * i) / n, t1 = (Math.PI * (i + 1)) / n;
    push(out, pt(t0, 1), pt(t1, 1), 0.34);
    push(out, pt(t0, 0.84), pt(t1, 0.84), 0.22);
    if (i % 2 === 0) push(out, pt(t0, 0.84), pt(t0, 1), 0.16);
  }
};

const buildBeams = (): Beam[] => {
  const out: Beam[] = [];
  // 4 pernas: pilar → 1º andar (7 painéis) e 1º → 2º andar (4 painéis)
  for (const [px, pz] of PIERS) {
    const sgn = (v: number) => Math.sign(v);
    cage(out, (y) => [sgn(px) * legCenter(y), sgn(pz) * legCenter(y)], legHalf, PIER_TOP, LEVEL1_Y - 0.7, 7, 0.5, 0.3);
    cage(out, (y) => [sgn(px) * legCenter(y), sgn(pz) * legCenter(y)], legHalf, LEVEL1_Y + 0.7, LEVEL2_Y - 0.6, 4, 0.42, 0.24);
  }
  // fuste único: 2º andar → topo
  cage(out, () => [0, 0], halfWidth, LEVEL2_Y + 0.6, TOP_Y - 0.5, 14, 0.36, 0.2);
  // arcos sob o 1º andar (4 faces), no plano externo médio das pernas nessa altura
  const yBase = 15.4, ax = 13.6, ay = 7.3, plane = 15.2;
  arch(out, "x", -1, yBase, ax, ay, plane);
  arch(out, "x", 1, yBase, ax, ay, plane);
  arch(out, "z", -1, yBase, ax, ay, plane);
  arch(out, "z", 1, yBase, ax, ay, plane);
  // 1º andar: laje/piso em vigas, friso, guarda-corpo
  const w1 = 28.4;
  push(out, V(0, LEVEL1_Y - 0.7, 0), V(0, LEVEL1_Y + 0.7, 0), w1, w1);
  push(out, V(0, LEVEL1_Y + 0.7, 0), V(0, LEVEL1_Y + 1.0, 0), w1 + 0.6, w1 + 0.6);
  for (const s of [-1, 1]) {
    push(out, V(-w1 / 2, LEVEL1_Y + 1.9, (s * w1) / 2), V(w1 / 2, LEVEL1_Y + 1.9, (s * w1) / 2), 0.12);
    push(out, V((s * w1) / 2, LEVEL1_Y + 1.9, -w1 / 2), V((s * w1) / 2, LEVEL1_Y + 1.9, w1 / 2), 0.12);
  }
  // 2º andar
  const w2 = 16.6;
  push(out, V(0, LEVEL2_Y - 0.6, 0), V(0, LEVEL2_Y + 0.6, 0), w2, w2);
  push(out, V(0, LEVEL2_Y + 0.6, 0), V(0, LEVEL2_Y + 0.85, 0), w2 + 0.5, w2 + 0.5);
  for (const s of [-1, 1]) {
    push(out, V(-w2 / 2, LEVEL2_Y + 1.5, (s * w2) / 2), V(w2 / 2, LEVEL2_Y + 1.5, (s * w2) / 2), 0.1);
    push(out, V((s * w2) / 2, LEVEL2_Y + 1.5, -w2 / 2), V((s * w2) / 2, LEVEL2_Y + 1.5, w2 / 2), 0.1);
  }
  // topo: plataforma, campanário
  push(out, V(0, TOP_Y - 0.5, 0), V(0, TOP_Y + 0.5, 0), 5.6, 5.6);
  push(out, V(0, TOP_Y + 0.5, 0), V(0, TOP_Y + 2.6, 0), 3.2, 3.2);
  push(out, V(0, TOP_Y + 2.6, 0), V(0, TOP_Y + 3.1, 0), 4.0, 4.0);
  // mastro da bandeira (1889)
  push(out, V(0, TOP_Y + 3.1, 0), V(0, FLAG_Y, 0), 0.22);
  return out;
};

const UP = new THREE.Vector3(0, 1, 0);
/** Peso do balanço do vento ao longo do fuste (0 no 2º andar → 1 no topo, quadrático). */
const shaftK = (y: number) => (y > LEVEL2_Y ? ((y - LEVEL2_Y) / (TOP_Y - LEVEL2_Y)) ** 2 : 0);
const IRON_DARK = new THREE.Color(PALETTE.ironDark);
const IRON = new THREE.Color(PALETTE.iron);
const IRON_LIGHT = new THREE.Color(PALETTE.ironLight);
const GOLD = new THREE.Color(PALETTE.gold);

export const Tower: React.FC<{ cutOpen: boolean }> = ({ cutOpen }) => {
  const frame = useCurrentFrame();
  const build = clamp(track("tower.build", frame, 1), 0, 1);
  const ironY = ironHeight(build);
  const pierFrac = clamp(build / BUILD_PIERS, 0, 1);
  const wind = clamp(track("wind.amount", frame, 0), 0, 1);
  const sway = wind > 0.001 ? wind * 0.55 * Math.sin((frame * Math.PI * 2) / 46) : 0;
  const glow = clamp(track("final.glow", frame, 0), 0, 1);
  const flagRise = clamp(track("flag.rise", frame, 0), 0, 1);
  const antenna = clamp(track("antenna.on", frame, 0), 0, 1);

  const beams = useMemo(buildBeams, []);
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), []);
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.72, metalness: 0.12, flatShading: true }), []);
  const inst = useRef<THREE.InstancedMesh>(null);
  const colored = useRef(false);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);
  const pa = useMemo(() => new THREE.Vector3(), []);
  const pb = useMemo(() => new THREE.Vector3(), []);
  const c = useMemo(() => new THREE.Color(), []);
  useLayoutEffect(() => {
    const mesh = inst.current;
    if (!mesh) return;
    if (!colored.current) {
      beams.forEach((b, i) => {
        const t = clamp(b.mid / TOP_Y, 0, 1);
        c.copy(IRON_DARK).lerp(t < 0.5 ? IRON : IRON_LIGHT, t < 0.5 ? t * 2 : (t - 0.5) * 2);
        mesh.setColorAt(i, c);
      });
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      colored.current = true;
    }
    beams.forEach((b, i) => {
      const f = ironY >= b.y1 ? 1 : ironY <= b.y0 ? 0 : (ironY - b.y0) / Math.max(0.6, b.y1 - b.y0);
      if (f <= 0.001) {
        v.set(0, -80, 0);
        s.set(0.0001, 0.0001, 0.0001);
        m.compose(v, q.identity(), s);
        mesh.setMatrixAt(i, m);
        return;
      }
      pa.copy(b.a);
      pb.copy(b.b);
      if (sway !== 0) {
        pa.x += sway * shaftK(pa.y);
        pb.x += sway * shaftK(pb.y);
      }
      dir.subVectors(pb, pa);
      const len = dir.length();
      q.setFromUnitVectors(UP, dir.normalize());
      v.copy(pa);
      s.set(b.w, len * f, b.sz);
      m.compose(v, q, s);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
    material.emissive.copy(GOLD).multiplyScalar(glow * 0.28);
  }, [beams, ironY, sway, glow, material, m, q, v, s, dir, pa, pb, c]);

  const pierMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.limestone, ...MATTE }), []);
  const pierDark = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.limestoneDark, ...MATTE }), []);
  const shoeMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.ironDark, roughness: 0.6, metalness: 0.3, flatShading: true }), []);
  const metalMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.metal, roughness: 0.45, metalness: 0.5, flatShading: true }), []);
  const blue = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.flagBlue, side: THREE.DoubleSide, ...MATTE }), []);
  const white = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f4f1e6", side: THREE.DoubleSide, ...MATTE }), []);
  const red = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.flagRed, side: THREE.DoubleSide, ...MATTE }), []);
  const pierGeo = useMemo(() => new THREE.BoxGeometry(PIER_HALF * 2, PIER_TOP, PIER_HALF * 2).translate(0, PIER_TOP / 2, 0), []);
  const capGeo = useMemo(() => new THREE.BoxGeometry(PIER_HALF * 2 + 0.8, 0.35, PIER_HALF * 2 + 0.8).translate(0, 0.175, 0), []);
  const shoeGeo = useMemo(() => new THREE.BoxGeometry(1.9, 0.5, 1.9), []);
  const domeGeo = useMemo(() => new THREE.SphereGeometry(1.5, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), []);
  const mastGeo = useMemo(() => new THREE.BoxGeometry(0.26, 1, 0.26).translate(0, 0.5, 0), []);
  const barGeo = useMemo(() => new THREE.BoxGeometry(1.6, 0.12, 1.6), []);
  const topY = TOP_Y + 3.1;
  const mastLen = ANTENNA_Y - topY;
  const flagY = topY + 0.6 + flagRise * (FLAG_Y - topY - 2.2);

  return (
    <group>
      <instancedMesh ref={inst} args={[geometry, material, beams.length]} castShadow receiveShadow />
      {/* pilares de alvenaria (sempre no mesmo nível — "tudo no mesmo nível" da cena 4) */}
      {PIERS.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} scale={[1, Math.max(0.001, pierFrac), 1]} visible={!(i === 0 && cutOpen)}>
          <mesh geometry={pierGeo} material={pierMat} castShadow receiveShadow />
          <mesh geometry={capGeo} material={pierDark} position={[0, PIER_TOP, 0]} castShadow />
          {CORNERS.map(([cx, cz], k) => (
            <mesh key={k} geometry={shoeGeo} material={shoeMat} position={[cx * 4.1, PIER_TOP + 0.6, cz * 4.1]} castShadow />
          ))}
        </group>
      ))}
      {/* topo: cúpula, mastro da bandeira + bandeira tricolor (1889), antena (hoje) */}
      <group visible={ironY > TOP_Y + 3}>
        <mesh geometry={domeGeo} material={metalMat} position={[0, topY, 0]} castShadow />
        <mesh geometry={mastGeo} material={metalMat} position={[0, topY, 0]} scale={[1, FLAG_Y - topY, 1]} />
        <group position={[0.12, flagY, 0]} visible={antenna < 0.98}>
          <mesh material={blue} position={[0.4, -0.7, 0]}><planeGeometry args={[0.8, 1.4]} /></mesh>
          <mesh material={white} position={[1.2, -0.7, 0]}><planeGeometry args={[0.8, 1.4]} /></mesh>
          <mesh material={red} position={[2.0, -0.7, 0]}><planeGeometry args={[0.8, 1.4]} /></mesh>
        </group>
        {/* antena: mastro treliçado que cresce do campanário até 330 m */}
        <group position={[0, topY, 0]} scale={[1, Math.max(0.001, antenna), 1]} visible={antenna > 0.001}>
          <mesh geometry={mastGeo} material={metalMat} scale={[1, mastLen, 1]} />
          {[0.25, 0.5, 0.75, 1].map((k) => (
            <mesh key={k} geometry={barGeo} material={metalMat} position={[0, mastLen * k, 0]} scale={[1 - k * 0.6, 1, 1 - k * 0.6]} />
          ))}
        </group>
      </group>
    </group>
  );
};
