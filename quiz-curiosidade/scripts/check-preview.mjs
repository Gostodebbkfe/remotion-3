/** Checagem do preview: arquivo final em <video> e o player ao vivo, em 3 larguras. */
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
  await p.evaluate(() => {
    const v = document.querySelector('video');
    if (v) { v.currentTime = 6; v.play().catch(() => {}); }
  });
  await new Promise((r) => setTimeout(r, 2500));
  await p.screenshot({path: `/tmp/prev-${w}.png`});

  const video = await p.evaluate(() => {
    const v = document.querySelector('video');
    return v ? {tag: v.tagName, dur: Math.round(v.duration), w: v.videoWidth, h: v.videoHeight, ready: v.readyState, t: Math.round(v.currentTime), err: v.error && v.error.code} : null;
  });

  // alterna para o player e confere que monta
  await p.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((x) => /player/i.test(x.textContent ?? ''));
    if (b) b.click();
  });
  await new Promise((r) => setTimeout(r, 1200));
  const player = await p.evaluate(() => ({txt: document.body.innerText.replace(/\s+/g, ' ').slice(0, 70), toggle: document.querySelectorAll('button.aba').length}));

  console.log(w, 'video:', JSON.stringify(video), 'player:', JSON.stringify(player), 'erros:', JSON.stringify(errs.slice(0, 2)));
  await p.close();
}

await b.close();
