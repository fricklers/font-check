import { expect, test } from 'bun:test';
import { chromium } from 'playwright';

const html = `<!doctype html><meta charset="utf-8"><body style="margin:80px">
<style>
@font-face { font-family: Latin; src: local('Arial'); unicode-range: U+0-FF; }
@font-face { font-family: Kanji; src: local('HiraMinProN-W6'); unicode-range: U+4E00-9FFF; }
</style>
<h2 style="font:20px Latin,Kanji,monospace">漢字</h2>
<a href="/left" style="font:600 20px/30px Missing,Georgia,serif;color:#202124">Hello there</a>`;

test('hover, click, copy, exit', async () => {
  using server = Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    fetch: () => new Response(html, { headers: { 'content-type': 'text/html' } }),
  });
  await using browser = await chromium.launch();
  const page = await browser.newPage({ permissions: ['clipboard-read', 'clipboard-write'] });
  page.setDefaultTimeout(3000);
  await page.goto(server.url.href);
  await page.addScriptTag({ path: 'dist/content.js' });

  await page.hover('h2');
  expect(await page.locator('.tip').innerText()).toStartWith('Kanji');
  await page.hover('a');
  expect(await page.locator('.tip').innerText()).toMatch(/^Georgia\s+20px · Semi Bold$/);

  await page.click('a');
  expect(page.url()).toBe(server.url.href);
  await page.getByRole('button', { name: 'Color' }).click();
  await page.getByText('Copied').waitFor();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('#202124');
  await page.click('h2', { position: { x: 5, y: 5 } });
  expect(await page.locator('.name').allInnerTexts()).toEqual(['Georgia', 'Kanji']);

  await page.getByRole('button', { name: 'Exit font-check' }).click();
  expect(await page.locator('.exit').count()).toBe(0);
  await page.click('a');
  await page.waitForURL('**/left');
}, 30000);
