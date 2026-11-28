"""Servidor de download do vídeo (com Range, para tocar no navegador e baixar na hora).

- GET /                 -> página simples com botão de download e player
- GET /lua-10s.mp4      -> baixa como anexo (Content-Disposition: attachment)
- GET /lua-10s.mp4?view -> abre tocando no navegador (sem forçar download)

Uso: python3 serve-download.py [porta]   (padrão 8080)
"""
import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent / "download"
FILE = "lua-10s.mp4"
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080

PAGE = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vídeo da Lua — download</title>
<style>
  :root {{ color-scheme: dark; }}
  body {{ margin:0; min-height:100vh; display:grid; place-items:center; background:#05070f; color:#eaf2ff;
         font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }}
  .card {{ width:min(92vw, 420px); text-align:center; padding:28px; }}
  video {{ width:100%; border-radius:18px; box-shadow:0 20px 60px rgba(0,0,0,.6); background:#000; }}
  h1 {{ font-size:20px; margin:18px 0 6px; }}
  p {{ color:#9fb3d1; font-size:14px; margin:0 0 18px; }}
  a.btn {{ display:inline-block; padding:15px 26px; border-radius:999px; background:#20b85a; color:#fff;
          text-decoration:none; font-weight:800; letter-spacing:.3px; box-shadow:0 10px 24px rgba(32,184,90,.35); }}
  a.btn2 {{ display:block; margin-top:12px; color:#7fd4ff; font-size:13px; }}
  small {{ display:block; margin-top:16px; color:#6f83a1; font-size:12px; }}
</style></head>
<body><div class="card">
  <video src="/{FILE}?view=1" controls playsinline poster=""></video>
  <h1>Vídeo da Lua · 10 s</h1>
  <p>1080×1920 · 30 fps · H.264/AAC · 3,4 MB</p>
  <a class="btn" href="/{FILE}" download>⬇ Baixar MP4</a>
  <a class="btn2" href="/{FILE}?view=1">ou abrir tocando no navegador</a>
  <small>Se o botão não baixar, use o menu do navegador → "Salvar vídeo como…".</small>
</div></body></html>"""


class Handler(BaseHTTPRequestHandler):
    server_version = "LuaDownload/1.0"

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Access-Control-Expose-Headers", "Content-Length, Content-Range, Accept-Ranges")

    def _index(self):
        body = PAGE.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self._cors()
        self.end_headers()
        self.wfile.write(body)

    def _file(self, view: bool):
        path = ROOT / FILE
        if not path.exists():
            self.send_error(404, "arquivo não encontrado")
            return
        size = path.stat().st_size
        ctype = "video/mp4"
        rng = self.headers.get("Range")
        start, end = 0, size - 1
        status = 200
        if rng and rng.startswith("bytes="):
            try:
                a, _, b = rng[6:].partition("-")
                start = int(a) if a else 0
                end = int(b) if b else size - 1
                end = min(end, size - 1)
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
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(length))
        if status == 206:
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        if not view:
            self.send_header("Content-Disposition", f'attachment; filename="{FILE}"')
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
        if u.path == f"/{FILE}":
            view = "view" in parse_qs(u.query)
            return self._file(view)
        self.send_error(404, "use / ou /" + FILE)

    def do_HEAD(self):
        path = ROOT / FILE
        if self.path.split("?")[0] == f"/{FILE}" and path.exists():
            size = path.stat().st_size
            self.send_response(200)
            self.send_header("Content-Type", "video/mp4")
            self.send_header("Content-Length", str(size))
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Content-Disposition", f'attachment; filename="{FILE}"')
            self._cors()
            self.end_headers()
            return
        self.send_response(404)
        self.end_headers()

    def log_message(self, fmt, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), fmt % args))


if __name__ == "__main__":
    print(f"servindo {ROOT/FILE} em 0.0.0.0:{PORT}")
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
