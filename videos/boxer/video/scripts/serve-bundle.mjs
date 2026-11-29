import path from "node:path";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";

/**
 * Preview + render por frames SEM o Chrome baixado pelo Remotion.
 *
 * 1) Empacota a entrada de preview (`src/preview-index.ts`) com o bundler do Remotion.
 *    O bundler gera `index.html` com as variáveis que o Remotion exige (staticBase,
 *    staticFiles, publicPath...) e o `<script src="./bundle.js">`.
 * 2) Serve o bundle + os assets de `public/` na MESMA origem, num host só.
 * 3) A entrada de preview monta o <Player> e expõe `window.__remotionFrameApi__`
 *    (renderFrame(n)), consumida por scripts/render-frames.mjs via CDP.
 *
 * Uso: COMP=Lua10s PORT=3999 node scripts/serve-bundle.mjs
 */

const require = createRequire(import.meta.url);
const { bundle } = require("@remotion/bundler");

const compId = process.env.COMP ?? "Boxer10s";
const port = Number(process.env.PORT ?? 3999);
const entry = path.resolve(process.env.ENTRY ?? "src/preview-index.ts");
const outDir = path.resolve("out/preview-bundle");
const publicDir = path.resolve("public");

if (fs.existsSync(outDir)) fs.rmSync(outDir, { recursive: true, force: true });

console.log("[bundle] empacotando", entry);
const t0 = Date.now();
const bundleUrl = await bundle({
  entryPoint: entry,
  outDir,
  publicDir,
  rootDir: process.cwd(),
  ignoreRegisterRootWarning: true,
  onProgress: (p) => {
    if (p % 25 === 0) process.stdout.write(`\r[bundle] ${p}%   `);
  },
});
console.log(`\n[bundle] pronto em ${((Date.now() - t0) / 1000).toFixed(1)} s: ${bundleUrl}`);

const MIME = {
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".map": "application/json",
  ".json": "application/json",
  ".html": "text/html",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
};

const serveFile = (res, file) => {
  res.writeHead(200, { "content-type": MIME[path.extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
  fs.createReadStream(file).pipe(res);
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${port}`);
  const pathname = decodeURIComponent(url.pathname);

  // index.html do bundler com um overlay de preview no #root (o HTML original não tem #root)
  if (pathname === "/" || pathname === "/index.html") {
    const file = path.join(outDir, "index.html");
    if (!fs.existsSync(file)) {
      res.writeHead(500).end("bundle sem index.html");
      return;
    }
    const html = fs
      .readFileSync(file, "utf8")
      .replace(
        "</head>",
        `<style>
            #root { position: fixed; inset: 0; z-index: 2147483000; background: #05070f; overflow: hidden; }
            #root * { -webkit-font-smoothing: antialiased; }
            body { margin: 0; overflow: hidden; background: #05070f; }
          </style></head>`,
      )
      .replace('<div id="video-container"></div>', '<div id="root"></div><div id="video-container"></div>')
      .replace(
        '<script src="./bundle.js"></script>',
        `<script>window.__COMP__ = new URLSearchParams(location.search).get("comp") || "${compId}";</script><script src="./bundle.js"></script>`,
      );
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(html);
    return;
  }

  // /public/... vem da pasta public do projeto (assets com staticFile())
  if (pathname.startsWith("/public/")) {
    const pubFile = path.join(publicDir, pathname.slice("/public/".length));
    if (pubFile.startsWith(publicDir) && fs.existsSync(pubFile) && fs.statSync(pubFile).isFile()) return serveFile(res, pubFile);
    res.writeHead(404, { "content-type": "text/plain" }).end("asset ausente: " + pathname);
    return;
  }

  const bundleFile = path.join(outDir, pathname);
  if (bundleFile.startsWith(outDir) && fs.existsSync(bundleFile) && fs.statSync(bundleFile).isFile()) return serveFile(res, bundleFile);

  res.writeHead(404, { "content-type": "text/plain" }).end("not found: " + pathname);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`[serve] http://0.0.0.0:${port}/  (comp=${compId})`);
});
