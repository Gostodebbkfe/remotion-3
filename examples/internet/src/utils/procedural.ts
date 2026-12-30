import * as THREE from "three";

// Geometria procedural: nada de modelos importados — o mapa, os continentes, o globo e os
// cabos são gerados por código a partir de uma semente, então o resultado é determinístico
// (o mesmo frame renderizado de novo dá exatamente a mesma malha) e leve de versionar.
//
// 1) value noise 2D com hash inteiro + interpolação suavizada (sem textura, sem tabela
//    externa): base para relevo, recorte de costa e posições espalhadas;
// 2) `continentGeometry`: plano subdividido deslocado em Y, com máscara de costa que zera
//    a altura nas bordas (a ilha "morre" no nível do mar sem precisar de paredes);
// 3) `tubeAlong`: TubeGeometry sobre uma Catmull-Rom (o cabo submarino deixa de ser uma
//    fila de caixas e passa a ser uma curva contínua);
// 4) `globeGeometry`: icosaedro subdividido com deslocamento pelo mesmo noise (continentes
//    em relevo, sem precisar de patches colados por cima).

/** PRNG determinístico (mulberry32) — usado no lugar de Math.random em todo o projeto. */
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Hash inteiro → [0,1). */
const hash2 = (x: number, y: number, seed: number) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Value noise 2D com interpolação suavizada. Retorna [0,1). */
export const noise2 = (x: number, y: number, seed = 1) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = smooth(x - xi);
  const yf = smooth(y - yi);
  const v00 = hash2(xi, yi, seed);
  const v10 = hash2(xi + 1, yi, seed);
  const v01 = hash2(xi, yi + 1, seed);
  const v11 = hash2(xi + 1, yi + 1, seed);
  const a = v00 + (v10 - v00) * xf;
  const b = v01 + (v11 - v01) * xf;
  return a + (b - a) * yf;
};

/** Soma de três oitavas: manchas grandes + detalhe médio + granulação. */
export const fbm = (x: number, y: number, seed = 1, octaves = 3) => {
  let v = 0;
  let amp = 1;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    v += noise2(x * freq, y * freq, seed + i * 17) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.1;
  }
  return v / norm;
};

export type ContinentOptions = {
  seed?: number;
  width: number;
  depth: number;
  segments?: number;
  height?: number;
  /** Fração da borda em que a costa desce até o nível do mar. */
  coast?: number;
};

/** Placa de continente com relevo e costa recortada (BufferGeometry não indexada). */
export const continentGeometry = ({ seed = 7, width, depth, segments = 26, height = 0.42, coast = 0.22 }: ContinentOptions) => {
  const geo = new THREE.PlaneGeometry(width, depth, segments, segments);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const halfW = width / 2;
  const halfD = depth / 2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    // máscara retangular suavizada: 0 na borda, 1 no miolo
    const edgeX = Math.min(1, (1 - Math.abs(x) / halfW) / coast);
    const edgeZ = Math.min(1, (1 - Math.abs(z) / halfD) / coast);
    const mask = smooth(Math.min(1, Math.min(edgeX, edgeZ)));
    const relief = fbm(x * 0.28 + 10, z * 0.28 + 10, seed, 3);
    const coastNoise = fbm(x * 0.16, z * 0.16, seed + 91, 2);
    const h = (0.35 + relief * 0.9) * mask * height * (0.75 + coastNoise * 0.5);
    pos.setY(i, h);
  }
  geo.deleteAttribute("uv");
  const flat = geo.toNonIndexed();
  geo.dispose();
  flat.computeVertexNormals();
  return flat;
};

/** Tubo contínuo por uma lista de pontos (cabo, fios, órbitas). */
export const tubeAlong = (points: [number, number, number][], radius: number, tubular = 96, radial = 8) => {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, tubular, radius, radial, false);
};

/** Curva suave usada para posicionar pacotes ao longo de um cabo. */
export const curveAlong = (points: [number, number, number][]) =>
  new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));

/** Globo com continentes em relevo E cor por vértice (oceano azul, terra verde). */
export const globeGeometry = (radius: number, detail = 4, seed = 3) => {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const ocean = new THREE.Color("#164a80");
  const shallow = new THREE.Color("#2f7fc9");
  const land = new THREE.Color("#3f8f5f");
  const high = new THREE.Color("#7ec27a");
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    v.set(pos.getX(i), pos.getY(i), pos.getZ(i));
    const dir = v.clone().normalize();
    // duas escalas: continentes grandes + recorte costeiro
    const n = fbm(dir.x * 1.7 + 4, dir.z * 1.7 + 4, seed, 3) * 0.7 + fbm(dir.x * 4.5, dir.z * 4.5, seed + 31, 2) * 0.3;
    const isLand = n > 0.47;
    const h = isLand ? (n - 0.47) * 1.9 : 0;
    v.copy(dir).multiplyScalar(radius * (1 + h * 0.18));
    pos.setXYZ(i, v.x, v.y, v.z);
    if (isLand) c.copy(land).lerp(high, Math.min(1, h * 2.2));
    else c.copy(ocean).lerp(shallow, Math.min(1, n * 1.6));
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
};

/** Pontos espalhados numa área (para instancing de partículas e detalhes). */
export const scatter = (seed: number, count: number, width: number, depth: number, y = 0) => {
  const r = rng(seed);
  return Array.from({ length: count }, () => [((r() - 0.5) * width) as number, y, ((r() - 0.5) * depth) as number] as [number, number, number]);
};
