import { useLayoutEffect, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { SEA_X } from "./wallConstants";

// Mar a leste (Bohai, esquemático): plano azul que começa em SEA_X — o terreno afunda ali (veja terrain()).
// De dia azul-petróleo com brilho suave; de noite quase preto com o reflexo da lua (faixa de sprites aditivos).

const X0 = SEA_X - 2;
const X1 = 124;
const Z0 = -125;
const Z1 = 130;
const DAY = new THREE.Color("#2f7fb0");
const NIGHT = new THREE.Color("#0c1a2c");

export const Sea: React.FC = () => {
  const frame = useCurrentFrame();
  const night = clamp(track("night.amount", frame, 1), 0, 1);
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2f7fb0", roughness: 0.3, metalness: 0.15 }), []);
  useLayoutEffect(() => {
    material.color.copy(DAY).lerp(NIGHT, night);
  }, [night, material]);
  const geometry = useMemo(() => new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, 1, 1), []);
  return (
    <group>
      <mesh geometry={geometry} material={material} rotation={[-Math.PI / 2, 0, 0]} position={[(X0 + X1) / 2, 0.12, (Z0 + Z1) / 2]} receiveShadow />
    </group>
  );
};
