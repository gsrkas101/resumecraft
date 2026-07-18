// Headless smoke test: loads the editor, waits for the PDF preview canvas,
// loads the example resume, and downloads the PDF.
// Usage: node scripts/smoke.mjs [url]
import { chromium } from 'playwright';

const url = process.argv[2] ?? 'http://localhost:4173/resumecraft/#/editor';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('dialog', (d) => void d.accept());
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console: ${m.text()}`);
});

await page.goto(url, { waitUntil: 'domcontentloaded' });

let previewRendered = false;
try {
  await page.waitForSelector('canvas', { timeout: 30000 });
  previewRendered = true;
} catch {
  /* fall through — reported below */
}
const emptyCanvases = await page.$$eval('canvas', (els) => els.map((c) => `${c.width}x${c.height}`));

let exampleCanvases = [];
let downloadedBytes = 0;
if (previewRendered) {
  try {
    await page.click('button[aria-label="More actions"]');
    await page.click('text=Load example resume');
    await page.waitForTimeout(3000);
    exampleCanvases = await page.$$eval('canvas', (els) => els.map((c) => `${c.width}x${c.height}`));

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 30000 }),
      page.click('text=Download PDF'),
    ]);
    const stream = await download.createReadStream();
    for await (const chunk of stream) downloadedBytes += chunk.length;
  } catch (e) {
    errors.push(`interaction: ${e instanceof Error ? e.message : e}`);
  }
}

const stillUpdating = ((await page.textContent('body')) ?? '').includes('Updating');
const pass = previewRendered && exampleCanvases.length > 0 && downloadedBytes > 10000;
console.log(
  JSON.stringify(
    { url, pass, previewRendered, emptyCanvases, exampleCanvases, downloadedBytes, stillUpdating, errors },
    null,
    2,
  ),
);
await browser.close();
process.exit(pass ? 0 : 1);
