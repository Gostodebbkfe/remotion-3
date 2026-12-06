import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { PALETTE } from "../theme";
import { clamp, rand } from "../utils/animation";

// Baía de Guanabara, quarteirões na base do morro, Pão de Açúcar ao fundo e nuvens a meia altura.
// Tudo é estático ou função pura do frame (as nuvens derivam pela trilha clouds.drift + tempo).

const BLOCKS = 90;

const blockMatrices = (() => {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const s = new THREE.Vector3();
  const out: THREE.Matrix4[] = [];
  const colors: THREE.Color[] = [];
  const base = new THREE.Color(PALETTE.city);
  const shade = new THREE.Color(PALETTE.cityShade);
  for (let i = 0; i < BLOCKS; i++) {
    // evita o lado do trilho (ângulos ~25°–70°) para não polir a encosta da ação
    const deg = 95 + rand(`b-angle-${i}`) * 230;
    const a = (deg * Math.PI) / 180;
    const r = 14.5 + rand(`b-radius-${i}`) * 16;
    const w = 0.6 + rand(`b-w-${i}`) * 1.2;
    const d = 0.6 + rand(`b-d-${i}`) * 1.2;
    const h = 0.25 + rand(`b-h-${i}`) * 1.9 * (1 - (r - 14.5) / 24);
    p.set(r * Math.sin(a), h / 2, r * Math.cos(a));
    s.set(w, h, d);
    out.push(m.clone().compose(p, q, s));
    colors.push(rand(`b-c-${i}`) < 0.5 ? base : shade);
  }
  return { out, colors };
})();

const sugarGeo = (() => {
  const pts = [
    [4.6, 0],
    [3.9, 2.5],
    [2.6, 6.5],
    [1.4, 9.4],
    [0.5, 10.6],
    [0.0, 11.2],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, 9).toNonIndexed();
})();

const CLOUDS = 7;
const cloudSpec = Array.from({ length: CLOUDS }, (_, i) => ({
  deg: 15 + rand(`cl-deg-${i}`) * 300,
  radius: 9.5 + rand(`cl-r-${i}`) * 5,
  height: 10.5 + rand(`cl-h-${i}`) * 6.5,
  scale: 1.1 + rand(`cl-s-${i}`) * 1.1,
  speed: 0.5 + rand(`cl-sp-${i}`) * 0.8,
}));

const SEA = new THREE.Color(PALETTE.sea);
const SEA_NIGHT = new THREE.Color("#0b1f33");
const LAND = new THREE.Color("#9fb08a");
const LAND_NIGHT = new THREE.Color("#16231d");
const CLOUD = new THREE.Color(PALETTE.cloud);
const CLOUD_NIGHT = new THREE.Color("#3a4258");
const BLOCKS_DAY = new THREE.Color("#ffffff");
const BLOCKS_NIGHT = new THREE.Color("#3b4760");

export const City: React.FC<{ frame: number; drift: number; night: number }> = ({ frame, drift, night = 0 }) => {
  const blocks = useMemo(() => blockMatrices, []);
  const inst = useRef<THREE.InstancedMesh>(null);
  const seaMat = useRef<THREE.MeshStandardMaterial>(null);
  const landMat = useRef<THREE.MeshStandardMaterial>(null);
  const blockMat = useRef<THREE.MeshStandardMaterial>(null);
  const cloudMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.cloud, flatShading: true, roughness: 1 }), []);
  const n = clamp(night, 0, 1);
  useLayoutEffect(() => {
    if (seaMat.current) seaMat.current.color.copy(SEA).lerp(SEA_NIGHT, n);
    if (landMat.current) landMat.current.color.copy(LAND).lerp(LAND_NIGHT, n);
    if (blockMat.current) blockMat.current.color.copy(BLOCKS_DAY).lerp(BLOCKS_NIGHT, n);
    cloudMat.color.copy(CLOUD).lerp(CLOUD_NIGHT, n);
  }, [n, cloudMat]);

  useLayoutEffect(() => {
    const im = inst.current;
    if (!im) return;
    blocks.out.forEach((m, i) => {
      im.setMatrixAt(i, m);
      im.setColorAt(i, blocks.colors[i]);
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }, [blocks]);

  return (
    <group>
      {/* baía */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
        <planeGeometry args={[360, 360]} />
        <meshStandardMaterial ref={seaMat} color={PALETTE.sea} roughness={0.55} metalness={0.05} />
      </mesh>
      {/* faixa de terra/cidade na base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-6, -0.1, -8]} receiveShadow>
        <circleGeometry args={[34, 24]} />
        <meshStandardMaterial ref={landMat} color="#9fb08a" roughness={1} />
      </mesh>
      {/* quarteirões */}
      <instancedMesh ref={inst} args={[undefined, undefined, BLOCKS]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial ref={blockMat} color="#ffffff" roughness={0.95} />
      </instancedMesh>
      {/* Pão de Açúcar e Morro da Urca ao fundo */}
      <mesh geometry={sugarGeo} position={[-46, -0.1, -36]} castShadow>
        <meshStandardMaterial color="#6f7f63" flatShading roughness={0.95} />
      </mesh>
      <mesh position={[-39, 2.6, -30]} scale={[1, 1, 1]} castShadow>
        <sphereGeometry args={[5.2, 8, 6]} />
        <meshStandardMaterial color="#5f7a55" flatShading roughness={0.95} />
      </mesh>
      {/* nuvens: derivam pelo tempo + trilha clouds.drift */}
      {cloudSpec.map((c, i) => {
        const a = ((c.deg + frame * 0.012 * c.speed + drift * 18) * Math.PI) / 180;
        const x = c.radius * Math.sin(a);
        const z = c.radius * Math.cos(a);
        return (
          <group key={i} position={[x, c.height, z]} scale={c.scale}>
            <mesh scale={[1.5, 0.55, 1.0]}>
              <icosahedronGeometry args={[1, 0]} />
              <primitive object={cloudMat} attach="material" />
            </mesh>
            <mesh position={[1.1, -0.1, 0.2]} scale={[1.0, 0.5, 0.8]}>
              <icosahedronGeometry args={[1, 0]} />
              <primitive object={cloudMat} attach="material" />
            </mesh>
            <mesh position={[-1.0, -0.15, -0.1]} scale={[0.85, 0.45, 0.7]}>
              <icosahedronGeometry args={[1, 0]} />
              <primitive object={cloudMat} attach="material" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
