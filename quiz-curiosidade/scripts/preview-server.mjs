/**
 * Servidor estático do preview (porta 35829).
 *
 * Por que não o Remotion Studio? Ele usa webpack dev-server + HMR/SSE em uma
 * segunda porta aleatória, o que quebra dentro do proxy/iframe do preview
 * (a página fica "bugada": bundle gigante, EventSource bloqueado, layout de
 * desktop espremido). Aqui servimos um bundle pronto com o @remotion/player:
 * um único processo, uma única porta, sem HMR — funciona em qualquer largura.
 *
 * Uso: node scripts/preview-server.mjs [porta]
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.argv[2] ?? process.env.PORT ?? 35829);

/** Reconstrói o bundle se o código-fonte for mais novo — o preview nunca fica velho. */
const buildIfStale = () => {
  const out = path.join(ROOT, 'preview/dist/app.js');
  const sources = [
    path.join(ROOT, 'preview/main.tsx'),
    path.join(ROOT, 'preview/app.css'),
    ...fs.readdirSync(path.join(ROOT, 'src'), {recursive: true})
      .filter((f) => /\.(tsx?|json)$/.test(String(f)))
      .map((f) => path.join(ROOT, 'src', String(f))),
  ];
  const newest = Math.max(...sources.map((f) => (fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0)));
  const built = fs.existsSync(out) ? fs.statSync(out).mtimeMs : 0;
  if (built >= newest) {
    console.log('bundle em dia');
    return;
  }
  console.log('reconstruindo bundle...');
  fs.mkdirSync(path.dirname(out), {recursive: true});
  execFileSync(
    'npx',
    [
      'esbuild', 'preview/main.tsx', '--bundle', '--minify', '--target=es2020',
      '--jsx=automatic', '--define:process.env.NODE_ENV="production"',
      '--outfile=preview/dist/app.js', '--log-level=warning',
    ],
    {cwd: ROOT, stdio: 'inherit'},
  );
};

buildIfStale();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
};

const resolveFile = (urlPath) => {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  if (clean === '/' || clean === '') return path.join(ROOT, 'preview/index.html');
  if (clean === '/app.js') return path.join(ROOT, 'preview/dist/app.js');
  if (clean === '/app.css') return path.join(ROOT, 'preview/app.css');
  if (clean === '/health') return null;
  const safe = path.normalize(clean).replace(/^(\.\.[/\\])+/, '');
  // /video/* serve o MP4 final para tocar no <video> (inline, com Range);
  // /download/* serve o mesmo arquivo como anexo (o navegador baixa).
  if (clean.startsWith('/video/') || clean.startsWith('/download/')) {
    const base = path.join(ROOT, 'video');
    const candidate = path.join(base, safe.slice(clean.indexOf('/', 1)));
    return candidate.startsWith(base) ? candidate : null;
  }
  const base = path.join(ROOT, 'public');
  const candidate = path.join(base, safe);
  return candidate.startsWith(base) ? candidate : null;
};

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, {'content-type': 'text/plain'});
    res.end('ok');
    return;
  }
  const file = resolveFile(req.url ?? '/');
  if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404, {'content-type': 'text/plain'});
    res.end('not found');
    return;
  }
  const clean = decodeURIComponent((req.url ?? '/').split('?')[0]);
  const ext = path.extname(file).toLowerCase();
  const type = MIME[ext] ?? 'application/octet-stream';
  const stat = fs.statSync(file);
  const headers = {
    'content-type': type,
    ...(clean.startsWith('/download/')
      ? {'content-disposition': `attachment; filename="${path.basename(file)}"`}
      : {}),
    'content-length': stat.size,
    'cache-control': ext === '.html' || ext === '.js' ? 'no-store' : 'public, max-age=3600',
    'accept-ranges': 'bytes',
  };

  // Range (o player busca áudio/vídeo assim)
  const range = req.headers.range;
  if (range && /^bytes=/.test(range)) {
    const [startStr, endStr] = range.replace('bytes=', '').split('-');
    const start = Number(startStr) || 0;
    const end = endStr ? Math.min(Number(endStr), stat.size - 1) : stat.size - 1;
    res.writeHead(206, {...headers, 'content-range': `bytes ${start}-${end}/${stat.size}`, 'content-length': end - start + 1});
    fs.createReadStream(file, {start, end}).pipe(res);
    return;
  }

  res.writeHead(200, headers);
  fs.createReadStream(file).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`preview em http://0.0.0.0:${PORT}`);
});
