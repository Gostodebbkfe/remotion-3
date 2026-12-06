import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { rand } from "../utils/animation";
import { terrain } from "./wallConstants";

// Cordilheira low-poly: malha plana deslocada pela função terrain(x, z) (crista em z = 0 onde corre a muralha,
// cristas secundárias ao norte e colinas ao sul), cores por vértice (capim seco → pedra na altura), faces planas.
// Cenário: propositalmente mais simples que a muralha (objeto herói).

const SIZE = { x: 200, z: 230, sx: 150, sz: 165, ox: 10, oz: 10 };

const C = {
  grass: new THREE.Color("#5f7a45"),
  dry: new THREE.Color("#8f8f5e"),
  rock: new THREE.Color("#6e6f68"),
  rockHigh: new THREE.Color("#86857c"),
  valley: new THREE.Color("#4e6a3a"),
};

export const Ridge: React.FC = () => {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(SIZE.x, SIZE.z, SIZE.sx, SIZE.sz);
    g.rotateX(-Math.PI / 2);
    g.translate(SIZE.ox, 0, SIZE.oz);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const y = terrain(x, z);
      pos.setY(i, y);
      // inclinação por diferença finita (para expor rocha nas encostas)
      const slope = Math.hypot(terrain(x + 1.3, z) - y, terrain(x, z + 1.3) - y) / 1.3;
      const t = Math.min(1, y / 13);
      tmp.copy(C.valley).lerp(C.grass, Math.min(1, y / 3)).lerp(C.dry, 0.35 * t).lerp(t > 0.45 ? C.rockHigh : C.rock, Math.max(0, (t - 0.35) / 0.65) * 0.75);
      tmp.lerp(C.rock, Math.min(0.6, Math.max(0, (slope - 0.9) * 0.6)));
      const k = 1 + (rand(`c:${x.toFixed(1)},${z.toFixed(1)}`) - 0.5) * 0.22;
      colors[i * 3] = tmp.r * k;
      colors[i * 3 + 1] = tmp.g * k;
      colors[i * 3 + 2] = tmp.b * k;
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  useLayoutEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.95} metalness={0} flatShading />
    </mesh>
  );
};
