import * as THREE from "three";
import { rand } from "../utils/animation";

// Texturas e materiais do diorama da muralha. Tudo procedural (canvas) — o render não depende de rede.
// Uniforms compartilhados: uEra (1 = tijolo Ming, 0 = terra socada Qin) e uTime (segundos do vídeo).

export const U = { uEra: { value: 1 }, uTime: { value: 0 } };

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

const toTexture = (c: HTMLCanvasElement, repeat = true) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
};

/** Tijolo queimado cinza-azulado em fiadas alternadas (262 px = 1 u3d). Juntas de argamassa claras. */
export const makeBrickTexture = () => {
  const c = canvas(512, 512);
  const g = c.getContext("2d")!;
  g.fillStyle = "#a9a69c"; // junta
  g.fillRect(0, 0, 512, 512);
  const bw = 64, bh = 26, gap = 4;
  for (let row = 0; row * (bh + gap) < 512 + bh; row++) {
    const off = row % 2 ? (bw + gap) / 2 : 0;
    for (let col = -1; col * (bw + gap) < 512 + bw; col++) {
      const k = rand(`b:${row}:${col}`);
      const base = 128 + (k - 0.5) * 36;
      g.fillStyle = `rgb(${Math.round(base * 0.96)},${Math.round(base * 1.0)},${Math.round(base * 1.02)})`;
      g.fillRect(col * (bw + gap) + off, row * (bh + gap), bw, bh);
      // leve sombreado na base de cada tijolo
      g.fillStyle = "rgba(0,0,0,0.10)";
      g.fillRect(col * (bw + gap) + off, row * (bh + gap) + bh - 5, bw, 5);
    }
  }
  return toTexture(c);
};

