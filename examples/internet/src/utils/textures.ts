import * as THREE from "three";
import { fbm, rng } from "./procedural";

// Texturas procedurais: todas nascem de um <canvas> desenhado em código (nada de arquivo
// de imagem no repositório) e são memoizadas — o custo é pago uma vez por render.
//
// - `circuitMap`: malha de placa de circuito para o oceano/tabuleiro (mapa + emissivo);
// - `waterNormalish`: manchas de água (usada como roughnessMap: partes lisas refletem);
// - `brushedMetal`: escovado fino para antenas/réguas metálicas;
// - `pagePrint`: linhas de texto fake para as páginas da web e as fichas do DNS;
// - `dotSprite`: ponto radial suave para partículas e halos emissivos.
//
// Todas as texturas de superfície usam RepeatWrapping e são roladas por `scrollTexture`
// (etapa "scroll animation": o mapa e a água andam continuamente sob a câmera).

const cache = new Map<string, THREE.Texture>();

const makeCanvas = (w: number, h: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas 2d indisponível");
  return { canvas, ctx };
};

const finish = (canvas: HTMLCanvasElement, repeat: [number, number], colorSpace?: THREE.ColorSpace) => {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  if (colorSpace) tex.colorSpace = colorSpace;
  tex.needsUpdate = true;
  return tex;
};

/** Malha de circuito: fundo escuro, trilhas claras e nós. */
export const circuitMap = () => {
  const hit = cache.get("circuit");
  if (hit) return hit;
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = "#0d2740";
  ctx.fillRect(0, 0, 512, 512);
  const r = rng(11);
  ctx.strokeStyle = "rgba(96,180,255,0.55)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 46; i++) {
    let x = Math.floor(r() * 16) * 32;
    let y = Math.floor(r() * 16) * 32;
    ctx.beginPath();
    ctx.moveTo(x, y);
    const steps = 2 + Math.floor(r() * 3);
    for (let s = 0; s < steps; s++) {
      if (r() > 0.5) x = Math.max(0, Math.min(512, x + (r() > 0.5 ? 64 : -64)));
      else y = Math.max(0, Math.min(512, y + (r() > 0.5 ? 64 : -64)));
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = "rgba(126,240,200,0.75)";
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = finish(canvas, [3, 2], THREE.SRGBColorSpace);
  cache.set("circuit", tex);
  return tex;
};

/** Manchas para roughnessMap: valor baixo = superfície lisa (água refletindo). */
export const waterRoughness = () => {
  const hit = cache.get("water-rough");
  if (hit) return hit;
  const size = 256;
  const { canvas, ctx } = makeCanvas(size, size);
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm(x * 0.035, y * 0.035, 5, 3);
      const v = 120 + n * 110;
      const i = (y * size + x) * 4;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = finish(canvas, [6, 5]);
  cache.set("water-rough", tex);
  return tex;
};

/** Escovado metálico (linhas finas) para roughnessMap de metais. */
export const brushedMetal = () => {
  const hit = cache.get("brushed");
  if (hit) return hit;
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = "#8a8a8a";
  ctx.fillRect(0, 0, 256, 256);
  const r = rng(23);
  for (let i = 0; i < 900; i++) {
    const y = r() * 256;
    const g = 90 + Math.floor(r() * 120);
    ctx.strokeStyle = `rgba(${g},${g},${g},0.5)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y + (r() - 0.5) * 3);
    ctx.stroke();
  }
  const tex = finish(canvas, [2, 2]);
  cache.set("brushed", tex);
  return tex;
};

/** Página impressa: barras de "texto" e uma linha destacada. */
export const pagePrint = () => {
  const hit = cache.get("page");
  if (hit) return hit;
  const { canvas, ctx } = makeCanvas(256, 384);
  ctx.fillStyle = "#f7fbff";
  ctx.fillRect(0, 0, 256, 384);
  ctx.fillStyle = "#c3d2de";
  const r = rng(41);
  for (let i = 0; i < 16; i++) {
    const y = 24 + i * 21;
    const w = 120 + r() * 100;
    ctx.fillRect(24, y, w, 7);
  }
  ctx.fillStyle = "#3f8fe0";
  ctx.fillRect(24, 360 - 40, 90, 9);
  ctx.fillStyle = "#dbe6ef";
  ctx.fillRect(0, 0, 256, 16);
  const tex = finish(canvas, [1, 1], THREE.SRGBColorSpace);
  cache.set("page", tex);
  return tex;
};

/** Ponto radial suave — sprite de partícula/halo. */
export const dotSprite = () => {
  const hit = cache.get("dot");
  if (hit) return hit;
  const { canvas, ctx } = makeCanvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.65)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cache.set("dot", tex);
  return tex;
};

/** Rolagem contínua (etapa "scroll animation"): desloca o offset da textura por frame. */
export const scrollTexture = (tex: THREE.Texture, frame: number, speedX: number, speedY = 0) => {
  tex.offset.set((frame * speedX) % 1, (frame * speedY) % 1);
};
