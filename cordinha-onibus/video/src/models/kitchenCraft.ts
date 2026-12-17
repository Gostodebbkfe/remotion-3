import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

function makeTex(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, repeat?: [number, number]): THREE.CanvasTexture {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

/** Bancada de mármore Carrara quente com veios suaves e micro-brilho */
export function getMarbleCounterTexture(): THREE.CanvasTexture {
  return makeTex("mw-marble", 512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#f8f6f2");
    g.addColorStop(0.5, "#f1ede6");
    g.addColorStop(1, "#ebe5dc");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Veios delicados
    const veins = [
      [[0, 90], [160, 140], [320, 110], [512, 195]],
      [[0, 290], [180, 240], [340, 310], [512, 265]],
      [[40, 0], [190, 210], [280, 370], [440, 512]],
      [[260, 0], [330, 180], [420, 290], [512, 410]],
    ];
    veins.forEach((pts, vi) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        const mx = (pts[i - 1][0] + pts[i][0]) * 0.5;
        const my = (pts[i - 1][1] + pts[i][1]) * 0.5 + (vi % 2 === 0 ? 18 : -16);
        ctx.quadraticCurveTo(mx, my, pts[i][0], pts[i][1]);
      }
      ctx.strokeStyle = vi % 2 === 0 ? "rgba(148,140,128,0.22)" : "rgba(186,171,148,0.18)";
      ctx.lineWidth = vi === 0 ? 7 : 4;
      ctx.stroke();
      ctx.strokeStyle = "rgba(100,116,139,0.11)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    // Micro-granulação
    for (let i = 0; i < 650; i++) {
      const x = (i * 173) % w;
      const y = (i * 293) % h;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.45)" : "rgba(160,150,138,0.12)";
      ctx.fillRect(x, y, 2, 2);
    }
  }, [2, 1]);
}

/** Avental jeans índigo com trama diagonal (twill) + costura dupla dourada */
export function getDenimApronTexture(): THREE.CanvasTexture {
  return makeTex("mw-denim", 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#2b4c7e";
    ctx.fillRect(0, 0, w, h);
    // Trama diagonal jeans
    for (let i = -h; i < w + h; i += 4) {
      ctx.strokeStyle = i % 8 === 0 ? "rgba(147,197,253,0.14)" : "rgba(15,23,42,0.16)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
    }
    // Fios horizontais sutis
    for (let y = 0; y < h; y += 6) {
      ctx.fillStyle = "rgba(255,255,255,0.04)";
      ctx.fillRect(0, y, w, 1.5);
    }
    // Costura dupla pespontada caramelo nas bordas
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 5]);
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(17, 17, w - 34, h - 34);
    ctx.setLineDash([]);
  });
}

/** Xadrez vichy coral & branco para a faixa de cabelo / laço da Bia v5 */
export function getGinghamRibbonTexture(): THREE.CanvasTexture {
  return makeTex("mw-gingham", 128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#fff7ed";
    ctx.fillRect(0, 0, w, h);
    const step = 16;
    ctx.fillStyle = "rgba(244,63,94,0.42)";
    for (let x = 0; x < w; x += step * 2) ctx.fillRect(x, 0, step, h);
    for (let y = 0; y < h; y += step * 2) ctx.fillRect(0, y, w, step);
  }, [3, 1]);
}

/** Pano de prato listrado dobrado no bolso do avental */
export function getStripedClothTexture(): THREE.CanvasTexture {
  return makeTex("mw-cloth", 128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#fefce8";
    ctx.fillRect(0, 0, w, h);
    const colors = ["#ef4444", "#f97316", "#ef4444", "#fbbf24"];
    for (let x = 0; x < w; x += 24) {
      ctx.fillStyle = colors[(x / 24) % colors.length];
      ctx.fillRect(x, 0, 9, h);
    }
    ctx.fillStyle = "rgba(0,0,0,0.06)";
    for (let y = 0; y < h; y += 5) ctx.fillRect(0, y, w, 1);
  });
}