/** Terra socada (hangtu): faixas horizontais ocre, cada camada com tom próprio e uma linha de rechego escura. */
export const makeEarthTexture = () => {
  const c = canvas(256, 512);
  const g = c.getContext("2d")!;
  const layer = 92; // px por camada (~0,36 u3d em escala relativa — camadas grossas para ler de longe)
  let row = 0;
  for (let y = 0; y < 512; y += layer, row++) {
    const k = rand(`e:${y}`);
    // alterna tom claro/escuro entre camadas (v2: as camadas de terra socada precisam ler bem de perto e de longe)
    const base = row % 2 ? 182 : 158;
    const r = base + (k - 0.5) * 22, gg = base - 30 + (k - 0.5) * 18, b = base - 72 + (k - 0.5) * 14;
    g.fillStyle = `rgb(${r | 0},${gg | 0},${b | 0})`;
    g.fillRect(0, y, 256, layer);
    // linha clara no topo e junta escura embaixo de cada camada socada
    g.fillStyle = "rgba(255,240,210,0.28)";
    g.fillRect(0, y, 256, 3);
    g.fillStyle = "rgba(70,50,30,0.62)";
    g.fillRect(0, y + layer - 5, 256, 5);
    // grãos
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(90,70,40,${0.15 + rand(`g:${y}:${i}`) * 0.25})`;
      g.fillRect(rand(`gx:${y}:${i}`) * 256, y + rand(`gy:${y}:${i}`) * layer, 2, 2);
    }
  }
  return toTexture(c);
};

/** Sprite suave (gradiente radial) para fumaça, halo e clarão. */
export const makeSoftTexture = (inner = "rgba(255,255,255,1)", mid = "rgba(255,255,255,0.45)") => {
  const c = canvas(128, 128);
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.4, mid);
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** Fumaça: borrão irregular com vários círculos sobrepostos. */
export const makeSmokeTexture = () => {
  const c = canvas(128, 128);
  const g = c.getContext("2d")!;
  for (let i = 0; i < 9; i++) {
    const x = 30 + rand(`sx:${i}`) * 68, y = 30 + rand(`sy:${i}`) * 68, r = 18 + rand(`sr:${i}`) * 26;
    const grad = g.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, "rgba(255,255,255,0.32)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** Tampa da seção transversal: z ∈ [-1.3, 1.3] → largura, y ∈ [0, 3.55] → altura (100 px por u3d). */
export const makeCapTexture = () => {
  const W = 260, H = 355;
  const c = canvas(W, H);
  const g = c.getContext("2d")!;
  // miolo: pedra e terra
  g.fillStyle = "#9c8a66";
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) {
    g.fillStyle = rand(`cap:${i}`) > 0.5 ? "rgba(120,110,95,0.8)" : "rgba(160,140,100,0.7)";
    const r = 3 + rand(`capr:${i}`) * 7;
    g.beginPath();
    g.arc(rand(`capx:${i}`) * W, rand(`capy:${i}`) * H, r, 0, Math.PI * 2);
    g.fill();
  }
  // paramentos de tijolo (0,55 u3d de cada lado, até y = 3,0) e parapeitos (até 3,55, de 0,95 a 1,3)
  const brick = (x: number, y: number, w: number, h: number) => {
    g.fillStyle = "#6b6d6a";
    g.fillRect(x, y, w, h);
    const bh = 9, bw = 22;
    for (let yy = y; yy < y + h; yy += bh) {
      const off = ((yy - y) / bh) % 2 ? bw / 2 : 0;
      for (let xx = x - bw; xx < x + w; xx += bw) {
        const k = 120 + (rand(`cb:${xx}:${yy}`) - 0.5) * 30;
        g.fillStyle = `rgb(${k | 0},${(k + 2) | 0},${(k + 4) | 0})`;
        g.fillRect(Math.max(x, xx + off), yy + 1, Math.min(bw - 2, x + w - xx - off), bh - 2);
      }
    }
  };
  // canvas: y=0 é o TOPO (v=1). Convenção: y_px = (3.55 - y_u3d) * 100
  brick(0, 55, 70, 200); // paramento esquerdo (z negativo), de y=3,0 até a base de pedra
  brick(W - 70, 55, 70, 200); // paramento direito
  brick(0, 0, 70, 55); // parapeito esquerdo
  brick(W - 70, 0, 70, 55); // parapeito direito
  // base de pedra (y < 0,6): blocos grandes
  g.fillStyle = "#8d897f";
  g.fillRect(0, H - 60, W, 60);
  g.strokeStyle = "#5e5a52";
  g.lineWidth = 2;
  for (let xx = 0; xx < W; xx += 52) {
    g.beginPath(); g.moveTo(xx, H - 60); g.lineTo(xx, H); g.stroke();
  }
  g.beginPath(); g.moveTo(0, H - 30); g.lineTo(W, H - 30); g.stroke();
  // piso do passeio
  g.fillStyle = "#7a7c78";
  g.fillRect(70, 0, W - 140, 10);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** Material da muralha/torres: tijolo (uEra=1) ↔ terra socada (uEra=0), base de pedra, juntas claras. */
export const makeWallMaterial = (brick: THREE.Texture, earth: THREE.Texture, clip?: THREE.Plane) => {
  const m = new THREE.MeshStandardMaterial({ map: brick, roughness: 0.92, metalness: 0, color: "#ffffff" });
  if (clip) {
    m.clippingPlanes = [clip];
    m.clipShadows = true;
  }
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uEra = U.uEra;
    shader.uniforms.earthMap = { value: earth };
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uEra;\nuniform sampler2D earthMap;")
      .replace(
        "#include <map_fragment>",
        `#ifdef USE_MAP
  vec4 brickC = texture2D( map, vMapUv );
  vec4 earthC = texture2D( earthMap, vMapUv );
  float d = vMapUv.y * 0.8;
  vec3 col = mix( earthC.rgb, brickC.rgb, uEra );
  float base = 1.0 - smoothstep( 0.55, 0.65, d );
  float jx = step( 0.93, fract( vMapUv.x * 1.6 ) );
  float jy = step( 0.90, fract( d / 0.6 ) );
  vec3 stoneC = vec3( 0.58, 0.56, 0.51 ) * ( 1.0 - 0.35 * max( jx, jy ) );
  col = mix( col, stoneC, base * mix( 0.3, 1.0, uEra ) );
  diffuseColor.rgb *= col;
#endif`,
      );
  };
  m.customProgramCacheKey = () => "wall-era";
  return m;
};

/** Material da chama (aditivo, ruído procedural, sem dependência de luz). */
export const makeFlameMaterial = () => {
  const m = new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uIntensity: { value: 1 }, uScale: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uIntensity; varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
      float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.1; a *= 0.5; } return v; }
      void main() {
        vec2 p = vUv;
        float n = fbm(vec2(p.x * 3.0 + 7.0, p.y * 2.5 - uTime * 2.4));
        float n2 = fbm(vec2(p.x * 6.0 - 3.0, p.y * 5.0 - uTime * 3.8));
        float cx = 0.5 + (n - 0.5) * 0.5 * p.y;
        float dx = abs(p.x - cx) / (0.40 * (1.0 - 0.7 * p.y) + 0.03);
        float body = 1.0 - dx;
        body *= smoothstep(0.0, 0.12, p.y) * (1.0 - smoothstep(0.5, 1.0, p.y));
        body = clamp(body * (0.55 + 0.9 * n) + 0.25 * n2 * body, 0.0, 1.0) * uIntensity;
        if (body < 0.02) discard;
        vec3 col = mix(vec3(1.0, 0.30, 0.04), vec3(1.0, 0.88, 0.5), pow(body, 1.6));
        gl_FragColor = vec4(col * body * 1.5, body);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  return m;
};
