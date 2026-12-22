import { expect, test } from 'bun:test';
import { chromium } from 'playwright';

const html = `<!doctype html><meta charset="utf-8"><body style="margin:80px">
<style>
@font-face { font-family: Latin; src: local('Arial'); unicode-range: U+0-FF; }
@font-face { font-family: Greek; src: local('Georgia'); unicode-range: U+370-3FF; }
@font-face { font-family: Kanji; src: local('HiraMinProN-W6'); unicode-range: U+4E00-9FFF; }
</style>
<h1 style="font:20px Latin,Greek,monospace">Καλή μέρα!</h1>
<h2 style="font:20px Latin,Kanji,monospace">漢字</h2>
<p style="font:16px monospace">Other text</p>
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
  const toggle = () => page.addScriptTag({ path: 'dist/content.js' });
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());

  await toggle();
  await page.hover('h1');
  expect(await page.locator('.tip').innerText()).toStartWith('Greek');
  await page.hover('h2');
  expect(await page.locator('.tip').innerText()).toStartWith('Kanji');
  await page.hover('a');
  expect(await page.locator('.tip').innerText()).toMatch(/^Georgia\s+20px · Semi Bold$/);

  await page.click('a');
  expect(page.url()).toBe(server.url.href);
  expect(await page.locator('.name').innerText()).toBe('Georgia');
  expect(await page.locator('.swatch').evaluate((node) => getComputedStyle(node).backgroundColor)).toBe(
    'rgb(32, 33, 36)',
  );
  await page.getByRole('button', { name: 'Color' }).click();
  await page.getByText('Copied').waitFor();
  expect(await clipboard()).toBe('#202124');
  await page.getByRole('button', { name: 'Copy CSS' }).click();
  await expect.poll(clipboard).toContain('font-family: Missing, Georgia, serif;\nfont-size: 20px;');

  await page.click('p', { position: { x: 5, y: 5 } });
  expect(await page.locator('.name').allInnerTexts()).toEqual(['Georgia', 'monospace']);
  await page.getByRole('button', { name: 'Close' }).last().click();
  expect(await page.locator('.name').allInnerTexts()).toEqual(['Georgia']);

  await page.getByRole('button', { name: 'Exit font-check' }).click();
  expect(await page.locator('.exit').count()).toBe(0);
  await toggle();
  await toggle();
  expect(await page.locator('.exit').count()).toBe(0);
  await toggle();
  await page.keyboard.press('Escape');
  expect(await page.locator('.exit').count()).toBe(0);

  await page.setViewportSize({ width: 800, height: 240 });
  await toggle();
  await page.click('h1');
  const box = await page.locator('.card').boundingBox();
  expect(box && box.y + box.height).toBeLessThanOrEqual(240);
  await page.getByRole('button', { name: 'Copy CSS' }).click();
  await page.getByText('Copied').waitFor();

  await page.evaluate(() => document.querySelector('[popover]')?.remove());
  await page.click('a');
  expect(page.url()).toEndWith('/left');
}, 30000);
