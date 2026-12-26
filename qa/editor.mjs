import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
await mkdir('captures', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const errors = [];
page.on('pageerror', (e) => {
  errors.push(e.message);
  console.error(e);
});
page.setDefaultTimeout(8000);
try {
  await page.goto('http://127.0.0.1:8090');
  await page.locator('.node').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    animations: 'disabled',
    path: 'captures/inicio.png',
  });
  await page.locator('#play').click();
  await page.waitForFunction(
    () => document.querySelector('#frame').textContent.trim() !== 'F 0000',
  );
  await page.locator('#play').click();
  for (const mode of ['patch', 'edit', 'monitor']) {
    await page.locator('header [data-act="workspace:' + mode + '"]').click();
    await page.locator('#app[data-layout="' + mode + '"]').waitFor();
    if (mode === 'patch') {
      const toggle = page.locator('header [data-act="right"]');
      await toggle.click();
      assert.equal(await page.locator('aside').isVisible(), false);
      await toggle.click();
      await page.locator('aside').waitFor();
    }
    await page.screenshot({
      animations: 'disabled',
      path: 'captures/' + mode + '.png',
    });
  }
  await page.keyboard.press('Control+k');
  await page.locator('#commandMenu input').waitFor();
  await page.screenshot({
    animations: 'disabled',
    path: 'captures/comandos.png',
  });
  await page.keyboard.press('Escape');
  await page.locator('footer [data-act="timeline"]').click();
  await page.locator('#lanes').waitFor({ state: 'attached' });
  await page.locator('[data-act="addkey"]').click();
  await page.locator('[data-curve="0"]').selectOption('Bézier');
  await page.locator('.bezier svg').waitFor();
  await page.screenshot({
    animations: 'disabled',
    path: 'captures/pistas.png',
  });
  await page.locator('#rail [data-act="reference"]').click();
  await page.locator('dialog.encyclopedia[open]').waitFor();
  await page.screenshot({
    animations: 'disabled',
    path: 'captures/manual.png',
  });
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.locator('header [data-act="workspace:patch"]').click();
  await page.screenshot({
    animations: 'disabled',
    path: 'captures/compact.png',
  });
  await page.locator('#bottomTabs [data-act="graph"]').click();
  await page.locator('header [data-act="workspace:monitor"]').click();
  await page.locator('#nodes [data-act^="nodeInfo:"]').first().click();
  await page.locator('.nodeInfo').first().waitFor();
  await page.screenshot({
    animations: 'disabled',
    path: 'captures/valores.png',
  });
  await page.locator('#nodes .node').first().click({ button: 'right' });
  await page.locator('#commandMenu').waitFor();
  await page.screenshot({
    animations: 'disabled',
    path: 'captures/contexto.png',
  });
  await page.keyboard.press('Escape');
  await page.locator('#rail [data-act="theme"]').click();
  await page.locator('[data-theme-choice="Patch"]').click();
  await page.keyboard.press('Escape');
  await page.locator('html[data-theme="Patch"]').waitFor({ state: 'attached' });
  const bytes = await page.evaluate(async () => {
    const { grabarMediaRecorder } = await import('/src/media/video.js');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const blob = await grabarMediaRecorder(
      canvas,
      24,
      6,
      'video/webm',
      500000,
      (i) => {
        ctx.fillRect(i * 20, 0, 20, 100);
      },
    );
    return blob.size;
  });
  assert.ok(bytes > 0);
  assert.deepEqual(errors, []);
} finally {
  await page.screenshot({ animations: 'disabled', path: 'captures/final.png' });
  await browser.close();
}
