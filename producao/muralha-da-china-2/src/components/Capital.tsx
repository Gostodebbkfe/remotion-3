import { useLayoutEffect, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { clamp, rand } from "../utils/animation";
import { CAPITAL_SIZE, terrain } from "./wallConstants";
import { makeSoftTexture } from "./wallMaterials";

// Capital low-poly ao sul da muralha (dentro): conjunto de casas com telhado de quatro águas dentro de uma
// quadra murada. De dia, creme e telhado cinza; de noite, janelas acesas (emissivas) e, com a trilha
// capital.alert (cena 3), as luzes se acendem todas + um brilho quente sobre a cidade — o aviso chegou.

const { x0, x1, z0, z1 } = CAPITAL_SIZE;
const HOUSES = 18;

export const Capital: React.FC = () => {
  const frame = useCurrentFrame();
  const night = clamp(track("night.amount", frame, 1), 0, 1);
  const alert = clamp(track("capital.alert", frame, 0), 0, 1);
  const glow = Math.max(0.25, alert) * night;

  const spots = useMemo(
    () =>
      Array.from({ length: HOUSES }, (_, i) => {
        const col = i % 6, row = Math.floor(i / 6);
        const x = x0 + 2 + col * ((x1 - x0 - 4) / 5) + (rand(`cx:${i}`) - 0.5) * 1.2;
        const z = z0 + 2 + row * ((z1 - z0 - 4) / 2) + (rand(`cz:${i}`) - 0.5) * 1.2;
        const w = 1.4 + rand(`cw:${i}`) * 1.2, d = 1.2 + rand(`cd:${i}`) * 1.0, h = 0.9 + rand(`ch:${i}`) * 0.7;
        return { x, z, y: terrain(x, z), w, d, h };
      }),
    [],
  );
  const mats = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ color: "#d9cdb3", roughness: 0.9, flatShading: true }),
      roof: new THREE.MeshStandardMaterial({ color: "#4a4e55", roughness: 0.8, flatShading: true }),
      wall: new THREE.MeshStandardMaterial({ color: "#9a948a", roughness: 0.92, flatShading: true }),
      window: new THREE.MeshBasicMaterial({ color: "#ffb257", transparent: true, opacity: 0 }),
    }),
    [],
  );
  const roofGeo = useMemo(() => {
    const g = new THREE.ConeGeometry(0.5, 1, 4, 1);
    g.rotateY(Math.PI / 4);
    g.translate(0, 0.5, 0);
    return g;
  }, []);
  const windowGeo = useMemo(() => new THREE.PlaneGeometry(0.28, 0.3), []);
  const soft = useMemo(() => makeSoftTexture("rgba(255,200,120,0.9)", "rgba(255,170,80,0.35)"), []);
  useLayoutEffect(() => {
    mats.window.opacity = glow;
  }, [glow, mats]);

  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const W = x1 - x0, D = z1 - z0;
  const wallGeo = useMemo(() => ({ x: new THREE.BoxGeometry(W, 1.0, 0.5), z: new THREE.BoxGeometry(0.5, 1.0, D) }), []);
  const wallY = (x: number, z: number) => terrain(x, z) + 0.3;

  return (
    <group>
      {spots.map((s, i) => (
        <group key={i} position={[s.x, s.y, s.z]}>
          <mesh material={mats.body} position={[0, s.h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[s.w, s.h, s.d]} />
          </mesh>
          <mesh geometry={roofGeo} material={mats.roof} position={[0, s.h, 0]} scale={[s.w * 1.25, s.h * 0.55, s.d * 1.25]} castShadow />
          <mesh geometry={windowGeo} material={mats.window} position={[0, s.h * 0.5, s.d / 2 + 0.01]} />
        </group>
      ))}
      {/* quadra murada */}
      <mesh geometry={wallGeo.x} material={mats.wall} position={[cx, wallY(cx, z0), z0]} />
      <mesh geometry={wallGeo.x} material={mats.wall} position={[cx, wallY(cx, z1), z1]} />
      <mesh geometry={wallGeo.z} material={mats.wall} position={[x0, wallY(x0, cz), cz]} />
      <mesh geometry={wallGeo.z} material={mats.wall} position={[x1, wallY(x1, cz), cz]} />
      {/* brilho quente sobre a cidade quando o aviso chega */}
      {glow > 0.02 ? (
        <sprite position={[cx, terrain(cx, cz) + 2.5, cz]} scale={[W * 2.2, W * 1.4, 1]}>
          <spriteMaterial map={soft} color="#ffb866" transparent opacity={0.42 * glow} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ) : null}
    </group>
  );
};
