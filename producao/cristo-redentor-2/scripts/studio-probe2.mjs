import puppeteer from "puppeteer-core";
const url = process.argv[2] ?? "http://127.0.0.1:3000/";
const seconds = Number(process.argv[3] ?? 30);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: process.env.BROWSER ?? "/tmp/chromium", headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage(); await page.setViewport({ width: 1400, height: 900 });
const net = [];
page.on("requestfailed", (r) => net.push(`FALHOU ${r.method()} ${r.url().slice(0, 120)} :: ${r.failure()?.errorText}`));
page.on("response", (r) => { if (/\/audio\//.test(r.url())) net.push(`${r.status()} ${r.request().method()} ${r.url().replace(/^http:\/\/[^/]+/, "").slice(0, 90)}`); });
page.on("pageerror", (e) => net.push(`[pageerror] ${String(e.message).slice(0, 300)}`));
page.on("console", (m) => { if (m.type() === "error") net.push(`[console.error] ${m.text().slice(0, 200)}`); });
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
await sleep(8000);
const canvas = await page.$("canvas"); if (canvas) await canvas.click().catch(() => {});
await page.keyboard.press("Space");
const tc = async () => page.evaluate(() => (document.body.innerText.match(/\b\d{2}:\d{2}(?::\d{2})?\b/g) || []).slice(0, 6).join(" | "));
for (let i = 0; i < Math.ceil(seconds / 5); i++) { await sleep(5000); console.log(`t+${(i + 1) * 5}s timecodes:`, await tc()); }
console.log("REDE/ERROS:\n" + (net.length ? [...new Set(net)].slice(0, 25).join("\n") : "nenhum"));
await browser.close();
