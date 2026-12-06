// Probe: WebGL (SwiftShader) + screenshot de um canvas 2D com texto, usando o Chromium do @sparticuz.
import puppeteer from "puppeteer-core";
const browser = await puppeteer.launch({
  executablePath: "/tmp/chromium",
  headless: "shell",
  args: ["--no-sandbox", "--no-zygote", "--disable-dev-shm-usage", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars"],
});
const page = await browser.newPage();
await page.setViewport({ width: 540, height: 960 });
await page.setContent(`<canvas id="c" width="540" height="960"></canvas><div id="t" style="position:absolute;left:40px;top:40px;font:900 48px Montserrat, sans-serif;color:#fff;background:#123;padding:20px">Teste ção é 28 m</div>`);
const info = await page.evaluate(() => {
  const c = document.getElementById("c");
  const gl = c.getContext("webgl2", { antialias: true }) || c.getContext("webgl");
  if (!gl) return "NO WEBGL";
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  gl.clearColor(0.1, 0.4, 0.7, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  return (gl instanceof WebGL2RenderingContext ? "WebGL2 " : "WebGL1 ") + gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
});
console.log(info);
await page.screenshot({ path: "out/probe.png" });
console.log("fonts:", await page.evaluate(() => { const el = document.getElementById("t"); return getComputedStyle(el).fontFamily; }));
await browser.close();
