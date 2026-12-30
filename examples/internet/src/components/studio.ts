import * as THREE from "three";

// Environment procedure compartilhado (PBR): construído UMA vez por renderer e devolvido
// de forma síncrona, para que qualquer material que peça `env` já nasça com o mapa — não dá
// para depender de um efeito de layout (o material seria criado antes do env existir).
//
// Custo: no render em CPU (swangle) a amostragem de IBL por fragmento é cara, então o env
// NÃO vai em `scene.environment` (isso aplicaria em todas as superfícies grandes do
// tabuleiro). Só os objetos de metal/vidro pedem `env` explicitamente.

const studioTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas 2d indisponível");

  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, "#8fc4ff");
  sky.addColorStop(0.42, "#cfe4f5");
  sky.addColorStop(0.55, "#ffe0b0");
  sky.addColorStop(0.62, "#8a6a4a");
  sky.addColorStop(1, "#0b1622");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1024, 512);

  const box = (x: number, y: number, w: number, h: number, alpha: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(w, h));
    g.addColorStop(0, `rgba(255,255,255,${alpha})`);
    g.addColorStop(0.55, `rgba(255,248,228,${alpha * 0.5})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  box(220, 150, 180, 120, 0.95);
  box(830, 190, 90, 150, 0.7);
  box(520, 90, 260, 70, 0.35);

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
};

let cached: { gl: THREE.WebGLRenderer; tex: THREE.Texture } | null = null;

/** Environment map pré-filtrado (PMREM) do renderer atual. */
export const studioEnv = (gl: THREE.WebGLRenderer): THREE.Texture | null => {
  if (cached && cached.gl === gl) return cached.tex;
  try {
    const pmrem = new THREE.PMREMGenerator(gl);
    const src = studioTexture();
    const tex = pmrem.fromEquirectangular(src).texture;
    src.dispose();
    pmrem.dispose();
    cached = { gl, tex };
    return tex;
  } catch {
    return null;
  }
};