/** Patch bordado fofo de tigela de sopa quente para o avental da Bia v5 */
export function getSoupPatchTexture(): THREE.CanvasTexture {
  return makeTex("mw-patch-soup", 128, 128, (ctx) => {
    ctx.clearRect(0, 0, 128, 128);
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fillStyle = "#fff7ed";
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#f97316";
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(64, 64, 49, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Tigelinha vermelha
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(64, 68, 30, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fb923c";
    ctx.fillRect(38, 63, 52, 7);
    // 3 ondinas de vapor
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    for (const sx of [49, 64, 79]) {
      ctx.beginPath();
      ctx.moveTo(sx, 54);
      ctx.quadraticCurveTo(sx - 6, 44, sx, 34);
      ctx.stroke();
    }
  });
}

/** Patch bordado de foguete para o moletom do Téo v5 */
export function getRocketPatchTexture(): THREE.CanvasTexture {
  return makeTex("mw-patch-rocket", 128, 128, (ctx) => {
    ctx.clearRect(0, 0, 128, 128);
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#38bdf8";
    ctx.stroke();
    // Estrelinhas
    ctx.fillStyle = "#fef08a";
    for (const [x, y, r] of [[34, 42, 3], [92, 38, 3.5], [90, 86, 2.5], [36, 88, 2.5]]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Foguete
    ctx.save();
    ctx.translate(64, 64);
    ctx.rotate(0.45);
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(-10, 22);
    ctx.lineTo(0, 42);
    ctx.lineTo(10, 22);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(-12, -14);
    ctx.lineTo(0, -34);
    ctx.lineTo(12, -14);
    ctx.fill();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(0, -3, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

/** Grade metálica furadinha translúcida da porta do micro-ondas */
export function getMicrowaveMeshTexture(repeatX = 12, repeatY = 8): THREE.CanvasTexture {
  return makeTex(`mw-mesh-${repeatX}-${repeatY}`, 64, 64, (ctx, w, h) => {
    ctx.fillStyle = "rgba(15,23,42,0.72)";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "destination-out";
    for (const [cx, cy] of [[16, 16], [48, 16], [32, 48], [0, 48], [64, 48]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 10.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }, [repeatX, repeatY]);
}

/** Painel digital do micro-ondas (display LED + botões táteis) */
export function getMicrowavePanelTexture(timeStr: string, statusStr: string, ledColor = "#34d399"): THREE.CanvasTexture {
  return makeTex(`mw-panel-${timeStr}-${statusStr}-${ledColor}`, 256, 512, (ctx, w, h) => {
    // Fundo inox escuro
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#1e293b");
    g.addColorStop(1, "#0f172a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Moldura do display digital
    ctx.fillStyle = "#020617";
    ctx.fillRect(22, 34, w - 44, 112);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 4;
    ctx.strokeRect(22, 34, w - 44, 112);

    ctx.fillStyle = ledColor;
    ctx.font = "900 54px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(timeStr, w / 2, 78);

    ctx.font = "700 20px sans-serif";
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(statusStr, w / 2, 124);

    // Grade de botões 3x4
    const labels = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "SOPA", "0", "+30s"];
    for (let i = 0; i < 12; i++) {
      const r = Math.floor(i / 3);
      const c = i % 3;
      const bx = 26 + c * 70;
      const by = 178 + r * 54;
      ctx.fillStyle = i === 11 ? "#0284c7" : "#334155";
      ctx.fillRect(bx, by, 60, 42);
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, 60, 42);
      ctx.fillStyle = "#f8fafc";
      ctx.font = i === 9 || i === 11 ? "800 14px sans-serif" : "800 22px sans-serif";
      ctx.fillText(labels[i], bx + 30, by + 22);
    }

    // Botão INICIAR (verde) e PARAR (vermelho)
    ctx.fillStyle = "#10b981";
    ctx.fillRect(26, 412, 96, 54);
    ctx.fillStyle = "#052e16";
    ctx.font = "900 18px sans-serif";
    ctx.fillText("LIGAR", 74, 440);

    ctx.fillStyle = "#ef4444";
    ctx.fillRect(134, 412, 96, 54);
    ctx.fillStyle = "#ffffff";
    ctx.fillText("PARAR", 182, 440);
  });
}

/** Relógio de parede simpático da cozinha */
export function getWallClockTexture(): THREE.CanvasTexture {
  return makeTex("mw-wallclock", 256, 256, (ctx) => {
    ctx.fillStyle = "#fffbeb";
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r0 = i % 3 === 0 ? 88 : 98;
      ctx.strokeStyle = i % 3 === 0 ? "#0f172a" : "#64748b";
      ctx.lineWidth = i % 3 === 0 ? 8 : 4;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0);
      ctx.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112);
      ctx.stroke();
    }
  });
}

/** Corte transversal em camadas de lasanha (massa, molho, queijo!) */
export function getLasagnaCrossTexture(): THREE.CanvasTexture {
  return makeTex("mw-lasagna", 256, 128, (ctx, w, h) => {
    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(0, 0, w, h);
    const layers = [
      [0, 18, "#f59e0b"],   // queijo gratinado topo
      [18, 12, "#fde68a"],  // massa
      [30, 22, "#dc2626"],  // molho bolonhesa
      [52, 12, "#fef3c7"],  // bechamel/queijo
      [64, 12, "#fde047"],  // massa
      [76, 22, "#b91c1c"],  // molho
      [98, 12, "#fef9c3"],  // queijo
      [110, 18, "#fcd34d"], // massa base
    ] as const;
    for (const [y, lh, col] of layers) {
      ctx.fillStyle = col;
      ctx.fillRect(0, y, w, lh);
    }
    // Pontinhos de carne/manjericão
    for (let i = 0; i < 90; i++) {
      const x = (i * 37) % w;
      const y = i % 2 === 0 ? 34 + (i % 14) : 80 + (i % 14);
      ctx.fillStyle = i % 7 === 0 ? "#16a34a" : "#7f1d1d";
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** Textura de sopa cremosa de abóbora/tomate com salsinha e creme */
export function getSoupSurfaceTexture(): THREE.CanvasTexture {
  return makeTex("mw-soup-top", 256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 128);
    g.addColorStop(0, "#fb923c");
    g.addColorStop(0.65, "#ea580c");
    g.addColorStop(1, "#c2410c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    // Espiral de creme branco
    ctx.strokeStyle = "rgba(255,247,237,0.86)";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i < 120; i++) {
      const a = i * 0.14;
      const r = i * 0.72;
      const x = 128 + Math.cos(a) * r;
      const y = 128 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    // Folhinhas verdes de salsinha + croutons
    for (const [x, y, col, r] of [
      [110, 118, "#16a34a", 7],
      [142, 134, "#15803d", 6],
      [126, 102, "#22c55e", 5],
      [96, 146, "#fde68a", 8],
      [152, 106, "#fcd34d", 7],
    ] as const) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** Quadro/plaquinha fofa de cozinha na parede ("COZINHA DA BIA") */
export function getKitchenPosterTexture(): THREE.CanvasTexture {
  return makeTex("mw-poster", 256, 160, (ctx, w, h) => {
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = "#9a3412";
    ctx.font = "900 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CIÊNCIA NA", w / 2, 62);
    ctx.fillStyle = "#ea580c";
    ctx.font = "900 34px sans-serif";
    ctx.fillText("COZINHA", w / 2, 106);
    ctx.fillStyle = "#f59e0b";
    ctx.font = "700 18px sans-serif";
    ctx.fillText("★  BON APPÉTIT  ★", w / 2, 136);
  });
}

/** Régua amarela graduada em cm para s9 (~1 a 2 cm) */
export function getRulerCmTexture(): THREE.CanvasTexture {
  return makeTex("mw-ruler", 512, 128, (ctx, w, h) => {
    ctx.fillStyle = "#facc15";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#854d0e";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    for (let i = 0; i <= 20; i++) {
      const x = 24 + (i / 20) * (w - 48);
      const major = i % 5 === 0;
      ctx.strokeStyle = "#1c1917";
      ctx.lineWidth = major ? 5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, major ? 56 : 34);
      ctx.stroke();
      if (major) {
        ctx.fillStyle = "#1c1917";
        ctx.font = "900 34px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${i / 5}`, x, 102);
      }
    }
  });
}
