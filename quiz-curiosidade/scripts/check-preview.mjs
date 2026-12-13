/** Checagem do preview: em 3 larguras, o player monta, toca e não dá erro. */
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

  await p.goto('http://127.0.0.1:35829/', {waitUntil: 'networkidle2', timeout: 60000});
  await new Promise((r) => setTimeout(r, 1500));

  // clica no play do player
  await p.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => /play|reproduzir|tocar/i.test(b.getAttribute('aria-label') ?? b.textContent ?? ''));
    if (btn) btn.click();
  });
  await new Promise((r) => setTimeout(r, 4000));
  await p.screenshot({path: `/tmp/prev-${w}.png`});

  const info = await p.evaluate(() => ({
    txt: document.body.innerText.replace(/\s+/g, ' ').slice(0, 90),
    links: [...document.querySelectorAll('a')].map((a) => a.getAttribute('href')),
    canvas: document.querySelectorAll('canvas').length,
  }));

  console.log(w, JSON.stringify(info), 'erros:', JSON.stringify(errs.slice(0, 2)));
  await p.close();
}

await b.close();
