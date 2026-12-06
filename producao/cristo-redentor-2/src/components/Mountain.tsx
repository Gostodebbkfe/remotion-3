import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { rand } from "../utils/animation";

// Morro do Corcovado em low-poly: lathe do perfil (raio por altura), dividido em metade frontal e
// traseira para permitir o corte transversal da cena 4 (a frontal desaparece e uma "tampa" de seção
// em granito mostra o interior). Altura esquematizada (20 u3d); a estátua está em escala relativa real.

/** [raio, altura] do perfil, de baixo para cima. */
export const PROFILE: [number, number][] = [
  [12.6, 0],
  [11.6, 2],
  [10.0, 5],
  [8.4, 8],
  [6.8, 11],
  [5.4, 14],
  [4.0, 16.5],
  [3.0, 18.3],
  [2.25, 19.5],
  [2.0, 20.0],
];

export const radiusAt = (y: number) => {
  const yy = Math.min(20, Math.max(0, y));
  for (let i = 0; i < PROFILE.length - 1; i++) {
    const [r0, y0] = PROFILE[i];
    const [r1, y1] = PROFILE[i + 1];
    if (yy >= y0 && yy <= y1) return r0 + ((r1 - r0) * (yy - y0)) / (y1 - y0);
  }
  return PROFILE[PROFILE.length - 1][0];
};

const SEGMENTS = 14;

const jitterKey = (x: number, y: number, z: number) => `m:${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`;

/** Desloca vértices radialmente (determinístico por posição) para o ar low-poly de rocha; topo limpo. */
const displace = (geo: THREE.BufferGeometry, amount: number) => {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 1e-6) continue;
    const k = 1 - Math.min(1, Math.max(0, (y - 16) / 3.5));
    const d = (rand(jitterKey(x, y, z)) - 0.5) * amount * k;
    const s = (r + d) / r;
    pos.setXYZ(i, x * s, y, z * s);
  }
  pos.needsUpdate = true;
};

const forest = new THREE.Color(PALETTE.forest);
const forestLight = new THREE.Color(PALETTE.forestLight);
const forestDark = new THREE.Color(PALETTE.forestDark);
const granite = new THREE.Color(PALETTE.granite);
const graniteDark = new THREE.Color(PALETTE.graniteDark);

/** Cor por face: mata embaixo, granito no topo, com variação determinística por triângulo. */
const paintFaces = (geo: THREE.BufferGeometry) => {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let t = 0; t < pos.count / 3; t++) {
    const cy = (pos.getY(t * 3) + pos.getY(t * 3 + 1) + pos.getY(t * 3 + 2)) / 3;
    const k = rand(`face:${t}`);
    const rocky = Math.min(1, Math.max(0, (cy - 15.5) / 2.5 + (k - 0.5) * 0.6));
    const f = k < 0.5 ? forestDark : k < 0.8 ? forest : forestLight;
    c.copy(f).lerp(k < 0.5 ? graniteDark : granite, rocky);
    for (let v = 0; v < 3; v++) colors.set([c.r, c.g, c.b], (t * 3 + v) * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
};

const halfGeometry = (front: boolean) => {
  const pts = PROFILE.map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, SEGMENTS, front ? -Math.PI / 2 : Math.PI / 2, Math.PI).toNonIndexed();
  displace(g, 0.55);
  paintFaces(g);
  g.computeVertexNormals();
  return g;
};

/** Tampa da seção (plano z=0): o perfil espelhado, preenchido. */
const sectionGeometry = () => {
  const s = new THREE.Shape();
  PROFILE.forEach(([r, y], i) => (i === 0 ? s.moveTo(r, y) : s.lineTo(r, y)));
  [...PROFILE].reverse().forEach(([r, y]) => s.lineTo(-r, y));
  s.closePath();
  return new THREE.ShapeGeometry(s);
};

export const Mountain: React.FC = () => {
  const frame = useCurrentFrame();
  const cut = track("cut.reveal", frame);
  const frontGeo = useMemo(() => halfGeometry(true), []);
  const backGeo = useMemo(() => halfGeometry(false), []);
  const sectionGeo = useMemo(() => sectionGeometry(), []);
  const frontMat = useRef<THREE.MeshStandardMaterial>(null);
  const sectionMat = useRef<THREE.MeshStandardMaterial>(null);
  const plateauMat = useRef<THREE.MeshStandardMaterial>(null);

  useLayoutEffect(() => {
    if (frontMat.current) {
      frontMat.current.opacity = 1 - cut;
      frontMat.current.depthWrite = cut < 0.5;
    }
    if (sectionMat.current) sectionMat.current.opacity = cut;
    if (plateauMat.current) {
      plateauMat.current.opacity = 1 - cut;
      plateauMat.current.transparent = cut > 0.001;
      plateauMat.current.depthWrite = cut < 0.5;
    }
  }, [cut]);

  const rockMat = { vertexColors: true, ...MATTE } as const;
  return (
    <group>
      <mesh geometry={backGeo} castShadow receiveShadow>
        <meshStandardMaterial {...rockMat} />
      </mesh>
      <mesh geometry={frontGeo} castShadow receiveShadow visible={cut < 0.999}>
        <meshStandardMaterial ref={frontMat} {...rockMat} transparent opacity={1 - cut} />
      </mesh>
      {/* patamar de granito no topo (largura ≈ 4 u3d = ~15 m) */}
      <mesh position={[0, 19.78, 0]} castShadow receiveShadow visible={cut < 0.999}>
        <cylinderGeometry args={[2.05, 2.3, 0.5, 14]} />
        <meshStandardMaterial ref={plateauMat} color={PALETTE.granite} {...MATTE} />
      </mesh>
      {/* seção (corte transversal) */}
      <mesh geometry={sectionGeo} position={[0, 0, -0.02]} visible={cut > 0.001}>
        <meshStandardMaterial ref={sectionMat} color={PALETTE.graniteCut} {...MATTE} transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};
