// Servidor estático mínimo para a prévia: serve preview/ em 0.0.0.0:33289
// com suporte a Range (206), necessário para o <video> poder arrastar a barra
// de progresso e para "salvar vídeo como" funcionar bem no navegador.
import { createReadStream, promises as fs } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 33289);
const HOST = process.env.HOST ?? "0.0.0.0";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".json": "application/json; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

const safeJoin = (root, target) => {
  const p = path.normalize(path.join(root, target));
  return p.startsWith(root) ? p : null;
};

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
  const rel = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
  const file = safeJoin(ROOT, rel);

  // Sem X-Frame-Options / CSP: a prévia é embutida em um iframe.
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "no-store");

  if (!file) {
    res.writeHead(403).end("forbidden");
    return;
  }

  let stat;
  try {
    stat = await fs.stat(file);
    if (stat.isDirectory()) throw new Error("isdir");
  } catch {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(
      `<!doctype html><meta charset="utf-8"><body style="font:15px system-ui;background:#10121a;color:#f2efe6;display:grid;place-items:center;height:100vh;margin:0">` +
        `<div style="text-align:center"><p><strong>${rel}</strong> ainda não existe.</p>` +
        `<p style="color:#9aa0ae">O render está em andamento — recarregue em instantes.</p></div></body>`,
    );
    return;
  }

  const type = TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream";
  const range = req.headers.range;

  if (range && /^bytes=\d*-\d*$/.test(range)) {
    const [startRaw, endRaw] = range.replace("bytes=", "").split("-");
    let start = startRaw === "" ? stat.size - Number(endRaw) : Number(startRaw);
    let end = startRaw === "" || endRaw === "" ? stat.size - 1 : Number(endRaw);
    start = Math.max(0, start);
    end = Math.min(end, stat.size - 1);
    if (start > end) {
      res.writeHead(416, { "Content-Range": `bytes */${stat.size}` }).end();
      return;
    }
    res.writeHead(206, {
      "Content-Type": type,
      "Content-Length": end - start + 1,
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Accept-Ranges": "bytes",
    });
    if (req.method === "HEAD") return res.end();
    createReadStream(file, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    "Content-Type": type,
    "Content-Length": stat.size,
    "Accept-Ranges": "bytes",
  });
  if (req.method === "HEAD") return res.end();
  createReadStream(file).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`preview em http://${HOST}:${PORT} (raiz: ${ROOT})`);
});
