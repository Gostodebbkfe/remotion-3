// v5 — texturas procedurais leves (canvas 256², repeat) para tirar o aspecto "plástico liso" da maquete.
// Roda no browser do render (document disponível); fora dele, devolve null e os materiais ficam só com a cor.
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture | null>();

const canvas = (s: number) => {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  return c;
};

const noise = (ctx: CanvasRenderingContext2D, s: number, n: number, colors: string[], r0: number, r1: number, seed = 1) => {
  let h = seed;
  const rnd = () => ((h = (h * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[Math.floor(rnd() * colors.length)];
    ctx.globalAlpha = 0.10 + rnd() * 0.22;
    const r = r0 + rnd() * (r1 - r0);
    ctx.beginPath();
    ctx.arc(rnd() * s, rnd() * s, r, 0, 6.283);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
};

const finish = (c: HTMLCanvasElement, repeat: number) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 8;
  return t;
};

/** Relva: base + manchas + pontinhos claros/escuros. */
export const grassTex = (base: string, repeat = 6): THREE.CanvasTexture | null => {
  const key = `grass${base}${repeat}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  const c = canvas(512);
  if (!c) { cache.set(key, null); return null; }
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  noise(ctx, 512, 90, ["#00000022", "#ffffff18", base, "#3d5a2c", "#8fae72"], 2, 9, 7);
  noise(ctx, 512, 260, ["#5d7a48", "#93b179", "#48663a", "#a8c25c", "#bcd081"], 0.6, 1.8, 13);
  const t = finish(c, repeat);
  cache.set(key, t);
  return t;
};

/** Pedra: base + speckle + fiadas horizontais sutis (muros/espelhos). */
export const stoneTex = (base: string, courses = true, repeat = 4): THREE.CanvasTexture | null => {
  const key = `stone${base}${courses}${repeat}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  const c = canvas(512);
  if (!c) { cache.set(key, null); return null; }
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  noise(ctx, 512, 120, ["#00000020", "#ffffff14", "#8e8c83", "#676156", "#bbaf9d"], 1.5, 7, 21);
  noise(ctx, 512, 34, ["#d9d6cb", "#cfd6c2"], 0.8, 2.6, 55); // líquen claro (foto)
  noise(ctx, 512, 26, ["#6a7d52", "#5d7a48"], 0.7, 1.9, 65); // musgo nas fendas (foto)
  if (courses) {
    ctx.strokeStyle = "#00000030";
    ctx.lineWidth = 2;
    for (let y = 16; y < 512; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y + ((y / 32) % 2 ? 3 : -2));
      ctx.lineTo(512, y + ((y / 32) % 2 ? -2 : 3));
      ctx.stroke();
    }
    ctx.strokeStyle = "#00000022";
    for (let y = 0; y < 512; y += 32) {
      for (let x = (y / 32) % 2 ? 32 : 64; x < 512; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 32);
        ctx.stroke();
      }
    }
  }
  // blocos ajustados: leve variação de tom por pedra (granito foto-referenciado, v6.5)
  let hs = 91;
  const rr = () => ((hs = (hs * 16807) % 2147483647) / 2147483647);
  const tints = ["#bbaf9d", "#a79d8f", "#8e8c83", "#c4b8a6"];
  for (let i = 0; i < 46; i++) {
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = tints[Math.floor(rr() * tints.length)];
    const bw = 40 + rr() * 70;
    const bh = 22 + rr() * 26;
    ctx.beginPath();
    ctx.roundRect(rr() * 512 - bw / 2, rr() * 512 - bh / 2, bw, bh, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const t = finish(c, repeat);
  cache.set(key, t);
  return t;
};

/** Trilha/terra batida: ocre + cascalho. */
export const pathTex = (base = "#b08954", repeat = 3): THREE.CanvasTexture | null => {
  const key = `path${base}${repeat}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  const c = canvas(512);
  if (!c) { cache.set(key, null); return null; }
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  noise(ctx, 512, 150, ["#00000024", "#ffffff16", "#96703f", "#c9a06b"], 1, 5, 31);
  noise(ctx, 512, 90, ["#7c7466", "#a49a86"], 0.7, 1.6, 41);
  const t = finish(c, repeat);
  cache.set(key, t);
  return t;
};

/** Modulação neutra (multiplica a cor da instância/material sem matizar). */
export const modTex = (seed = 5, repeat = 4): THREE.CanvasTexture | null => {
  const key = `mod${seed}${repeat}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  const c = canvas(512);
  if (!c) { cache.set(key, null); return null; }
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#d8d8d8";
  ctx.fillRect(0, 0, 512, 512);
  noise(ctx, 512, 130, ["#ffffff", "#bdbdbd", "#a8a8a8", "#e6e6e6"], 2, 10, seed);
  noise(ctx, 512, 300, ["#c4c4c4", "#efefef"], 0.6, 1.7, seed + 2);
  const t = finish(c, repeat);
  cache.set(key, t);
  return t;
};

/** Fiadas de pedra em modulação (para muros/casas instanciadas). */
export const courseModTex = (repeat = 3): THREE.CanvasTexture | null => {
  const key = `course${repeat}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  const c = canvas(512);
  if (!c) { cache.set(key, null); return null; }
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#e2e2e2";
  ctx.fillRect(0, 0, 512, 512);
  noise(ctx, 512, 110, ["#ffffff", "#c9c9c9", "#d5d5d5"], 2, 8, 55);
  ctx.strokeStyle = "#9a9a9a";
  ctx.lineWidth = 3;
  for (let y = 21; y < 512; y += 42) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "#b0b0b0";
  ctx.lineWidth = 2;
  for (let y = 0; y < 512; y += 42) {
    for (let x = (y / 42) % 2 ? 42 : 84; x < 512; x += 84) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 2, y + 42);
      ctx.stroke();
    }
  }
  const t = finish(c, repeat);
  cache.set(key, t);
  return t;
};

/** Cortina de vidro do Burj: munhoes verticais + bandas de spandrel + rastros de reflexo/sujidade. */
export const facadeTex = (): THREE.CanvasTexture | null => {
  const key = "facade1";
  if (cache.has(key)) return cache.get(key) ?? null;
  const c = canvas(256);
  if (!c) { cache.set(key, null); return null; }
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#f8fbfd";
  ctx.fillRect(0, 0, 256, 256);
  let h = 42;
  const rnd = () => ((h = (h * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 34; i++) {
    const x = rnd() * 256;
    const w = 2 + rnd() * 6;
    ctx.fillStyle = rnd() > 0.45 ? "rgba(255,255,255,0.22)" : "rgba(150,175,188,0.07)";
    ctx.fillRect(x, 0, w, 256);
  }
  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = "rgba(104,124,136,0.26)";
    ctx.fillRect(x, 0, 1.5, 256);
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.fillRect(x + 1.5, 0, 1, 256);
  }
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = "rgba(158,172,182,0.24)";
    ctx.fillRect(0, y, 256, 4);
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fillRect(0, y + 4, 256, 1);
  }
  noise(ctx, 256, 120, ["#ffffff", "#e8f1f5", "#d9e7ec"], 0.5, 1.6, 9);
  const t = finish(c, 1);
  cache.set(key, t);
  return t;
};

/** Areia do deserto com ripple de vento. */
export const sandTex = (base: string, repeat = 8): THREE.CanvasTexture | null => {
  const key = `sand${base}${repeat}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  const c = canvas(256);
  if (!c) { cache.set(key, null); return null; }
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  noise(ctx, 256, 70, ["#00000018", "#ffffff20", base], 2, 8, 5);
  ctx.strokeStyle = "rgba(120,96,60,0.16)";
  ctx.lineWidth = 2;
  for (let y = 6; y < 256; y += 14) {
    ctx.beginPath();
    for (let x = 0; x <= 256; x += 8) ctx.lineTo(x, y + Math.sin((x + y * 3) * 0.09) * 2.4);
    ctx.stroke();
  }
  noise(ctx, 256, 220, ["#c9ab74", "#e6d3a8", "#b3946a"], 0.4, 1.2, 21);
  const t = finish(c, repeat);
  cache.set(key, t);
  return t;
};

/** Alvenaria de blocos: fiadas horizontais + juntas verticais alternadas + ruido de argamassa. */
export const brickTex = (base: string, repeat = 4): THREE.CanvasTexture | null => {
  const key = `brick${base}${repeat}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  const c = canvas(256);
  if (!c) { cache.set(key, null); return null; }
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = "rgba(230,228,220,0.85)";
  ctx.lineWidth = 3;
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
  }
  for (let row = 0; row < 8; row++) {
    const offx = row % 2 ? 32 : 0;
    for (let x = offx; x <= 256; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, row * 32); ctx.lineTo(x, row * 32 + 32); ctx.stroke();
    }
  }
  noise(ctx, 256, 120, ["#00000014", "#ffffff18", base], 1.5, 5, 11);
  const t = finish(c, repeat);
  cache.set(key, t);
  return t;
};

/** Concreto: base cinza-calida + speckles de brita + manchas de cura. */
export const concreteTex = (base: string, repeat = 4): THREE.CanvasTexture | null => {
  const key = `conc${base}${repeat}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  const c = canvas(256);
  if (!c) { cache.set(key, null); return null; }
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  noise(ctx, 256, 60, ["#00000012", "#ffffff14", base], 3, 10, 3);
  noise(ctx, 256, 340, ["#8d8779", "#b7b1a3", "#6f6a5e", "#cfc9bb"], 0.5, 1.5, 17);
  const t = finish(c, repeat);
  cache.set(key, t);
  return t;
};

/** Madeira de obra (gabarito/formas/escoras): veios longitudinais + nos. */
export const woodTex = (base: string, repeat = 4): THREE.CanvasTexture | null => {
  const key = `wood${base}${repeat}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  const c = canvas(256);
  if (!c) { cache.set(key, null); return null; }
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  let h = 99;
  const rnd = () => ((h = (h * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 46; i++) {
    const y = rnd() * 256;
    ctx.strokeStyle = rnd() > 0.5 ? "rgba(90,60,30,0.20)" : "rgba(255,235,200,0.16)";
    ctx.lineWidth = 1 + rnd() * 2;
    ctx.beginPath();
    for (let x = 0; x <= 256; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.05 + i) * 2);
    ctx.stroke();
  }
  noise(ctx, 256, 26, ["#5a3c1e", "#8a6a3e"], 1.5, 4, 29);
  const t = finish(c, repeat);
  cache.set(key, t);
  return t;
};
