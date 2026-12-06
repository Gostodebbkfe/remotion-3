import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { Fire } from "./Fire";
import { U, makeBrickTexture, makeEarthTexture, makeWallMaterial } from "./wallMaterials";
import { BRAZIER_Z, CUT_X, SENTRY_INDEX, TOWERS, WALL } from "./wallConstants";
import { CUT_FAR, CUT_PLANE } from "./Wall";

// TORRES DE VIGIA — parte do objeto herói. Base oca de tijolo com arcos (o passeio da muralha atravessa),
// plataforma com ameias, pavimento superior coberto (só na era Ming: uEra = 1) e 5 braseiros de pedra na borda
// sul. A torre da sentinela (índice SENTRY_INDEX) acende conforme `fire.count`; as demais, conforme
// `relay.progress` (cadeia da cena 3). De dia a chama quase não aparece; a fumaça continua.

/** Laje com arco: retângulo w×h (centrado em x, de y=0 a h) com um arco de largura aw e altura ah (vértice). */
const archSlab = (w: number, h: number, aw: number, ah: number, depth: number) => {
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0);
  shape.lineTo(w / 2, 0);
  shape.lineTo(w / 2, h);
  shape.lineTo(-w / 2, h);
  shape.closePath();
  const hole = new THREE.Path();
  const r = aw / 2;
  hole.moveTo(-r, 0.02);
  hole.lineTo(-r, ah - r);
  hole.absarc(0, ah - r, r, Math.PI, 0, true);
  hole.lineTo(r, 0.02);
  hole.closePath();
  shape.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  // mesma escala de textura da muralha (u = u3d / 0,8): tijolos do mesmo tamanho nos dois
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 0.8, uv.getY(i) / 0.8);
  g.computeVertexNormals();
  return g;
};

const H = WALL.towerHeight; // 4,8
const T = WALL.towerSize; // 4,0

