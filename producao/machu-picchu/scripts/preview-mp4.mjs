// Preview simples do MP4 final: servidor estático (com suporte a Range, para buscar no vídeo) + player HTML5.
// Uso: node scripts/preview-mp4.mjs [porta] [arquivo.mp4]   (bind 0.0.0.0 — aparece como preview)
import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import path from "node:path";

const port = Number(process.argv[2] ?? 3000);
const file = path.resolve(process.argv[3] ?? "out/machu.mp4");
const dir = path.dirname(file);
const name = path.basename(file);
const poster = path.join(dir, "preview-poster.jpg");
const stampOf = () => { try { return String(Math.floor(statSync(file).mtimeMs / 1000)); } catch { return "1"; } }; // por requisicao: arquivo trocado => carimbo novo => cache bust
const TYPES = { ".mp4": "video/mp4", ".jpg": "image/jpeg", ".png": "image/png" };
const html = () => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Machu Picchu: como foi construída — vídeo 9 (90 s)</title>
<style>html,body{margin:0;height:100%;background:#0b1220;color:#e6edf7;font:15px/1.4 system-ui,sans-serif}
.wrap{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:18px;box-sizing:border-box}
video{max-height:78vh;max-width:94vw;border-radius:14px;background:#000;box-shadow:0 18px 50px rgba(0,0,0,.5)}
p{margin:0;opacity:.75;text-align:center}</style></head>
<body><div class="wrap"><video controls loop playsinline preload="metadata" poster="/${path.basename(poster)}?v=${stampOf()}" src="/${name}?v=${stampOf()}"></video>
<p>Machu Picchu, Peru: como foi construída (e por que ainda está de pé) · 1080×1920 · 30 fps · 90 s · −14 LUFS</p></div></body></html>`;

createServer((req, res) => {
  const url = decodeURIComponent((req.url ?? "/").split("?")[0]);
  if (url === "/" || url === "/index.html") { res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, max-age=0" }); res.end(html()); return; }
  const target = path.join(dir, path.basename(url));
  let size; try { size = statSync(target).size; } catch { res.writeHead(404); res.end("não encontrado"); return; }
  const type = TYPES[path.extname(target)] ?? "application/octet-stream";
  const range = req.headers.range;
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    const start = m?.[1] ? Number(m[1]) : 0;
    const end = m?.[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    res.writeHead(206, { "cache-control": "no-store, max-age=0", "content-type": type, "content-range": `bytes ${start}-${end}/${size}`, "accept-ranges": "bytes", "content-length": end - start + 1 });
    createReadStream(target, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, { "cache-control": "no-store, max-age=0", "content-type": type, "content-length": size, "accept-ranges": "bytes" });
  createReadStream(target).pipe(res);
}).listen(port, "0.0.0.0", () => console.log(`preview do MP4 em http://0.0.0.0:${port}/ -> ${name}`));
