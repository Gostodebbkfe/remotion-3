import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({
  executablePath: '/tmp/chromium',
  headless: true,
  args: ['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],
});
const page = await browser.newPage();
await page.setViewport({width: 1440, height: 1000, deviceScaleFactor: 1});
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
await page.goto('http://127.0.0.1:35829/', {waitUntil: 'networkidle2', timeout: 90000});
await await new Promise(r => setTimeout(r, 6000));
await page.screenshot({path: '/tmp/studio.png'});
console.log('title:', await page.title());
console.log('errors:', errors.slice(0,5));
await browser.close();
