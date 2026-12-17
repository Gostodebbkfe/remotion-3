// Espelho local de fonts.gstatic.com para este sandbox (rede externa bloqueada).
// Serve os arquivos woff2 do espelho em ./gstatic-mirror com HTTPS autoassinado.
import { createServer } from "node:https";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, normalize, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "gstatic-mirror");
const key = readFileSync(join(fileURLToPath(new URL(".", import.meta.url)), "gstatic.key"));
const cert = readFileSync(join(fileURLToPath(new URL(".", import.meta.url)), "gstatic.crt"));
const PORT = 8443;

const TYPES = {
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".css": "text/css; charset=utf-8",
};

createServer({ key, cert }, (req, res) => {
  const path = normalize(decodeURIComponent((req.url || "/").split("?")[0])).replace(/^(\.\.[/\\])+/, "");
  const file = join(root, path);
  if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found: " + path);
    return;
  }
  res.writeHead(200, {
    "content-type": TYPES[extname(file)] || "application/octet-stream",
    "access-control-allow-origin": "*",
    "cache-control": "public, max-age=86400",
  });
  res.end(readFileSync(file));
}).listen(PORT, "127.0.0.1", () => {
  console.log(`espelho gstatic em https://127.0.0.1:${PORT} (root: ${root})`);
});
