import * as THREE from "three";

// Biblioteca compartilhada de texturas procedurais (CanvasTexture) e geometrias esculpidas
// (LatheGeometry, ExtrudeGeometry chanfrada, saia plissada ondulada) — 100% determinísticas
// e cacheadas em memória (zero alocação por frame!).

const texCache = new Map<string, THREE.CanvasTexture>();
const geoCache = new Map<string, THREE.BufferGeometry>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return [c, ctx];
}

/** Íris estilo animação Pixar/estúdio: anel limbar escuro, fibras radiais, halo dourado, pupila e sombra superior da pálpebra. */
export function getIrisTexture(
  key: string,
  limbal: string,
  outer: string,
  inner: string,
  halo: string,
  caustic: string,
): THREE.CanvasTexture {
  const id = `iris:${key}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 512;
  const half = S / 2;
  const [c, ctx] = makeCanvas(S, S);

  // Fundo escuro limbar
  ctx.fillStyle = limbal;
  ctx.fillRect(0, 0, S, S);

  // Gradiente radial principal da íris com borda limbar suave e profundidade
  const g = ctx.createRadialGradient(half, half, S * 0.13, half, half, S * 0.495);
  g.addColorStop(0.0, halo);
  g.addColorStop(0.24, inner);
  g.addColorStop(0.58, inner);
  g.addColorStop(0.80, outer);
  g.addColorStop(0.91, limbal);
  g.addColorStop(1.0, "#070910");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(half, half, S * 0.495, 0, Math.PI * 2);
  ctx.fill();

  // 96 fibras radiais orgânicas em 2 camadas (claras e escuras) + criptas sutis
  ctx.save();
  ctx.translate(half, half);
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const rnd = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
    const rnd2 = ((Math.sin(i * 78.233) * 19341.123) % 1 + 1) % 1;
    const r0 = S * (0.145 + rnd2 * 0.04);
    const r1 = S * (0.29 + rnd * 0.165);
    const wave = (rnd - 0.5) * 0.08;
    ctx.strokeStyle =
      i % 3 === 0
        ? "rgba(255,250,235,0.28)"
        : i % 5 === 0
          ? "rgba(255,255,255,0.16)"
          : "rgba(6,8,18,0.24)";
    ctx.lineWidth = i % 4 === 0 ? 4.2 : 2.1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.quadraticCurveTo(
      Math.cos(a + wave) * (r0 + r1) * 0.5,
      Math.sin(a + wave) * (r0 + r1) * 0.5,
      Math.cos(a) * r1,
      Math.sin(a) * r1,
    );
    ctx.stroke();
  }
  // Colarete (anel estriado dourado/claro ao redor da pupila — detalhe assinatura Pixar!)
  ctx.strokeStyle = halo;
  ctx.globalAlpha = 0.48;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const rr = S * (0.285 + Math.sin(i * 3.7) * 0.014 + Math.cos(i * 7.1) * 0.008);
    if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Cáustica luminosa rica na metade inferior (refração interna real!)
  const cg = ctx.createRadialGradient(half, half + S * 0.24, 4, half, half + S * 0.19, S * 0.28);
  cg.addColorStop(0, caustic);
  cg.addColorStop(0.55, caustic.replace(")", ",0.35)").replace("rgb(", "rgba(") === caustic ? "rgba(255,255,255,0.22)" : caustic);
  cg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(half, half, S * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Pupila profunda com borda aveludada
  const pg = ctx.createRadialGradient(half, half, 0, half, half, S * 0.255);
  pg.addColorStop(0, "#020307");
  pg.addColorStop(0.84, "#060811");
  pg.addColorStop(1, "rgba(6,8,17,0)");
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(half, half, S * 0.255, 0, Math.PI * 2);
  ctx.fill();

  // Sombra curva da pálpebra superior no topo da íris (profundidade imediata!)
  const sg = ctx.createLinearGradient(0, 0, 0, S * 0.55);
  sg.addColorStop(0, "rgba(5,7,16,0.74)");
  sg.addColorStop(0.45, "rgba(5,7,16,0.28)");
  sg.addColorStop(1, "rgba(5,7,16,0)");
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, S, S * 0.55);

  // Reflexo sutil do céu no quadrante superior
  ctx.fillStyle = "rgba(220,242,255,0.22)";
  ctx.beginPath();
  ctx.ellipse(half - S * 0.06, half - S * 0.21, S * 0.19, S * 0.08, -0.18, 0, Math.PI * 2);
  ctx.fill();

  // Catchlights nítidos (janela curva principal + pontinho secundário + micro-faísca)
  ctx.fillStyle = "rgba(255,255,255,0.98)";
  ctx.beginPath();
  ctx.ellipse(half + S * 0.145, half - S * 0.155, S * 0.095, S * 0.072, -0.42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255,255,255,0.88)";
  ctx.beginPath();
  ctx.arc(half - S * 0.148, half + S * 0.142, S * 0.044, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255,252,240,0.62)";
  ctx.beginPath();
  ctx.arc(half + S * 0.042, half - S * 0.225, S * 0.025, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Trama procedural sutil de tecido (jeans, lona safari, malha, cetim) para tirar o aspecto plástico liso. */
export function getFabricTexture(
  key: string,
  base: string,
  threadA: string,
  threadB: string,
  mode: "denim" | "canvas" | "knit" | "satin",
  repeat = 3,
): THREE.CanvasTexture {
  const id = `fab:${key}:${repeat}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 128;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);

  if (mode === "denim") {
    ctx.strokeStyle = threadA;
    ctx.lineWidth = 2;
    for (let i = -S; i < S * 2; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + S, S);
      ctx.stroke();
    }
    ctx.strokeStyle = threadB;
    ctx.lineWidth = 1;
    for (let i = -S; i < S * 2; i += 12) {
      ctx.beginPath();
      ctx.moveTo(i + 3, 0);
      ctx.lineTo(i + S + 3, S);
      ctx.stroke();
    }
  } else if (mode === "canvas") {
    ctx.fillStyle = threadA;
    for (let y = 0; y < S; y += 6) ctx.fillRect(0, y, S, 1.4);
    ctx.fillStyle = threadB;
    for (let x = 0; x < S; x += 6) ctx.fillRect(x, 0, 1.4, S);
  } else if (mode === "knit") {
    ctx.strokeStyle = threadA;
    ctx.lineWidth = 1.6;
    for (let x = 0; x < S; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, S);
      ctx.stroke();
    }
    ctx.fillStyle = threadB;
    for (let y = 0; y < S; y += 8) {
      for (let x = 0; x < S; x += 8) {
        ctx.fillRect(x + ((y / 8) % 2) * 3, y, 2.2, 2.2);
      }
    }
  } else {
    // satin 100% tileável (gradiente vertical simétrico — zero emenda!) com micro-brilhos sutis
    const g = ctx.createLinearGradient(0, 0, 0, S);
    g.addColorStop(0, base);
    g.addColorStop(0.5, threadA);
    g.addColorStop(1, base);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = threadB;
    for (let i = 0; i < 42; i++) {
      const px = (((Math.sin(i * 78.233) * 43758.5453) % 1) + 1) % 1 * S;
      const py = (((Math.sin(i * 19.913) * 19283.412) % 1) + 1) % 1 * S;
      ctx.beginPath();
      ctx.arc(px, py, i % 5 === 0 ? 1.8 : 1.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Patch bordado nítido (vórtice + sol + pesponto dourado) para o boné e bolso do colete! */
export function getPatchTexture(): THREE.CanvasTexture {
  const id = "patch:vortex-sun";
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 256;
  const h = S / 2;
  const [c, ctx] = makeCanvas(S, S);
  ctx.clearRect(0, 0, S, S);

  // Fundo turquesa profundo circular
  ctx.fillStyle = "#0e7490";
  ctx.beginPath();
  ctx.arc(h, h, h - 6, 0, Math.PI * 2);
  ctx.fill();

  // Borda bordada creme + dourado
  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(h, h, h - 14, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = "#d97706";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(h, h, h - 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Sol dourado ao fundo
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.arc(h + 28, h - 30, 32, 0, Math.PI * 2);
  ctx.fill();

  // Espiral de redemoinho branca estilizada
  ctx.strokeStyle = "#ffffff";
  ctx.lineCap = "round";
  [
    { y: 88, w: 68, lw: 14 },
    { y: 118, w: 54, lw: 13 },
    { y: 146, w: 38, lw: 12 },
    { y: 172, w: 22, lw: 11 },
    { y: 194, w: 10, lw: 9 },
  ].forEach(({ y, w, lw }, i) => {
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(h - w + i * 2, y);
    ctx.quadraticCurveTo(h, y + 10, h + w - i * 2, y - 3);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Rosto suave esculpido com leve corado nas bochechas e sardinhas delicadas pintadas na própria malha. */
export function getHeadLatheGeometry(key: string, kind: "boy" | "girl"): THREE.BufferGeometry {
  const id = `head:${key}:${kind}`;
  const hit = geoCache.get(id);
  if (hit) return hit;

  // Perfil [raio, y] de baixo (queixo) para cima (topo da cabeça) — proporção estilizada fofa tipo Pixar!
  const pts: Array<[number, number]> =
    kind === "boy"
      ? [
          [0.0, -0.245],
          [0.095, -0.238],
          [0.175, -0.205],
          [0.232, -0.145],
          [0.264, -0.068], // bochechas cheinhas fofas
          [0.262, 0.015],
          [0.256, 0.095],
          [0.234, 0.168],
          [0.182, 0.226],
          [0.105, 0.262],
          [0.0, 0.274],
        ]
      : [
          [0.0, -0.228],
          [0.072, -0.222], // queixo mais delicado
          [0.148, -0.192],
          [0.208, -0.132],
          [0.242, -0.058], // bochechas macias
          [0.24, 0.02],
          [0.234, 0.098],
          [0.212, 0.165],
          [0.164, 0.216],
          [0.092, 0.246],
          [0.0, 0.256],
        ];

  const v2 = pts.map(([r, y]) => new THREE.Vector2(r, y));
  const curve = new THREE.SplineCurve(v2);
  const sampled = curve.getPoints(48);
  // Garantir polos exatamente em r=0
  sampled[0].x = 0;
  sampled[sampled.length - 1].x = 0;

  const geo = new THREE.LatheGeometry(sampled, 48);
  geo.computeVertexNormals();
  geoCache.set(id, geo);
  return geo;
}

/** Construtor genérico de membro/torso orgânico com SplineCurve + LatheGeometry (suave tipo ZBrush!). */
export function getSmoothLathe(key: string, profile: Array<[number, number]>, radial = 24, steps = 20): THREE.BufferGeometry {
  const id = `lathe:${key}`;
  const hit = geoCache.get(id);
  if (hit) return hit;

  const v2 = profile.map(([r, y]) => new THREE.Vector2(Math.max(0, r), y));
  const curve = new THREE.SplineCurve(v2);
  const sampled = curve.getPoints(steps);
  if (profile[0][0] === 0) sampled[0].x = 0;
  if (profile[profile.length - 1][0] === 0) sampled[sampled.length - 1].x = 0;

  const geo = new THREE.LatheGeometry(sampled, radial);
  geo.computeVertexNormals();
  geoCache.set(id, geo);
  return geo;
}

/** Painel frontal chanfrado arredondado (ExtrudeGeometry com bevel) para colete, bolsos e lapelas! */
export function getRoundedPanelGeo(
  key: string,
  w: number,
  h: number,
  depth: number,
  radius: number,
  bevel = 0.014,
): THREE.BufferGeometry {
  const id = `rpanel:${key}:${w}:${h}:${depth}:${radius}:${bevel}`;
  const hit = geoCache.get(id);
  if (hit) return hit;

  const hw = w / 2;
  const hh = h / 2;
  const r = Math.min(radius, hw * 0.9, hh * 0.9);
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 8,
  });
  geo.center();
  geo.computeVertexNormals();
  geoCache.set(id, geo);
  return geo;
}

/** Saia plissada REAL com pregas senoidais 3D fluidas para a patinadora artística! */
export function getPleatedSkirtGeometry(
  key: string,
  topR: number,
  botR: number,
  height: number,
  pleats = 14,
  waveAmp = 0.055,
  verticalWave = 0.028,
): THREE.BufferGeometry {
  const id = `skirt:${key}:${topR}:${botR}:${height}:${pleats}:${waveAmp}`;
  const hit = geoCache.get(id);
  if (hit) return hit;

  const segU = 84;
  const segV = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = cintura (topo), 1 = barra (baixo)
    const flare = Math.pow(v, 1.18);
    const baseR = topR + (botR - topR) * flare;
    const baseY = height * 0.5 - height * v;

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const ang = u * Math.PI * 2;
      const pleat = Math.sin(ang * pleats);
      const secondary = 0.3 * Math.cos(ang * pleats * 2);
      const r = baseR + (pleat + secondary) * waveAmp * Math.pow(v, 1.35);
      const y = baseY + Math.cos(ang * pleats) * verticalWave * Math.pow(v, 1.6) + Math.pow(v, 2) * 0.04;
      positions.push(Math.cos(ang) * r, y, Math.sin(ang) * r);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geoCache.set(id, geo);
  return geo;
}

/** Mecha de cabelo fluida em TubeGeometry (curva 3D com volume suave!). */
export function getHairStrandGeo(
  key: string,
  points: Array<[number, number, number]>,
  radius = 0.036,
  taper = true,
): THREE.BufferGeometry {
  const id = `strand:${key}`;
  const hit = geoCache.get(id);
  if (hit) return hit;

  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  const tubular = 16;
  const radial = 10;
  const geo = new THREE.TubeGeometry(curve, tubular, radius, radial, false);

  if (taper) {
    const pos = geo.attributes.position;
    const center = new THREE.Vector3();
    const v = new THREE.Vector3();
    for (let i = 0; i <= tubular; i++) {
      const t = i / tubular;
      curve.getPointAt(t, center);
      // Raiz grossa, meio cheio, ponta afilada suave
      const s = Math.sin(Math.min(1, t * 0.92 + 0.08) * Math.PI * 0.85) * (1 - t * 0.52) + 0.14 * (1 - t);
      for (let j = 0; j <= radial; j++) {
        const idx = i * (radial + 1) + j;
        v.fromBufferAttribute(pos, idx);
        v.sub(center).multiplyScalar(s).add(center);
        pos.setXYZ(idx, v.x, v.y, v.z);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  geoCache.set(id, geo);
  return geo;
}

/** Patch bordado circular temático de aviação (avião branco + duas trilhas + nuvem + borda dourada). */
export function getAeroPatchTexture(): THREE.CanvasTexture {
  const id = "patch:aero-v1";
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 256;
  const half = S / 2;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, 0, S);
  bg.addColorStop(0, "#0b3a82");
  bg.addColorStop(0.65, "#1d6fd1");
  bg.addColorStop(1, "#38bdf8");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(half, half, half - 4, 0, Math.PI * 2);
  ctx.fill();

  // Duas trilhas brancas diagonais (contrails!)
  ctx.strokeStyle = "rgba(255,255,255,0.94)";
  ctx.lineCap = "round";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(46, 194);
  ctx.lineTo(138, 112);
  ctx.moveTo(64, 212);
  ctx.lineTo(156, 130);
  ctx.stroke();

  // Silhueta estilizada do avião subindo para a direita
  ctx.save();
  ctx.translate(154, 102);
  ctx.rotate(-0.72);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(46, 0);
  ctx.lineTo(-34, -8);
  ctx.lineTo(-42, 0);
  ctx.lineTo(-34, 8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(10, -4);
  ctx.lineTo(-14, -46);
  ctx.lineTo(-26, -42);
  ctx.lineTo(-8, -4);
  ctx.lineTo(-8, 4);
  ctx.lineTo(-26, 42);
  ctx.lineTo(-14, 46);
  ctx.lineTo(10, 4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-26, -3);
  ctx.lineTo(-40, -18);
  ctx.lineTo(-44, -15);
  ctx.lineTo(-36, 0);
  ctx.lineTo(-44, 15);
  ctx.lineTo(-40, 18);
  ctx.lineTo(-26, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Nuvem dourada/branca na base
  ctx.fillStyle = "#fef9c3";
  ctx.beginPath();
  ctx.arc(174, 182, 18, 0, Math.PI * 2);
  ctx.arc(196, 186, 14, 0, Math.PI * 2);
  ctx.arc(154, 188, 13, 0, Math.PI * 2);
  ctx.fill();

  // Borda bordada dourada + pontinhos de costura
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(half, half, half - 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#fef08a";
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(half, half, half - 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Tecido xadrez de inverno 100% tileável para cachecol. */
export function getPlaidTexture(
  key: string,
  base: string,
  stripeA: string,
  stripeB: string,
  repeatX = 4,
  repeatY = 2,
): THREE.CanvasTexture {
  const id = `plaid:${key}:${repeatX}:${repeatY}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 128;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);

  ctx.globalAlpha = 0.55;
  ctx.fillStyle = stripeA;
  ctx.fillRect(0, 18, S, 26);
  ctx.fillRect(18, 0, 26, S);
  ctx.fillRect(0, 82, S, 18);
  ctx.fillRect(82, 0, 18, S);

  ctx.globalAlpha = 0.85;
  ctx.fillStyle = stripeB;
  ctx.fillRect(0, 29, S, 5);
  ctx.fillRect(29, 0, 5, S);
  ctx.fillRect(0, 62, S, 4);
  ctx.fillRect(62, 0, 4, S);
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Malha de tricô 100% tileável para gorro de inverno. */
export function getKnitTexture(
  key: string,
  base: string,
  hi: string,
  shade: string,
  repeatX = 6,
  repeatY = 3,
): THREE.CanvasTexture {
  const id = `knit:${key}:${repeatX}:${repeatY}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 128;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);

  const cols = 8;
  const rows = 8;
  const cw = S / cols;
  const rh = S / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw + cw * 0.5;
      const y = r * rh + rh * 0.5;
      ctx.strokeStyle = hi;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - cw * 0.34, y - rh * 0.32);
      ctx.lineTo(x, y + rh * 0.32);
      ctx.stroke();

      ctx.strokeStyle = shade;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x + cw * 0.34, y - rh * 0.32);
      ctx.lineTo(x, y + rh * 0.32);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

// ============================================================================
// SUÍTE v3 — TEXTURAS DE RELEVO (BUMP), CABELO SEDOSO, BLUSH RADIAL,
// TRICÔ CANELADO, NYLON ACETINADO, COURO, MOSTRADOR DE RELÓGIO E FAIXAS CURVAS
// ============================================================================

/** Mapa de relevo (bumpMap) em escala de cinza para tecidos (canvas, denim, knit, rib, nylon, leather). */
export function getFabricBumpTexture(
  mode: "canvas" | "denim" | "knit" | "rib" | "nylon" | "leather",
  repeatX = 5,
  repeatY = 5,
): THREE.CanvasTexture {
  const id = `bump:${mode}:${repeatX}:${repeatY}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 128;
  const [canvas, ctx] = makeCanvas(S, S);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, S, S);

  if (mode === "canvas") {
    for (let y = 0; y < S; y += 8) {
      for (let x = 0; x < S; x += 8) {
        const alt = ((x + y) / 8) % 2 === 0;
        ctx.fillStyle = alt ? "#b8b8b8" : "#545454";
        ctx.fillRect(x, y, 7, 3);
        ctx.fillStyle = alt ? "#626262" : "#acacac";
        ctx.fillRect(x, y + 4, 3, 4);
      }
    }
  } else if (mode === "denim") {
    ctx.lineWidth = 2.5;
    for (let i = -S; i < S * 2; i += 6) {
      ctx.strokeStyle = i % 12 === 0 ? "#c8c8c8" : "#4a4a4a";
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + S, S);
      ctx.stroke();
    }
  } else if (mode === "knit") {
    const cw = S / 8;
    const rh = S / 8;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const x = c * cw + cw * 0.5;
        const y = r * rh + rh * 0.5;
        ctx.strokeStyle = "#dcdcdc";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x - cw * 0.34, y - rh * 0.32);
        ctx.lineTo(x, y + rh * 0.32);
        ctx.lineTo(x + cw * 0.34, y - rh * 0.32);
        ctx.stroke();
        ctx.strokeStyle = "#3c3c3c";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y - rh * 0.45);
        ctx.lineTo(x, y + rh * 0.45);
        ctx.stroke();
      }
    }
  } else if (mode === "rib") {
    for (let x = 0; x < S; x += 8) {
      const g = ctx.createLinearGradient(x, 0, x + 8, 0);
      g.addColorStop(0, "#383838");
      g.addColorStop(0.5, "#e6e6e6");
      g.addColorStop(1, "#383838");
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 8, S);
    }
    ctx.strokeStyle = "rgba(0,0,0,0.16)";
    ctx.lineWidth = 1.2;
    for (let y = 0; y < S; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(S, y);
      ctx.stroke();
    }
  } else if (mode === "nylon") {
    for (let y = 0; y < S; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? "#969696" : "#6c6c6c";
      ctx.fillRect(0, y, S, 2);
    }
    for (let x = 0; x < S; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.14)";
      ctx.fillRect(x, 0, 2, S);
    }
  } else {
    for (let i = 0; i < 240; i++) {
      const rx = (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1;
      const ry = (((Math.sin(i * 78.233) * 19341.123) % 1) + 1) % 1;
      const rr = 3 + (i % 5);
      ctx.fillStyle = i % 2 === 0 ? "rgba(220,220,220,0.28)" : "rgba(35,35,35,0.28)";
      ctx.beginPath();
      ctx.arc(rx * S, ry * S, rr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Textura de fios sedosos de cabelo com brilho anisotrópico suave. */
export function getHairTexture(
  key: string,
  base: string,
  highlight: string,
  shadow: string,
  repeatX = 3,
  repeatY = 2,
): THREE.CanvasTexture {
  const id = `hair:${key}:${repeatX}:${repeatY}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 256;
  const [canvas, ctx] = makeCanvas(S, S);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 140; i++) {
    const x = (i / 140) * S;
    const rnd = (((Math.sin(i * 41.23) * 19283.4) % 1) + 1) % 1;
    ctx.strokeStyle = i % 3 === 0 ? highlight : shadow;
    ctx.globalAlpha = 0.18 + rnd * 0.26;
    ctx.lineWidth = 1.2 + rnd * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (rnd - 0.5) * 10, S * 0.33, x - (rnd - 0.5) * 10, S * 0.66, x, S);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const hg = ctx.createLinearGradient(0, S * 0.25, 0, S * 0.65);
  hg.addColorStop(0, "rgba(255,245,225,0)");
  hg.addColorStop(0.5, "rgba(255,242,218,0.16)");
  hg.addColorStop(1, "rgba(255,245,225,0)");
  ctx.fillStyle = hg;
  ctx.fillRect(0, S * 0.25, S, S * 0.4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Tricô canelado (dobra do gorro, barra de casaco e punhos). */
export function getRibKnitTexture(
  key: string,
  base: string,
  hi: string,
  shade: string,
  repeatX = 10,
  repeatY = 2,
): THREE.CanvasTexture {
  const id = `ribknit:${key}:${repeatX}:${repeatY}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 128;
  const [canvas, ctx] = makeCanvas(S, S);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);

  for (let x = 0; x < S; x += 16) {
    const g = ctx.createLinearGradient(x, 0, x + 16, 0);
    g.addColorStop(0, shade);
    g.addColorStop(0.28, base);
    g.addColorStop(0.5, hi);
    g.addColorStop(0.72, base);
    g.addColorStop(1, shade);
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 16, S);

    ctx.strokeStyle = "rgba(0,0,0,0.12)";
    ctx.lineWidth = 1.6;
    for (let y = 0; y < S; y += 10) {
      ctx.beginPath();
      ctx.moveTo(x + 4, y);
      ctx.lineTo(x + 8, y + 6);
      ctx.lineTo(x + 12, y);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Blush suave em gradiente radial orgânico (elimina elipses duras tipo "adesivo"!). */
export function getSoftBlushTexture(key: string, colorRgb: string, peakAlpha = 0.58): THREE.CanvasTexture {
  const id = `blush:${key}:${colorRgb}:${peakAlpha}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 128;
  const [canvas, ctx] = makeCanvas(S, S);
  const g = ctx.createRadialGradient(S / 2, S / 2, 2, S / 2, S / 2, S * 0.48);
  g.addColorStop(0.0, `rgba(${colorRgb},${peakAlpha})`);
  g.addColorStop(0.42, `rgba(${colorRgb},${(peakAlpha * 0.52).toFixed(3)})`);
  g.addColorStop(0.75, `rgba(${colorRgb},${(peakAlpha * 0.14).toFixed(3)})`);
  g.addColorStop(1.0, `rgba(${colorRgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Micro-granulação quentinha de pele (tira o aspecto liso de boneco plástico!). */
export function getSkinTexture(key: string, base: string, warm: string, cool: string): THREE.CanvasTexture {
  const id = `skin:${key}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 256;
  const [canvas, ctx] = makeCanvas(S, S);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);

  const vg = ctx.createLinearGradient(0, 0, 0, S);
  vg.addColorStop(0, "rgba(255,244,230,0.08)");
  vg.addColorStop(0.55, "rgba(255,210,185,0.06)");
  vg.addColorStop(1, "rgba(180,115,90,0.08)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 650; i++) {
    const rx = (((Math.sin(i * 19.19) * 43758.5453) % 1) + 1) % 1;
    const ry = (((Math.sin(i * 73.11) * 19341.123) % 1) + 1) % 1;
    const r = 1.0 + (i % 4) * 0.7;
    ctx.fillStyle = i % 2 === 0 ? warm : cool;
    ctx.globalAlpha = 0.055;
    ctx.beginPath();
    ctx.arc(rx * S, ry * S, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Textura de redinha mesh (traseira do boné trucker!). */
export function getMeshCapTexture(key: string, base: string, hole: string): THREE.CanvasTexture {
  const id = `capmesh:${key}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 128;
  const [canvas, ctx] = makeCanvas(S, S);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = hole;
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 12; col++) {
      const cx = (col + (row % 2 === 0 ? 0.25 : 0.75)) * (S / 12);
      const cy = (row + 0.5) * (S / 12);
      ctx.beginPath();
      ctx.arc(cx, cy, 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Mostrador detalhado de relógio esportivo / altímetro de aviação (CanvasTexture 128px). */
export function getWatchDialTexture(): THREE.CanvasTexture {
  const id = "watch:aero";
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 128;
  const h = S / 2;
  const [canvas, ctx] = makeCanvas(S, S);
  const bg = ctx.createRadialGradient(h, h, 4, h, h, h);
  bg.addColorStop(0, "#0f2c59");
  bg.addColorStop(1, "#061024");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(h, h, h, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = i % 3 === 0 ? "#38bdf8" : "#cbd5e1";
    ctx.lineWidth = i % 3 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(h + Math.cos(a) * 44, h + Math.sin(a) * 44);
    ctx.lineTo(h + Math.cos(a) * 56, h + Math.sin(a) * 56);
    ctx.stroke();
  }
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(h, h);
  ctx.lineTo(h + 26, h - 18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(h, h);
  ctx.lineTo(h - 14, h - 32);
  ctx.stroke();
  ctx.strokeStyle = "#fb923c";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(h, h);
  ctx.lineTo(h + 34, h + 16);
  ctx.stroke();
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.arc(h, h, 5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Etiqueta de couro com floco de neve bordado para a dobra do gorro de inverno. */
export function getBeanieLabelTexture(): THREE.CanvasTexture {
  const id = "beanie:label";
  const hit = texCache.get(id);
  if (hit) return hit;

  const [canvas, ctx] = makeCanvas(160, 96);
  ctx.fillStyle = "#8c522b";
  ctx.fillRect(0, 0, 160, 96);
  ctx.strokeStyle = "#fef3c7";
  ctx.lineWidth = 3.5;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(10, 10, 140, 76);
  ctx.setLineDash([]);
  ctx.save();
  ctx.translate(80, 48);
  ctx.strokeStyle = "#fffbeb";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24);
    ctx.stroke();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Faixa de zíper com dentinhos metálicos nítidos. */
export function getZipperTrackTexture(tapeColor = "#334155", teethColor = "#e2e8f0"): THREE.CanvasTexture {
  const id = `zip:${tapeColor}:${teethColor}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const [canvas, ctx] = makeCanvas(64, 256);
  ctx.fillStyle = tapeColor;
  ctx.fillRect(0, 0, 64, 256);
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(10, 256);
  ctx.moveTo(54, 0);
  ctx.lineTo(54, 256);
  ctx.stroke();
  ctx.setLineDash([]);
  for (let y = 2; y < 256; y += 9) {
    ctx.fillStyle = teethColor;
    ctx.fillRect(21, y, 12, 4.5);
    ctx.fillRect(31, y + 4.5, 12, 4.5);
    ctx.fillStyle = "#64748b";
    ctx.fillRect(21, y + 4.2, 22, 1.2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2.4);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Faixa de tecido curvada/ondulada (para ponta orgânica de cachecol!). */
export function getCurvedScarfGeo(key: string): THREE.BufferGeometry {
  const id = `scarf-tail:${key}`;
  const hit = geoCache.get(id);
  if (hit) return hit;

  const segY = 18;
  const segX = 8;
  const w = 0.098;
  const h = 0.30;
  const geo = new THREE.BoxGeometry(w, h, 0.026, segX, segY, 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = (h * 0.5 - y) / h;
    const flare = 1.0 + t * 0.24;
    const drapeZ = Math.sin(t * Math.PI * 0.92) * 0.036 + t * 0.028;
    const waveX = Math.sin(t * Math.PI * 1.35) * 0.016;
    const rippleZ = Math.cos((x / w) * Math.PI * 2.0) * 0.006 * t;
    pos.setXYZ(i, x * flare + waveX, y, z + drapeZ + rippleZ);
  }
  geo.computeVertexNormals();
  geoCache.set(id, geo);
  return geo;
}

/** Casaco puffer esculpido como LatheGeometry acolchoada contínua (elimina "bolas empilhadas"!). */
export function getPufferTorsoGeo(key: string): THREE.BufferGeometry {
  const id = `puffer-torso:${key}`;
  const hit = geoCache.get(id);
  if (hit) return hit;

  const pts: THREE.Vector2[] = [];
  const totalH = 0.54;
  const steps = 64;
  const baffles = 4;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const baseR =
      t < 0.06
        ? THREE.MathUtils.lerp(0.18, 0.242, t / 0.06)
        : t > 0.88
          ? THREE.MathUtils.lerp(0.212, 0.125, (t - 0.88) / 0.12)
          : 0.242 - 0.024 * Math.sin(t * Math.PI * 1.1) - t * 0.024;
    const phase = (t * baffles) % 1;
    const puff = t > 0.05 && t < 0.94 ? Math.pow(Math.sin(phase * Math.PI), 0.58) * 0.024 : 0;
    pts.push(new THREE.Vector2(Math.max(0.01, baseR + puff), t * totalH));
  }
  pts.push(new THREE.Vector2(0.0, totalH + 0.006));
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.computeVertexNormals();
  geoCache.set(id, geo);
  return geo;
}

/** Etiqueta bordada "SKY" de bolso para o colete aviador. */
export function getNameTagTexture(label = "SKY"): THREE.CanvasTexture {
  const id = `nametag:${label}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const [canvas, ctx] = makeCanvas(160, 56);
  ctx.fillStyle = "#122645";
  ctx.fillRect(0, 0, 160, 56);
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 152, 48);
  ctx.fillStyle = "#fef3c7";
  ctx.font = "900 28px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 80, 29);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

// ============================================================================
// Texturas temáticas v3+ — Cozinha & Termodinâmica (Vídeo 5: Geladeira)
// ============================================================================

/** Patch bordado circular de ciência térmica (floco ciano + chama coral + anel dourado) pro avental do Lucas! */
export function getThermoPatchTexture(): THREE.CanvasTexture {
  const id = "patch:thermo-v1";
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 256;
  const h = S / 2;
  const [c, ctx] = makeCanvas(S, S);
  const bg = ctx.createLinearGradient(0, 0, S, S);
  bg.addColorStop(0, "#0c4a6e");
  bg.addColorStop(0.55, "#0e7490");
  bg.addColorStop(1, "#0f766e");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(h, h, h - 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(h, h, h - 18, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.closePath();
  ctx.fillStyle = "rgba(249, 115, 22, 0.36)";
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(h, h, h - 12, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([8, 7]);
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(h, h, h - 25, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.save();
  ctx.translate(h, h);
  ctx.strokeStyle = "#e0f2fe";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -64);
    ctx.moveTo(0, -40);
    ctx.lineTo(-18, -54);
    ctx.moveTo(0, -40);
    ctx.lineTo(18, -54);
    ctx.stroke();
  }
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Piso cerâmico quadriculado acolhedor de cozinha com rejunte suave. */
export function getKitchenTileTexture(repeatX = 6, repeatY = 6): THREE.CanvasTexture {
  const id = `ktile:${repeatX}:${repeatY}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 256;
  const h = S / 2;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = "#d4cab8";
  ctx.fillRect(0, 0, S, S);
  const colors = ["#faf5ec", "#dfecee", "#dfecee", "#faf5ec"];
  for (let r = 0; r < 2; r++) {
    for (let col = 0; col < 2; col++) {
      ctx.fillStyle = colors[r * 2 + col];
      ctx.fillRect(col * h + 4, r * h + 4, h - 8, h - 8);
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.fillRect(col * h + 6, r * h + 6, h - 12, 10);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Azulejo metrô (subway tile) luminoso para a parede da cozinha. */
export function getSubwayTileTexture(repeatX = 5, repeatY = 3): THREE.CanvasTexture {
  const id = `subway:${repeatX}:${repeatY}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = "#c9d4df";
  ctx.fillRect(0, 0, S, S);
  const rows = 4;
  const rh = S / rows;
  const cw = S / 2;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw / 2);
    for (let col = -1; col <= 2; col++) {
      const x = col * cw + off;
      const y = r * rh;
      const g = ctx.createLinearGradient(x, y, x, y + rh);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#edf3f7");
      ctx.fillStyle = g;
      ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Madeira de carvalho quente com veios orgânicos (bancada, colher de pau, tábua). */
export function getWoodGrainTexture(key = "oak", base = "#c99862", grain = "#9b6a39", repeat = 2): THREE.CanvasTexture {
  const id = `wood:${key}:${repeat}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = grain;
  for (let i = 0; i < 42; i++) {
    const y0 = (i / 42) * S;
    ctx.globalAlpha = 0.16 + ((i * 19) % 10) * 0.025;
    ctx.lineWidth = i % 5 === 0 ? 3.2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(S * 0.33, y0 + Math.sin(i) * 7, S * 0.66, y0 - Math.cos(i) * 7, S, y0);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Display digital LED na porta da geladeira (−18°C / 4°C). */
export function getFridgeDisplayTexture(fz = "-18°C", fr = "4°C", alert = false): THREE.CanvasTexture {
  const id = `fdisp:${fz}:${fr}:${alert}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const [c, ctx] = makeCanvas(192, 256);
  ctx.fillStyle = "#0b1422";
  ctx.fillRect(0, 0, 192, 256);
  ctx.strokeStyle = alert ? "#ef4444" : "#38bdf8";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 176, 240);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "700 18px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FREEZER", 96, 48);
  ctx.fillStyle = "#38bdf8";
  ctx.font = "900 44px system-ui, sans-serif";
  ctx.fillText(fz, 96, 98);

  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(28, 128);
  ctx.lineTo(164, 128);
  ctx.stroke();

  ctx.fillStyle = "#94a3b8";
  ctx.font = "700 18px system-ui, sans-serif";
  ctx.fillText("GELAD.", 96, 162);
  ctx.fillStyle = alert ? "#fb7185" : "#34d399";
  ctx.font = "900 48px system-ui, sans-serif";
  ctx.fillText(fr, 96, 214);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Mostrador circular de manômetro / medidor kWh de alta legibilidade. */
export function getGaugeDialTexture(unit: string, lo: string, hi: string): THREE.CanvasTexture {
  const id = `gauge:${unit}:${lo}:${hi}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 256;
  const h = S / 2;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.arc(h, h, h - 4, 0, Math.PI * 2);
  ctx.fill();

  const arcs: Array<[number, number, string]> = [
    [Math.PI * 0.78, Math.PI * 1.25, "#0ea5e9"],
    [Math.PI * 1.25, Math.PI * 1.72, "#f59e0b"],
    [Math.PI * 1.72, Math.PI * 2.22, "#ef4444"],
  ];
  for (const [a0, a1, col] of arcs) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(h, h, h - 30, a0, a1);
    ctx.stroke();
  }
  ctx.strokeStyle = "#0f172a";
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.78 + (i / 10) * Math.PI * 1.44;
    ctx.lineWidth = i % 5 === 0 ? 5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(h + Math.cos(a) * (h - 48), h + Math.sin(a) * (h - 48));
    ctx.lineTo(h + Math.cos(a) * (h - 18), h + Math.sin(a) * (h - 18));
    ctx.stroke();
  }
  ctx.fillStyle = "#0f172a";
  ctx.font = "900 32px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(unit, h, h + 58);
  ctx.font = "800 18px system-ui, sans-serif";
  ctx.fillStyle = "#0284c7";
  ctx.fillText(lo, 78, h + 84);
  ctx.fillStyle = "#dc2626";
  ctx.fillText(hi, S - 78, h + 84);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

// ============================================================================
// TEXTURAS EXCLUSIVAS — VÍDEO 6 ("Como funciona o GPS?")
// ============================================================================

/** Patch bordado circular de bússola dourada (jaqueta corta-vento do Léo v3+). */
export function getCompassPatchTexture(): THREE.CanvasTexture {
  const id = "gps:compass-patch";
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 256;
  const h = S / 2;
  const [c, ctx] = makeCanvas(S, S);
  const g = ctx.createRadialGradient(h, h, 10, h, h, h);
  g.addColorStop(0, "#1e3a8a");
  g.addColorStop(1, "#0b1936");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(h, h, h - 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(h, h, h - 18, 0, Math.PI * 2);
  ctx.stroke();

  const drawTri = (ang: number, col: string, len: number) => {
    ctx.save();
    ctx.translate(h, h);
    ctx.rotate(ang);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.lineTo(18, 0);
    ctx.lineTo(-18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  drawTri(0, "#ef4444", 78);
  drawTri(Math.PI, "#e2e8f0", 78);
  drawTri(Math.PI / 2, "#38bdf8", 58);
  drawTri(-Math.PI / 2, "#38bdf8", 58);

  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.arc(h, h, 14, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Tela de smartphone 3D super nítida (Modo Avião / Chegou / Só GPS / Ruas+Trânsito). */
export function getPhoneMapTexture(mode: "airplane" | "arrived" | "gpsOnly" | "roads"): THREE.CanvasTexture {
  const id = `gps:phone:${mode}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const W = 256;
  const H = 448;
  const [c, ctx] = makeCanvas(W, H);

  if (mode === "gpsOnly") {
    ctx.fillStyle = "#08172b";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(56,189,248,0.22)";
    ctx.lineWidth = 2;
    for (let x = 32; x < W; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 32; y < H; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.fillStyle = "rgba(56,189,248,0.28)";
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 54, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#bae6fd";
    ctx.font = "900 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PONTINHO GPS", W / 2, 74);
    ctx.fillStyle = "#34d399";
    ctx.font = "800 18px system-ui, sans-serif";
    ctx.fillText("GRÁTIS DO CÉU", W / 2, H - 48);
  } else {
    ctx.fillStyle = "#daf0e4";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#86efac";
    ctx.fillRect(16, 86, 86, 98);
    ctx.fillRect(156, 236, 82, 110);
    ctx.fillStyle = "#7dd3fc";
    ctx.beginPath();
    ctx.moveTo(0, 320);
    ctx.bezierCurveTo(90, 290, 150, 390, W, 355);
    ctx.lineTo(W, 395);
    ctx.bezierCurveTo(150, 428, 90, 332, 0, 362);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(0, 195); ctx.lineTo(W, 195);
    ctx.moveTo(124, 54); ctx.lineTo(124, H);
    ctx.moveTo(0, 290); ctx.lineTo(W, 130);
    ctx.stroke();

    if (mode === "roads") {
      ctx.lineWidth = 10;
      ctx.strokeStyle = "#22c55e";
      ctx.beginPath(); ctx.moveTo(124, 380); ctx.lineTo(124, 210); ctx.stroke();
      ctx.strokeStyle = "#f59e0b";
      ctx.beginPath(); ctx.moveTo(124, 210); ctx.lineTo(124, 130); ctx.stroke();
      ctx.strokeStyle = "#ef4444";
      ctx.beginPath(); ctx.moveTo(22, 195); ctx.lineTo(118, 195); ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(14, 16, W - 28, 46);
      ctx.fillStyle = "#fde047";
      ctx.font = "900 18px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("RUAS + TRÂNSITO", W / 2, 46);
    } else {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, W, 56);
      ctx.fillStyle = mode === "arrived" ? "#34d399" : "#fb923c";
      ctx.font = "900 17px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(mode === "arrived" ? "CHEGOU! ✓" : "SEM INTERNET", W / 2, 36);
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(124, 340); ctx.lineTo(124, 195); ctx.lineTo(190, 195);
      ctx.stroke();
      const px = mode === "arrived" ? 190 : 124;
      const py = mode === "arrived" ? 195 : 230;
      ctx.fillStyle = "rgba(37,99,235,0.28)";
      ctx.beginPath(); ctx.arc(px, py, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(px, py, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2563eb";
      ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = mode === "arrived" ? "#059669" : "#0ea5e9";
      ctx.fillRect(18, H - 72, W - 36, 52);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 19px system-ui, sans-serif";
      ctx.fillText(mode === "arrived" ? "MIRANTE · 0 m" : "GPS ATIVO ●", W / 2, H - 39);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Textura estilizada da Terra (oceanos azuis vivos, continentes verdes, calotas e nuvens). */
export function getEarthMapTexture(): THREE.CanvasTexture {
  const id = "gps:earth-stylized";
  const hit = texCache.get(id);
  if (hit) return hit;

  const W = 512;
  const H = 256;
  const [c, ctx] = makeCanvas(W, H);
  const og = ctx.createLinearGradient(0, 0, 0, H);
  og.addColorStop(0, "#0ea5e9");
  og.addColorStop(0.5, "#0284c7");
  og.addColorStop(1, "#0369a1");
  ctx.fillStyle = og;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#22c55e";
  const blobs: Array<[number, number, number, number, number]> = [
    [135, 92, 48, 36, -0.2],
    [168, 166, 30, 44, 0.25],
    [275, 86, 38, 22, 0.1],
    [282, 148, 36, 42, -0.08],
    [372, 92, 68, 34, 0.06],
    [418, 182, 28, 18, -0.15],
  ];
  for (const [bx, by, rx, ry, rot] of blobs) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4ade80";
    ctx.beginPath();
    ctx.ellipse(-rx * 0.2, -ry * 0.18, rx * 0.52, ry * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#22c55e";
    ctx.restore();
  }
  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(0, 0, W, 16);
  ctx.fillRect(0, H - 15, W, 15);
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  for (let i = 0; i < 16; i++) {
    const cx = (i * 67 + 24) % W;
    const cy = 36 + ((i * 39) % (H - 72));
    ctx.beginPath();
    ctx.ellipse(cx, cy, 24 + (i % 3) * 10, 7, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Painel solar fotovoltaico azul-cobalto com grade metálica prateada. */
export function getSolarPanelTexture(): THREE.CanvasTexture {
  const id = "gps:solar-panel";
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, "#1d4ed8");
  g.addColorStop(0.5, "#1e40af");
  g.addColorStop(1, "#0f2c75");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = "#93c5fd";
  ctx.lineWidth = 4;
  for (let i = 0; i <= 4; i++) {
    const p = (i / 4) * S;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, S); ctx.stroke();
  }
  ctx.lineWidth = 2.5;
  for (let j = 0; j <= 8; j++) {
    const p = (j / 8) * S;
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(S, p); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Mostrador de relógio limpo e vibrante para cenas de tempo/precisão. */
export function getClockFaceTexture(label: string, accent: string): THREE.CanvasTexture {
  const id = `gps:clock:${label}:${accent}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 256;
  const h = S / 2;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath(); ctx.arc(h, h, h - 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 14;
  ctx.beginPath(); ctx.arc(h, h, h - 14, 0, Math.PI * 2); ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const major = i % 3 === 0;
    ctx.strokeStyle = major ? "#0f172a" : "#64748b";
    ctx.lineWidth = major ? 7 : 3.5;
    ctx.beginPath();
    ctx.moveTo(h + Math.cos(a) * (h - (major ? 46 : 36)), h + Math.sin(a) * (h - (major ? 46 : 36)));
    ctx.lineTo(h + Math.cos(a) * (h - 24), h + Math.sin(a) * (h - 24));
    ctx.stroke();
  }
  ctx.fillStyle = accent;
  ctx.font = "900 22px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, h, h + 58);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Textura de placa de madeira da trilha ("MIRANTE · 1.840 m" / "SEM REDE" / "CHEGOU! ✓"). */
export function getTrailSignTexture(mode: "title" | "nosignal" | "arrived"): THREE.CanvasTexture {
  const id = `gps-sign:${mode}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const [c, ctx] = makeCanvas(512, 160);
  if (mode === "title") {
    ctx.fillStyle = "#8c5222";
    ctx.fillRect(0, 0, 512, 160);
    for (let y = 0; y < 160; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? "rgba(62,31,8,0.28)" : "rgba(255,210,160,0.08)";
      ctx.fillRect(0, y, 512, 3);
    }
    ctx.strokeStyle = "#4b260b";
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, 500, 148);
    ctx.fillStyle = "#d4d4d8";
    for (const [nx, ny] of [[28, 30], [28, 130], [484, 30], [484, 130]]) {
      ctx.beginPath(); ctx.arc(nx, ny, 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#fef3c7";
    ctx.font = "900 54px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("MIRANTE", 256, 76);
    ctx.fillStyle = "#fde68a";
    ctx.font = "800 32px system-ui, sans-serif";
    ctx.fillText("▲  1.840 m  ▲", 256, 126);
  } else if (mode === "nosignal") {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 12;
    ctx.strokeRect(8, 8, 496, 144);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = "#475569";
      ctx.fillRect(42 + i * 19, 108 - i * 18, 13, 24 + i * 18);
    }
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(34, 46); ctx.lineTo(122, 126); ctx.stroke();
    ctx.fillStyle = "#fca5a5";
    ctx.font = "900 44px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SEM REDE", 308, 76);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "800 30px system-ui, sans-serif";
    ctx.fillText("GPS ONLINE ✓", 308, 122);
  } else {
    ctx.fillStyle = "#065f46";
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = "#6ee7b7";
    ctx.lineWidth = 12;
    ctx.strokeRect(8, 8, 496, 144);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 50px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CHEGOU! ✓", 256, 78);
    ctx.fillStyle = "#a7f3d0";
    ctx.font = "800 30px system-ui, sans-serif";
    ctx.fillText("DESTINO 0 m", 256, 124);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Textura orgânica de prado/grama de montanha com variação tonal e florzinhas sutis. */
export function getGrassMeadowTexture(): THREE.CanvasTexture {
  const id = "gps-grass-meadow";
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 512;
  const [c, ctx] = makeCanvas(S, S);
  const g = ctx.createRadialGradient(S * 0.5, S * 0.5, 40, S * 0.5, S * 0.5, S * 0.54);
  g.addColorStop(0, "#4ade80");
  g.addColorStop(0.55, "#22c55e");
  g.addColorStop(1, "#15803d");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 95; i++) {
    const x = (i * 173 + 29) % S;
    const y = (i * 251 + 67) % S;
    const r = 14 + (i % 5) * 9;
    ctx.fillStyle = i % 2 === 0 ? "rgba(134,239,172,0.16)" : "rgba(21,128,61,0.18)";
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 420; i++) {
    const x = (i * 97 + 13) % S;
    const y = (i * 193 + 41) % S;
    ctx.strokeStyle = i % 3 === 0 ? "rgba(187,247,208,0.42)" : "rgba(20,83,45,0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + ((i % 5) - 2) * 2, y - 6 - (i % 4) * 2);
    ctx.stroke();
  }
  const flowerCols = ["#fef08a", "#ffffff", "#fda4af"];
  for (let i = 0; i < 36; i++) {
    const x = (i * 139 + 53) % S;
    const y = (i * 227 + 89) % S;
    ctx.fillStyle = flowerCols[i % 3];
    ctx.beginPath(); ctx.arc(x, y, 2.4, 0, Math.PI * 2); ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Textura de trilha de terra batida com cascalho. */
export function getTrailDirtTexture(): THREE.CanvasTexture {
  const id = "gps-trail-dirt";
  const hit = texCache.get(id);
  if (hit) return hit;

  const [c, ctx] = makeCanvas(256, 512);
  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, "#b88d5a");
  g.addColorStop(0.22, "#d8b483");
  g.addColorStop(0.5, "#e6c79c");
  g.addColorStop(0.78, "#d8b483");
  g.addColorStop(1, "#b88d5a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);

  for (let i = 0; i < 240; i++) {
    const x = (i * 83 + 17) % 256;
    const y = (i * 149 + 31) % 512;
    ctx.fillStyle = i % 2 === 0 ? "rgba(120,76,36,0.22)" : "rgba(255,244,224,0.24)";
    ctx.beginPath(); ctx.arc(x, y, 1.5 + (i % 4), 0, Math.PI * 2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Textura ripstop de barraca de camping de montanha. */
export function getTentFabricTexture(): THREE.CanvasTexture {
  const id = "gps-tent-ripstop";
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 256;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = "#f97316";
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = "#fef3c7";
  ctx.fillRect(0, S * 0.62, S, S * 0.16);
  ctx.fillStyle = "#0ea5e9";
  ctx.fillRect(0, S * 0.78, S, S * 0.05);
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 1;
  for (let i = 0; i < S; i += 12) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(S, i); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Blush radial suave + sardinhas delicadas estilo animação 3D de estúdio. */
export function getFrecklesBlushTexture(key: string, peakAlpha = 0.44): THREE.CanvasTexture {
  const id = `freckles-blush:${key}:${peakAlpha}`;
  const hit = texCache.get(id);
  if (hit) return hit;

  const S = 128;
  const [c, ctx] = makeCanvas(S, S);
  const g = ctx.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, S * 0.48);
  g.addColorStop(0, `rgba(244, 114, 114, ${peakAlpha})`);
  g.addColorStop(0.55, `rgba(244, 130, 120, ${peakAlpha * 0.45})`);
  g.addColorStop(1, "rgba(244, 130, 120, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  ctx.fillStyle = "rgba(155, 88, 52, 0.34)";
  for (const [fx, fy, fr] of [[44, 58, 2.5], [58, 50, 2.0], [72, 60, 2.4], [52, 70, 1.9], [66, 72, 2.1]]) {
    ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}

/** Patch bordado de nuvem+raio para o moletom da Nina. */
export function getCloudPatchTexture(): THREE.CanvasTexture {
  const id = "nina-cloud-patch";
  const hit = texCache.get(id);
  if (hit) return hit;
  const S = 128;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = "#1e3a8a";
  ctx.beginPath(); ctx.arc(64, 64, 58, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#fef08a";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(48, 58, 17, 0, Math.PI * 2);
  ctx.arc(68, 52, 21, 0, Math.PI * 2);
  ctx.arc(84, 60, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.moveTo(64, 68); ctx.lineTo(54, 90); ctx.lineTo(66, 90); ctx.lineTo(58, 108);
  ctx.lineTo(78, 84); ctx.lineTo(66, 84); ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  texCache.set(id, tex);
  return tex;
}
