import * as THREE from "three";

// Texturas procedurais em canvas (sem rede, determinísticas). Servem só para dar
// "juntas de bloco" ao cel shading: o material multiplica a cor, então a mesma textura
// serve para calcário claro, arenito e granito.

const make = (size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void) => {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

/** Alvenaria: 4 fiadas x 4 blocos por tile, com juntas escuras e variação sutil de tom. */
export const masonryTexture = () => {
  const cache = (masonryTexture as unknown as { c?: THREE.Texture }).c;
  if (cache) return cache;
  const tex = make(256, (ctx, s) => {
    const rows = 4;
    const h = s / rows;
    ctx.fillStyle = "#a08a68";
    ctx.fillRect(0, 0, s, s);
    for (let r = 0; r < rows; r++) {
      const cols = 4;
      const w = s / cols;
      const offset = r % 2 === 0 ? 0 : w / 2;
      for (let c = -1; c <= cols; c++) {
        const x = c * w + offset + 2;
        const y = r * h + 2;
        const v = 238 + ((r * 7 + c * 13) % 5) * 3;
        ctx.fillStyle = `rgb(${v}, ${v - 6}, ${v - 16})`;
        ctx.fillRect(x, y, w - 4, h - 4);
      }
    }
  });
  (masonryTexture as unknown as { c?: THREE.Texture }).c = tex;
  return tex;
};

/** Areia: manchas muito discretas + marcas de ripples horizontais. */
export const sandTexture = () => {
  const cache = (sandTexture as unknown as { c?: THREE.Texture }).c;
  if (cache) return cache;
  const tex = make(256, (ctx, s) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i++) {
      const y = ((i * 97) % s) + 1;
      ctx.strokeStyle = i % 3 === 0 ? "rgba(255,238,200,0.55)" : "rgba(214,186,140,0.32)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(s * 0.3, y - 6, s * 0.7, y + 6, s, y);
      ctx.stroke();
    }
  });
  tex.repeat.set(3, 3);
  return tex;
};

/** Água: faixas claras paralelas (reflexo estilizado). */
export const waterTexture = () => {
  const cache = (waterTexture as unknown as { c?: THREE.Texture }).c;
  if (cache) return cache;
  const tex = make(128, (ctx, s) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 14; i++) {
      const y = (i * 37) % s;
      ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.55)" : "rgba(190,232,246,0.7)";
      ctx.fillRect(0, y, s, 3 + (i % 3));
    }
  });
  tex.repeat.set(8, 2);
  return tex;
};
