import * as THREE from "three";

// ————— Texturas procedurais (canvas 2D, determinísticas) —————
// Paleta clara neutra nos mapas de cor: a cor do material multiplica o mapa
// (assim cada textura serve para várias cores da paleta aprovada).

const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x9e3779b9) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 16), 0x21f0aaad);
    t = Math.imul(t ^ (t >>> 15), 0x735a2d97);
    return ((t ^ (t >>> 15)) >>> 0) / 4294967296;
  };
};

const make = (size: number, draw: (ctx: CanvasRenderingContext2D, r: () => number) => void, seed: number): THREE.Texture => {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  draw(ctx, rng(seed));
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
};

// parede: base clara + granulado fino (a cor do material escurece)
export const wallTexture = (): THREE.Texture =>
  make(
    512,
    (ctx, r) => {
      ctx.fillStyle = "#dcdcdc";
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 5200; i++) {
        const v = 205 + r() * 30;
        ctx.fillStyle = `rgba(${v},${v},${v},0.5)`;
        ctx.fillRect(r() * 512, r() * 512, 1.6, 1.6);
      }
      for (let i = 0; i < 60; i++) {
        const y = r() * 512;
        ctx.strokeStyle = `rgba(170,170,175,0.12)`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(170, y + 3, 340, y - 3, 512, y);
        ctx.stroke();
      }
    },
    99
  );

// madeira: base clara com veios horizontais (multiplicada pela cor do material)
export const woodTexture = (): THREE.Texture =>
  make(
    512,
    (ctx, r) => {
      ctx.fillStyle = "#d6c4ab";
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 46; i++) {
        const y = r() * 512;
        ctx.strokeStyle = `rgba(120,92,64,${0.10 + r() * 0.17})`;
        ctx.lineWidth = 1 + r() * 2.6;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= 512; x += 32) {
          ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 3.5 + (r() - 0.5) * 2.4);
        }
        ctx.stroke();
      }
      // nós sutis
      for (let i = 0; i < 6; i++) {
        const x = r() * 512;
        const y = r() * 512;
        ctx.strokeStyle = "rgba(110,84,58,0.22)";
        ctx.lineWidth = 1.4;
        for (let k = 0; k < 5; k++) {
          ctx.beginPath();
          ctx.ellipse(x, y, 4 + k * 4, 2 + k * 2.2, 0.3, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    },
    7
  );

// tecido: trama leve (louça, cortina, tapete, roupa de cama)
export const fabricTexture = (): THREE.Texture =>
  make(
    256,
    (ctx, r) => {
      ctx.fillStyle = "#dedede";
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 3) {
        for (let x = 0; x < 256; x += 3) {
          const v = 214 + r() * 14;
          ctx.fillStyle = `rgb(${v},${v},${v + 2})`;
          ctx.fillRect(x + (y % 6 === 0 ? 1.5 : 0), y, 1.7, 1.7);
        }
      }
      for (let i = 0; i < 40; i++) {
        ctx.strokeStyle = "rgba(160,160,165,0.14)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        const y = r() * 256;
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    },
    21
  );

// vista noturna (skyline atrás da janela)
export const skyTexture = (): THREE.Texture =>
  make(
    512,
    (ctx, r) => {
      const g = ctx.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, "#0a0f18");
      g.addColorStop(0.42, "#152238");
      g.addColorStop(0.62, "#2b4262");
      g.addColorStop(0.78, "#4a5f7d");
      g.addColorStop(1, "#2c3a50");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 512);
      // estrelas
      for (let i = 0; i < 90; i++) {
        const a = 0.3 + r() * 0.6;
        ctx.fillStyle = `rgba(235,240,250,${a})`;
        const s = r() < 0.85 ? 1.2 : 2;
        ctx.fillRect(r() * 512, r() * 200, s, s);
      }
      // lua
      ctx.fillStyle = "rgba(238,240,225,0.92)";
      ctx.beginPath();
      ctx.arc(430, 78, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(210,218,232,0.35)";
      ctx.beginPath();
      ctx.arc(425, 73, 15, 0, Math.PI * 2);
      ctx.fill();
      // skyline
      const base = 512;
      let x = 0;
      while (x < 512) {
        const w = 34 + r() * 52;
        const h = 74 + r() * 158;
        ctx.fillStyle = `rgb(${16 + r() * 8 | 0},${22 + r() * 8 | 0},${34 + r() * 10 | 0})`;
        ctx.fillRect(x, base - h, w, h);
        for (let wy = base - h + 8; wy < base - 10; wy += 13) {
          for (let wx = x + 6; wx < x + w - 8; wx += 12) {
            if (r() < 0.42) {
              ctx.fillStyle = r() < 0.82 ? "#e9c47c" : "#cfe0f5";
              ctx.fillRect(wx, wy, 5.5, 7.5);
            }
          }
        }
        x += w + 3 + r() * 8;
      }
    },
    1234
  );

// quadro de arte na parede (abstrato azul)
export const wallArtTexture = (): THREE.Texture =>
  make(
    256,
    (ctx, r) => {
      const g = ctx.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, "#26405e");
      g.addColorStop(1, "#101b2c");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "rgba(214,224,236,0.75)";
      ctx.beginPath();
      ctx.arc(178, 96, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(120,156,196,0.8)";
      ctx.lineWidth = 6;
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.moveTo(20, 180 + k * 16);
        ctx.bezierCurveTo(90, 150 + k * 18, 160, 210 + k * 10, 240, 172 + k * 14);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(230,196,124,0.7)";
      for (let i = 0; i < 26; i++) {
        ctx.fillRect(r() * 256, r() * 256, 2.5, 2.5);
      }
    },
    404
  );
