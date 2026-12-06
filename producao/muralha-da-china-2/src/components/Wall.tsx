import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { CUT_X, TOWERS, WALL_X, crest } from "./wallConstants";
import { U, makeBrickTexture, makeCapTexture, makeEarthTexture, makeWallMaterial } from "./wallMaterials";

// A MURALHA — objeto herói. Corpo em loft do perfil transversal (base 2,6 · topo 2,3 · altura 3,0 · parapeitos
// 0,55) ao longo da crista, com UVs em u3d para a textura de tijolo; ameias instanciadas nos parapeitos; material
// com uEra (tijolo Ming ↔ terra socada Qin) e base de pedra; corte transversal (cena 6) por plano de recorte +
// tampa de seção texturizada.

/** Perfil fechado (z, y): face sul, parapeito sul, passeio, parapeito norte, face norte. */
export const PROFILE: [number, number][] = [
  [-1.3, 0], [-1.15, 3.0], [-1.15, 3.55], [-0.95, 3.55], [-0.95, 3.0], [0.95, 3.0], [0.95, 3.55], [1.15, 3.55], [1.15, 3.0], [1.3, 0],
];
const TILE = 0.8; // u3d por repetição da textura (2 m)
export const BASE_DROP = 0.2;

/** Plano de recorte do corte transversal (clipping local): tudo com x > CUT_X some quando o corte está aberto. */
export const CUT_PLANE = new THREE.Plane(new THREE.Vector3(-1, 0, 0), CUT_X);
export const CUT_FAR = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1000);

export const wallBaseY = (x: number) => crest(x) - BASE_DROP;

export const Wall: React.FC = () => {
  const frame = useCurrentFrame();
  const era = Math.min(1, Math.max(0, track("wall.era", frame, 1)));
  const cut = Math.min(1, Math.max(0, track("cut.reveal", frame, 0)));

  const textures = useMemo(() => ({ brick: makeBrickTexture(), earth: makeEarthTexture(), cap: makeCapTexture() }), []);
  const materials = useMemo(
    () => ({
      body: makeWallMaterial(textures.brick, textures.earth, CUT_PLANE),
      merlon: new THREE.MeshStandardMaterial({ map: textures.brick, roughness: 0.92, metalness: 0, clippingPlanes: [CUT_PLANE] }),
      cap: new THREE.MeshStandardMaterial({ map: textures.cap, roughness: 0.95, metalness: 0, side: THREE.DoubleSide }),
    }),
    [textures],
  );

  const geometry = useMemo(() => {
    const n = Math.round(WALL_X[1] - WALL_X[0]);
    const pos: number[] = [];
    const uv: number[] = [];
    // distância acumulada ao longo do perfil (para v)
    const acc: number[] = [0];
    for (let i = 1; i <= PROFILE.length; i++) {
      const a = PROFILE[i - 1];
      const b = PROFILE[i % PROFILE.length];
      acc.push(acc[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    const push = (x: number, p: [number, number], v: number) => {
      pos.push(x, wallBaseY(x) + p[1], p[0]);
      uv.push(x / TILE, v / TILE);
    };
    for (let i = 0; i < n; i++) {
      const x0 = WALL_X[0] + i, x1 = x0 + 1;
      for (let e = 0; e < PROFILE.length - 1; e++) {
        // pula a face inferior (fechamento do perfil), nunca visível
        const a = PROFILE[e], b = PROFILE[e + 1];
        const va = acc[e], vb = acc[e + 1];
        push(x0, a, va); push(x1, a, va); push(x1, b, vb);
        push(x0, a, va); push(x1, b, vb); push(x0, b, vb);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    return g;
  }, []);

  /** Ameias: [x, z] nas duas bordas dos parapeitos (pulando as torres, que têm as suas). */
  const merlons = useMemo(() => {
    const out: [number, number][] = [];
    for (let x = WALL_X[0] + 0.6; x < WALL_X[1] - 0.4; x += 1.1) {
      if (TOWERS.some((t) => Math.abs(x - t.x) < 2.4)) continue;
      out.push([x, -1.05], [x, 1.05]);
    }
    return out;
  }, []);

  const capGeometry = useMemo(() => {
    const shape = new THREE.Shape(PROFILE.map(([z, y]) => new THREE.Vector2(-z, y)));
    const g = new THREE.ShapeGeometry(shape);
    const p = g.attributes.position as THREE.BufferAttribute;
    const uvArr = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      uvArr[i * 2] = (p.getX(i) + 1.3) / 2.6;
      uvArr[i * 2 + 1] = p.getY(i) / 3.55;
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
    g.rotateY(Math.PI / 2); // normal +x (leste), X do shape → −z do mundo (perfil simétrico)
    return g;
  }, []);

  const merlonGeometry = useMemo(() => {
    const g = new THREE.BoxGeometry(0.5, 0.55, 0.22);
    g.translate(0, 0.275, 0);
    return g;
  }, []);
  const inst = useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const s = useMemo(() => new THREE.Vector3(), []);

  useLayoutEffect(() => {
    U.uEra.value = era;
    const plane = cut > 0.02 ? CUT_PLANE : CUT_FAR;
    materials.body.clippingPlanes = [plane];
    materials.merlon.clippingPlanes = [plane];
    const mesh = inst.current;
    if (!mesh) return;
    // ameias crescem com a era (0 = muro de terra, sem ameias; 1 = tijolo Ming)
    const k = Math.max(0.001, era);
    s.set(1, k, 1);
    merlons.forEach(([x, z], i) => {
      v.set(x, wallBaseY(x) + 3.55, z);
      m.compose(v, q, s);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [era, cut, materials, merlons, m, q, v, s]);

  return (
    <group>
      <mesh geometry={geometry} material={materials.body} castShadow receiveShadow />
      <instancedMesh ref={inst} args={[merlonGeometry, materials.merlon, merlons.length]} castShadow />
      {/* tampa da seção transversal */}
      <mesh geometry={capGeometry} material={materials.cap} position={[CUT_X + 0.01, wallBaseY(CUT_X), 0]} visible={cut > 0.02} />
    </group>
  );
};
