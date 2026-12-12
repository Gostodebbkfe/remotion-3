import puppeteer from 'puppeteer-core';
const sizes = [[420,900],[900,1000],[1440,900]];
const b = await puppeteer.launch({executablePath:'/tmp/chromium', headless:true, args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
for (const [w,h] of sizes) {
  const p = await b.newPage();
  await p.setViewport({width:w,height:h});
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await p.goto('http://127.0.0.1:35829/', {waitUntil:'networkidle2', timeout:60000});
  await new Promise(r=>setTimeout(r,2500));
  await p.screenshot({path:`/tmp/prev-${w}.png`});
  if (w === 420) {
    const btn = await p.$('[aria-label*="lay" i], button');
    if (btn) await btn.click();
    await new Promise(r=>setTimeout(r,9000));
    await p.screenshot({path:'/tmp/prev-playing.png'});
    const txt = await p.evaluate(()=>document.body.innerText);
    console.log('após play:', JSON.stringify(txt.slice(0,80)));
  }
  console.log(w, 'erros:', errs.slice(0,2));
  await p.close();
}
await b.close();
