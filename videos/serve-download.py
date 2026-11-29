"""Servidor de download dos vídeos (Range + Content-Disposition) para o preview do sandbox.

Página inicial lista todos os MP4 de videos/*/download/ com player e botão de download.
Rotas:
  GET /                      -> galeria com botões de download
  GET /<slug>.mp4            -> baixa o MP4 do vídeo <slug>
  GET /<slug>.mp4?view=1     -> abre tocando no navegador (sem forçar download)

Uso: python3 videos/serve-download.py [porta]     (padrão 8080)
"""
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080

# slug -> (arquivo, título, descrição)
VIDEOS = {
    "lua-10s": ("lua/download/lua-10s.mp4", "A Lua e a mesma face", "10 s · 1080×1920 · rotação síncrona e 3,8 cm/ano"),
    "boxer-10s": ("boxer/download/boxer-10s.mp4", "Como o motor boxer funciona", "10 s · 1080×1920 · pistões opostos, 180° entre bancos"),
}


def cards() -> str:
    out = []
    for slug, (rel, title, desc) in VIDEOS.items():
        path = ROOT / rel
        if not path.exists():
            continue
        mb = path.stat().st_size / (1024 * 1024)
        out.append(
            f"""
    <section class="card">
      <video src="/{slug}.mp4?view=1" controls playsinline preload="metadata"></video>
      <h2>{title}</h2>
      <p>{desc} · {mb:.1f} MB</p>
      <a class="btn" href="/{slug}.mp4" download>⬇ Baixar MP4</a>
      <a class="alt" href="/{slug}.mp4?view=1">ou abrir tocando</a>
    </section>"""
        )
    return "\n".join(out)


PAGE = """<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vídeos — download</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin:0; background:#05070f; color:#eaf2ff; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
  header { padding:26px 20px 8px; text-align:center; }
  h1 { font-size:22px; margin:0 0 6px; }
  header p { color:#93a7c4; font-size:14px; margin:0; }
  main { display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:22px; padding:22px; max-width:900px; margin:0 auto; }
  .card { background:#0d1524; border:1px solid #1d2a3f; border-radius:20px; padding:16px; text-align:center; }
  video { width:100%; max-height:56vh; border-radius:14px; background:#000; }
  h2 { font-size:17px; margin:14px 0 4px; }
  .card p { color:#8ea4c2; font-size:13px; margin:0 0 14px; }
  a.btn { display:inline-block; padding:13px 22px; border-radius:999px; background:#20b85a; color:#fff; text-decoration:none; font-weight:800; }
  a.alt { display:block; margin-top:10px; color:#7fd4ff; font-size:12px; text-decoration:none; }
  footer { text-align:center; color:#5f748f; font-size:12px; padding:6px 20px 28px; }
</style></head>
<body>
<header>
  <h1>Vídeos prontos</h1>
  <p>Clique em <strong>Baixar MP4</strong> (ou abra tocando). Se o botão não baixar, use o menu do navegador → “Salvar vídeo como…”.</p>
</header>
<main>__CARDS__</main>
<footer>Servidos pelo sandbox desta sessão — os links funcionam enquanto a conversa estiver ativa.</footer>
</body></html>"""


class Handler(BaseHTTPRequestHandler):
    server_version = "VideoDownload/2.0"

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Access-Control-Expose-Headers", "Content-Length, Content-Range, Accept-Ranges")

    def _index(self):
        body = PAGE.replace("__CARDS__", cards()).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self._cors()
        self.end_headers()
        self.wfile.write(body)

    def _file(self, slug: str, view: bool):
        entry = VIDEOS.get(slug)
        if not entry:
            self.send_error(404, "vídeo desconhecido")
            return
        path = ROOT / entry[0]
        if not path.exists():
            self.send_error(404, "arquivo não encontrado")
            return
        size = path.stat().st_size
        start, end, status = 0, size - 1, 200
        rng = self.headers.get("Range")
        if rng and rng.startswith("bytes="):
            try:
                a, _, b = rng[6:].partition("-")
                start = int(a) if a else 0
                end = min(int(b) if b else size - 1, size - 1)
                if start > end or start >= size:
                    self.send_response(416)
                    self.send_header("Content-Range", f"bytes */{size}")
                    self._cors()
                    self.end_headers()
                    return
                status = 206
            except ValueError:
                pass
        length = end - start + 1
        self.send_response(status)
        self.send_header("Content-Type", "video/mp4")
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(length))
        if status == 206:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        if not view:
            self.send_header("Content-Disposition", f'attachment; filename="{slug}.mp4"')
        self._cors()
        self.end_headers()
        with open(path, "rb") as fh:
            fh.seek(start)
            remaining = length
            while remaining > 0:
                chunk = fh.read(min(256 * 1024, remaining))
                if not chunk:
                    break
                try:
                    self.wfile.write(chunk)
                except (BrokenPipeError, ConnectionResetError):
                    return
                remaining -= len(chunk)

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        u = urlparse(self.path)
        if u.path in ("/", "/index.html"):
            return self._index()
        if u.path.endswith(".mp4"):
            slug = os.path.basename(u.path)[:-4]
            return self._file(slug, "view" in parse_qs(u.query))
        self.send_error(404, "use / para a galeria")

    def do_HEAD(self):
        if self.path.endswith(".mp4"):
            slug = os.path.basename(self.path.split("?")[0])[:-4]
            entry = VIDEOS.get(slug)
            path = ROOT / entry[0] if entry else None
            if path and path.exists():
                self.send_response(200)
                self.send_header("Content-Type", "video/mp4")
                self.send_header("Content-Length", str(path.stat().st_size))
                self.send_header("Accept-Ranges", "bytes")
                self.send_header("Content-Disposition", f'attachment; filename="{slug}.mp4"')
                self._cors()
                self.end_headers()
                return
        self.send_response(404)
        self.end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))


if __name__ == "__main__":
    print(f"servindo vídeos em 0.0.0.0:{PORT} (root={ROOT})")
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
