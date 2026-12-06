import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Vec3 } from "../utils/animation";
import { makeFlameMaterial, makeSmokeTexture, makeSoftTexture, U } from "./wallMaterials";

// Fogueira de braseiro: chama procedural (aditiva, sempre de frente para a câmera), halo, luz pontual quente
// tremulante e fumaça em sprites que sobem. `intensity` 0..1 (acende/apaga), `smoke` 0..1 (coluna de fumaça),
// `light` 0..1 (força da luz). Tudo função do frame (determinístico).

type Props = { position: Vec3; intensity?: number; smoke?: number; light?: number; scale?: number; seed?: number; lightDistance?: number };

let softTex: THREE.Texture | null = null;
let smokeTex: THREE.Texture | null = null;
const getTextures = () => {
  if (!softTex) softTex = makeSoftTexture("rgba(255,230,180,1)", "rgba(255,150,60,0.5)");
  if (!smokeTex) smokeTex = makeSmokeTexture();
  return { soft: softTex, smoke: smokeTex };
};

export const Fire: React.FC<Props> = ({ position, intensity = 1, smoke = 0, light = 1, scale = 1, seed = 0, lightDistance = 14 }) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);
  const flameRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const mat = useMemo(() => makeFlameMaterial(), []);
  const tex = useMemo(() => getTextures(), []);
  // plano com a base na origem: a chama nasce no braseiro
  const flameGeometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1);
    g.translate(0, 0.5, 0);
    return g;
  }, []);
  const t = frame / 30;
  const flicker = 0.82 + 0.12 * Math.sin(t * 9.1 + seed * 2.3) + 0.06 * Math.sin(t * 23.7 + seed * 5.1);
  const on = Math.max(0, Math.min(1, intensity));

  useLayoutEffect(() => {
    U.uTime.value = t;
    mat.uniforms.uIntensity.value = on * (0.75 + 0.35 * flicker);
    if (flameRef.current && camera) flameRef.current.quaternion.copy(camera.quaternion);
    if (lightRef.current) lightRef.current.intensity = 9 * on * light * flicker;
  }, [t, on, flicker, light, mat, camera]);

  if (on <= 0.01 && smoke <= 0.01) return null;
  const smokeSprites = [0, 1, 2].map((i) => {
    const phase = ((t * 0.45 + i / 3 + seed * 0.21) % 1);
    const rise = phase * 3.2 * scale;
    const drift = phase * phase * 1.2 * scale * (i % 2 ? 1 : -0.6);
    const o = smoke * on * (1 - phase) * 0.3;
    const sz = (0.9 + phase * 2.2) * scale;
    const warm = i === 0;
    return (
      <sprite key={i} position={[position[0] + drift, position[1] + 0.5 * scale + rise, position[2] + drift * 0.4]} scale={[sz, sz, 1]}>
        <spriteMaterial map={tex.smoke} color={warm ? "#c9956a" : "#8d9099"} transparent opacity={o} depthWrite={false} />
      </sprite>
    );
  });

  return (
    <group position={position}>
      <mesh ref={flameRef} material={mat} geometry={flameGeometry} scale={[0.9 * scale, 1.35 * scale, 1]} />
      <sprite scale={[2.4 * scale, 2.4 * scale, 1]} position={[0, 0.45 * scale, 0]}>
        <spriteMaterial map={tex.soft} color="#ff9a3c" transparent opacity={0.5 * on * flicker} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      {light > 0.01 ? <pointLight ref={lightRef} color="#ff8a2a" distance={lightDistance} decay={2} position={[0, 0.6 * scale, 0]} /> : null}
      {smokeSprites}
    </group>
  );
};