export const Towers: React.FC = () => {
  const frame = useCurrentFrame();
  const era = clamp(track("wall.era", frame, 1), 0, 1);
  const fireCount = track("fire.count", frame, 0);
  const relay = clamp(track("relay.progress", frame, 0), 0, 1);
  const smoke = clamp(track("smoke.amount", frame, 0), 0, 1);
  const cut = clamp(track("cut.reveal", frame, 0), 0, 1);
  const beacon = clamp(track("beacon.on", frame, 1), 0, 1);

  const textures = useMemo(() => ({ brick: makeBrickTexture(), earth: makeEarthTexture() }), []);
  const material = useMemo(() => makeWallMaterial(textures.brick, textures.earth), [textures]);
  const roofMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3f444c", roughness: 0.8, metalness: 0.05, flatShading: true }), []);
  const stoneMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8d887c", roughness: 0.95, flatShading: true }), []);
  const darkMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color: "#10141c" }), []);

  const geos = useMemo(
    () => ({
      ns: archSlab(T, H, 1.3, 2.6, 0.5),
      ew: archSlab(3.0, H, 2.4, 3.15, 0.5),
      slab: new THREE.BoxGeometry(T + 0.2, 0.3, T + 0.2),
      storey: new THREE.BoxGeometry(2.6, 1.3, 2.6),
      roof: (() => {
        const g = new THREE.ConeGeometry(2.15, 1.0, 4, 1);
        g.rotateY(Math.PI / 4);
        return g;
      })(),
      brazier: new THREE.CylinderGeometry(0.2, 0.15, 0.26, 8),
      merlon: (() => {
        const g = new THREE.BoxGeometry(0.5, 0.5, 0.22);
        g.translate(0, 0.25, 0);
        return g;
      })(),
      window: new THREE.PlaneGeometry(0.5, 0.7),
    }),
    [],
  );
  const merlonSpots: [number, number, number][] = useMemo(() => {
    const out: [number, number, number][] = [];
    const e = T / 2 + 0.05;
    for (const k of [-1.5, -0.5, 0.5, 1.5]) {
      out.push([k, e, 0], [k, -e, 0], [e, k, Math.PI / 2], [-e, k, Math.PI / 2]);
    }
    return out;
  }, []);
  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useLayoutEffect(() => {
    U.uEra.value = era;
    material.clippingPlanes = [cut > 0.02 ? CUT_PLANE : CUT_FAR];
    const k = Math.max(0.001, era);
    s.set(1, k, 1);
    refs.current.forEach((mesh) => {
      if (!mesh) return;
      merlonSpots.forEach(([x, z, rot], i) => {
        q.setFromAxisAngle(up, rot);
        v.set(x, H + 0.3, z);
        m.compose(v, q, s);
        mesh.setMatrixAt(i, m);
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
  }, [era, cut, material, merlonSpots, m, q, v, s, up]);

  // quais braseiros estão acesos em cada torre (0..5) e a intensidade
  const lit = (i: number): number[] => {
    const out = [0, 0, 0, 0, 0];
    if (i === SENTRY_INDEX) {
      // v2: a fogueira de aviso acende sozinha com `beacon.on` (3 braseiros em cascata); `fire.count` (v1) fica em 0
      const n = Math.min(5, Math.max(0, fireCount, beacon * 3));
      for (let b = 0; b < 5; b++) out[b] = clamp(n - b, 0, 1);
      return out;
    }
    const start = i === 1 || i === 3 ? 0.3 : 0.66;
    const k = clamp((relay - start) / 0.14, 0, 1);
    for (let b = 0; b < 5; b++) out[b] = clamp(k * 5 - b, 0, 1);
    return out;
  };
  // de dia a chama lê menos que à noite: fator 0,75 (v2: a fogueira da cena 7 é de dia e precisa aparecer)
  const dayFlame = 0.75 + 0.25 * Math.max(beacon, fireCount > 0 ? 1 : 0, relay > 0 ? 1 : 0);
  const daySmoke = Math.max(beacon, Math.min(1, fireCount), relay);

  return (
    <group>
      {TOWERS.map((t, i) => {
        const y0 = t.y - 0.2;
        const litHere = lit(i);
        const towerClipped = cut > 0.02 && t.x > CUT_X;
        const anyLit = litHere.some((x) => x > 0.02);
        const litCount = litHere.reduce((a, b) => a + b, 0);
        return (
          <group key={i} position={[t.x, y0, 0]}>
            {/* paredes com arcos: sul (+z) e norte (−z) */}
            <mesh geometry={geos.ns} material={material} position={[0, 0, T / 2 - 0.25]} castShadow receiveShadow />
            <mesh geometry={geos.ns} material={material} position={[0, 0, -T / 2 - 0.25]} castShadow receiveShadow />
            {/* oeste/leste: a muralha atravessa por um arco maior */}
            <mesh geometry={geos.ew} material={material} position={[-T / 2 - 0.25, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow />
            <mesh geometry={geos.ew} material={material} position={[T / 2 + 0.25, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow />
            {/* plataforma */}
            <mesh geometry={geos.slab} material={material} position={[0, H + 0.15, 0]} castShadow receiveShadow />
            <instancedMesh ref={(el) => { refs.current[i] = el; }} args={[geos.merlon, material, merlonSpots.length]} castShadow />
            {/* pavimento superior coberto (Ming) */}
            <group visible={era > 0.5} position={[0, H + 0.3, 0]}>
              <mesh geometry={geos.storey} material={material} position={[0, 0.65, 0]} castShadow />
              <mesh geometry={geos.window} material={darkMaterial} position={[-0.6, 0.7, 1.31]} />
              <mesh geometry={geos.window} material={darkMaterial} position={[0.6, 0.7, 1.31]} />
              <mesh geometry={geos.window} material={darkMaterial} position={[-0.6, 0.7, -1.31]} rotation={[0, Math.PI, 0]} />
              <mesh geometry={geos.window} material={darkMaterial} position={[0.6, 0.7, -1.31]} rotation={[0, Math.PI, 0]} />
              <mesh geometry={geos.roof} material={roofMaterial} position={[0, 1.3 + 0.5, 0]} castShadow />
            </group>
            {/* 5 braseiros de pedra na borda sul + fogueiras (a torre some no corte: as fogueiras também) */}
            {towerClipped ? null : litHere.map((k, b) => {
              const bx = -1.4 + b * 0.7;
              return (
                <group key={b}>
                  <mesh geometry={geos.brazier} material={stoneMaterial} position={[bx, H + 0.3 + 0.13, BRAZIER_Z]} visible={era > 0.5} />
                  {/* posição RELATIVA ao grupo da torre (origem na base da torre) */}
                  <Fire position={[bx, H + 0.55, BRAZIER_Z]} intensity={k * dayFlame} smoke={anyLit ? Math.max(smoke, 0.6) * k * daySmoke : 0} light={b === 0 ? 0.45 + 0.14 * litCount : 0} scale={i === SENTRY_INDEX ? 0.6 : 0.9} seed={i * 7 + b} lightDistance={i === SENTRY_INDEX ? 10 : 16} />
                </group>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};
