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
  // NearestFilter no mag + tile denso = juntas de 1 px que "fervilham" na base das
  // pirâmides (moiré). LinearFilter + anisotropia + mipmap resolvem o pisca-pisca.
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

/** Alvenaria: 4 fiadas x 4 blocos por tile, com juntas escuras e variação sutil de tom. */
export const masonryTexture = () => {
  const cache = (masonryTexture as unknown as { c?: THREE.Texture }).c;
  if (cache) return cache;
  const tex = make(512, (ctx, s) => {
    const rows = 4;
    const h = s / rows;
    // Junta clara e fina: com junta escura de 4 px a 5,4 px de tela a pirâmide lia como
    // parede de tijolos (LEGO) em vez de alvenaria de calcário.
    ctx.fillStyle = "#d8cbae";
    ctx.fillRect(0, 0, s, s);
    for (let r = 0; r < rows; r++) {
      const cols = 4;
      const w = s / cols;
      const offset = r % 2 === 0 ? 0 : w / 2;
      for (let c = -1; c <= cols; c++) {
        const x = c * w + offset + 2;
        const y = r * h + 2;
        const v = 246 + ((r * 7 + c * 13) % 4) * 2;
        ctx.fillStyle = `rgb(${v}, ${v - 5}, ${v - 14})`;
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

/** Face de pedreira: SEM juntas de alvenaria (bloco monolítico recém-extraído), só as
 *  marcas de talhadeira e a variação de tom de um calcário bruto. */
export const quarryTexture = () => {
  const cache = (quarryTexture as unknown as { c?: THREE.Texture }).c;
  if (cache) return cache;
  const tex = make(512, (ctx, s) => {
    ctx.fillStyle = "#f4efdc";
    ctx.fillRect(0, 0, s, s);
    // manchas largas de tom (a pedra não é uniforme)
    for (let i = 0; i < 40; i++) {
      const x = ((i * 71) % s) + 6;
      const y = ((i * 129) % s) + 6;
      const r = 9 + ((i * 17) % 14);
      ctx.fillStyle = i % 3 === 0 ? "rgba(226,214,182,0.55)" : "rgba(255,252,240,0.5)";
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.7, (i % 5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // marcas de talhadeira: riscos curtos e paralelos, na diagonal
    for (let i = 0; i < 70; i++) {
      const x = ((i * 43) % s) + 8;
      const y = ((i * 89) % s) + 8;
      ctx.strokeStyle = i % 4 === 0 ? "rgba(196,180,146,0.55)" : "rgba(206,192,160,0.32)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 16, y - 9);
      ctx.stroke();
    }
  });
  tex.repeat.set(1, 1);
  (quarryTexture as unknown as { c?: THREE.Texture }).c = tex;
  return tex;
};

/** Granito de Assuã: rosa-acinzentado com veios e granulação — a câmara do rei é feita
 *  dele, e a alvenaria de calcário não vendia o material. Determinístico (LCG). */
export const graniteTexture = () => {
  const cache = (graniteTexture as unknown as { c?: THREE.Texture }).c;
  if (cache) return cache;
  let seed = 20517;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const tex = make(512, (ctx, s) => {
    ctx.fillStyle = "#b07a68";
    ctx.fillRect(0, 0, s, s);
    // granulação
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * s;
      const y = rnd() * s;
      const v = rnd();
      const r = 0.6 + rnd() * 1.6;
      ctx.fillStyle = v > 0.62 ? "rgba(232,205,192,0.55)" : v > 0.3 ? "rgba(120,70,58,0.45)" : "rgba(60,38,34,0.35)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // veios: caminhos sinuosos
    for (let k = 0; k < 7; k++) {
      let x = rnd() * s;
      let y = rnd() * s;
      ctx.strokeStyle = k % 2 ? "rgba(238,214,202,0.5)" : "rgba(96,56,46,0.5)";
      ctx.lineWidth = 1 + rnd() * 2.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let i = 0; i < 26; i++) {
        x += (rnd() - 0.5) * 46;
        y += (rnd() - 0.35) * 40;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // juntas de blocos, bem largas (as lajes da câmara são enormes)
    ctx.strokeStyle = "rgba(70,44,38,0.65)";
    ctx.lineWidth = 2;
    for (let i = 0; i <= 2; i++) {
      const y = (s / 2) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s, y);
      ctx.stroke();
    }
  });
  (graniteTexture as unknown as { c?: THREE.Texture }).c = tex;
  return tex;
};
