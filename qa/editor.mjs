import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
await mkdir('captures', {recursive:true});
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:1600,height:900}});
const errors=[];
page.on('pageerror', e=>{errors.push(e.message);console.error(e)});
page.setDefaultTimeout(8000);
try {
  await page.goto('http://127.0.0.1:8090');
  await page.locator('.node').first().waitFor();
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:'captures/inicio.png'});
  await page.locator('#play').click();
  await page.waitForFunction(()=>document.querySelector('#frame').textContent.trim()!=='F 0000');
  await page.locator('#play').click();
  assert.deepEqual(errors,[]);
} finally {
  await page.screenshot({path:'captures/final.png'});
  await browser.close();
}
