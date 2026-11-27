// Captures the four manifest frames in Playwright; run against node serve.ts.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const manifest = JSON.parse(await readFile(new URL('./shots.json', import.meta.url), 'utf8'));
const folder = new URL('./screenshots/', import.meta.url);
const base = process.env.GAME_URL ?? 'http://localhost:8080/';
const browser = await chromium.launch();
let failed = false;
try {
  await mkdir(folder, { recursive: true });
  for (const entry of manifest) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 480 }, deviceScaleFactor: 1 });
    const error = new Promise((resolve) => page.once('pageerror', (problem) => resolve(problem)));
    try {
      await page.goto(new URL(entry.query, base).href);
      const failure = await Promise.race([error, page.waitForFunction(() => window.__shotReady === true).then(() => null)]);
      if (failure) throw failure;
      let quality = 95;
      let jpeg;
      do {
        jpeg = await page.screenshot({ type: 'jpeg', quality });
        quality -= 6;
      } while (jpeg.length >= 256 * 1024 && quality > 40);
      if (jpeg.length >= 256 * 1024) throw new Error(`Screenshot exceeds the limit: ${jpeg.length} bytes`);
      await writeFile(new URL(entry.name, folder), jpeg);
      const rendered = await page.locator('canvas').evaluate(({ dataset }) => ({ ...dataset }));
      console.log(`screenshots/${entry.name}: ${jpeg.length} bytes · ${rendered.screen} / ${rendered.stage} / ${rendered.detection}`);
    } catch (problem) {
      failed = true;
      console.error(entry.name, problem);
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
if (failed) process.exitCode = 1;
