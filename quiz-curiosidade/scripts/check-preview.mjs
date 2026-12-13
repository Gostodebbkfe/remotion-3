/** Checagem do preview estático: página, vídeo e links em 3 larguras. */
import puppeteer from 'puppeteer-core';

const sizes = [[430, 900], [900, 1000], [1440, 900]];
const b = await puppeteer.launch({
  executablePath: process.env.REMOTION_CHROME ?? '/tmp/chromium',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--autoplay-policy=no-user-gesture-required'],
});

for (const [w, h] of sizes) {
  const p = await b.newPage();
  await p.setViewport({width: w, height: h});
  const errs = [];
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  p.on('requestfailed', (r) => errs.push('requestfailed: ' + r.url()));

  const t0 = Date.now();
  await p.goto('http://127.0.0.1:35829/', {waitUntil: 'domcontentloaded', timeout: 60000});
  const ms = Date.now() - t0;
  await p.evaluate(() => { const v = document.querySelector('video'); if (v) { v.currentTime = 6; v.play().catch(() => {}); } });
  await new Promise((r) => setTimeout(r, 2500));
  await p.screenshot({path: `/tmp/prev-${w}.png`});

  const info = await p.evaluate(() => {
    const v = document.querySelector('video');
    return {
      video: v ? {dur: Math.round(v.duration), w: v.videoWidth, h: v.videoHeight, ready: v.readyState, t: Math.round(v.currentTime), err: v.error && v.error.code} : null,
      links: [...document.querySelectorAll('a')].map((a) => a.getAttribute('href')),
    };
  });
  console.log(w, `${ms}ms`, JSON.stringify(info), 'erros:', JSON.stringify(errs.slice(0, 2)));
  await p.close();
}

await b.close();
