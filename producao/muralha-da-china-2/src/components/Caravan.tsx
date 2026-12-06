import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { isVisible, track } from "../data/scenes";
import { terrain } from "./wallConstants";

// Caravana esquemática no portão-fortaleza (cena 3): camelos low-poly com fardos e dois conductores, em fila,
// esperando as portas abrirem e atravessando a passagem para o norte (fora) em passo de caminhada (≈0,5 u3d/s).
// Visível só quando a cena lista o objeto "caravan".

const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
};

/** Camelo virado para +z (0,9 u3d até a cabeça): corpo, duas corcovas, pescoço, cabeça, 4 pernas, rabo. */
const camelGeometry = () => {
  const hump = new THREE.SphereGeometry(0.17, 6, 5);
  const h1 = hump.clone();
  h1.translate(0, 1.08, 0.22);
  const h2 = hump.clone();
  h2.translate(0, 1.08, -0.2);
  h1.scale(1.25, 1.25, 1.25);
  h2.scale(1.25, 1.25, 1.25);
  return mergeGeometries([
    box(0.4, 0.44, 1.1, 0, 0.82, 0),
    h1,
    h2,
    box(0.14, 0.6, 0.14, 0, 1.16, 0.56).rotateX(-0.45) as THREE.BufferGeometry,
    box(0.17, 0.17, 0.4, 0, 1.48, 0.8),
    box(0.09, 0.6, 0.09, -0.13, 0.3, 0.38),
    box(0.09, 0.6, 0.09, 0.13, 0.3, 0.38),
    box(0.09, 0.6, 0.09, -0.13, 0.3, -0.38),
    box(0.09, 0.6, 0.09, 0.13, 0.3, -0.38),
    box(0.05, 0.36, 0.05, 0, 0.72, -0.6).rotateX(0.5) as THREE.BufferGeometry,
  ]);
};
/** Fardo em cima das corcovas (um só, estreito, para caber no vão das portas abertas). */
const loadGeometry = () => mergeGeometries([box(0.36, 0.24, 0.6, 0, 1.3, 0.02), box(0.12, 0.12, 0.12, 0, 1.46, 0.02)]);
/** Condutor a pé (0,6 u3d). */
const walkerGeometry = () => {
  const head = new THREE.SphereGeometry(0.1, 6, 5);
  head.translate(0, 0.7, 0);
  return mergeGeometries([box(0.26, 0.52, 0.2, 0, 0.38, 0), head, box(0.06, 0.06, 1.1, 0.24, 0.62, 0.3)]);
};

const CAMELS = 4;
const SPACING = 2.0;
const Z0 = 6.2; // z do primeiro camelo antes de as portas abrirem (face sul da fortaleza em z = 5)
const SCALE = 0.8; // esquemático: um pouco menor que a figura humana, para ler como fila e não como primeiro plano
const SPEED = 0.55; // u3d/s (≈1,4 m/s)
const OPEN_FROM = 0.55;

export const Caravan: React.FC = () => {
  const frame = useCurrentFrame();
  const on = isVisible("caravan", frame);
  const geos = useMemo(() => ({ camel: camelGeometry(), load: loadGeometry(), walker: walkerGeometry() }), []);
  const mats = useMemo(
    () => ({
      camel: new THREE.MeshStandardMaterial({ color: "#b8935a", roughness: 0.95, flatShading: true }),
      load: new THREE.MeshStandardMaterial({ color: "#8b3a2a", roughness: 0.95, flatShading: true }),
      walker: new THREE.MeshStandardMaterial({ color: "#5b5f8a", roughness: 0.95, flatShading: true }),
    }),
    [],
  );
  const refs = useRef<(THREE.Group | null)[]>([]);

  // a fila anda desde o frame (global) em que as portas chegaram a OPEN_FROM — achado olhando para trás no tempo
  let since = 0;
  if (on) {
    let f0 = frame;
    while (f0 > 0 && track("gate.open", f0) >= OPEN_FROM) f0 -= 1;
    since = (frame - f0) / 30;
  }
  const dz = SPEED * since;
  const bob = (k: number) => 0.02 * Math.sin(frame * 0.35 + k * 1.9);

  useLayoutEffect(() => {
    refs.current.forEach((g, k) => {
      if (!g) return;
      const isWalker = k >= CAMELS;
      const i = isWalker ? k - CAMELS : k;
      g.position.set(40 + (isWalker ? (i === 0 ? 0.7 : -0.7) : (i % 2 ? 0.14 : -0.14)), terrain(40, Z0) + bob(k), Z0 + i * SPACING + (isWalker ? 0.9 : 0) - dz);
      g.scale.setScalar(SCALE);
      g.rotation.y = Math.PI; // a geometria olha para +z; a fila anda para −z (norte, para fora)
    });
  }, [on, dz, frame]);

  if (!on) return null;
  return (
    <group>
      {Array.from({ length: CAMELS }, (_, k) => (
        <group key={k} ref={(el) => { refs.current[k] = el; }}>
          <mesh geometry={geos.camel} material={mats.camel} castShadow />
          <mesh geometry={geos.load} material={mats.load} castShadow />
        </group>
      ))}
      {[0, 1].map((i) => (
        <group key={`w${i}`} ref={(el) => { refs.current[CAMELS + i] = el; }}>
          <mesh geometry={geos.walker} material={mats.walker} castShadow />
        </group>
      ))}
    </group>
  );
};

/** Ponto de referência do primeiro camelo (para rótulos). */
export const camelHead = (dz = 0): [number, number, number] => [40, terrain(40, Z0) + 1.3, Z0 + 0.7 - dz];
