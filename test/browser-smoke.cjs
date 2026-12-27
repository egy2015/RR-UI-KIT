// Run with PLAYWRIGHT_PATH pointing to an installed Playwright package.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(pathToFileURL(path.resolve(__dirname, '../examples/index.html')).href);
    for (const theme of ['light', 'dark']) for (const style of ['brutal', 'soft', 'glass', 'minimal', 'outline', 'elegan', 'neon']) {
      await page.selectOption('#theme', theme);
      await page.selectOption('#style', style);
      await page.selectOption('#example-select', 'developer');
      assert.equal(await page.inputValue('#example-select'), 'developer');
      const control = page.locator('#example-select');
      assert.equal(await control.evaluate(el => getComputedStyle(el).display), 'block');
      assert.ok(await control.evaluate(el => el.getBoundingClientRect().height >= 44));
      await control.focus();
      assert.equal(await control.evaluate(el => document.activeElement === el), true);
      assert.equal(await page.locator('#disabled-file').isDisabled(), true);
      await page.locator('#example-file').setInputFiles({ name: 'example.png', mimeType: 'image/png', buffer: Buffer.from('example') });
      assert.equal(await page.locator('#example-file').evaluate(el => el.files[0].name), 'example.png');
    }
    await page.selectOption('#style','brutal');
    await page.selectOption('#theme','light');
    await page.screenshot({ path: process.env.SCREENSHOT_PATH || '/tmp/rr-ui-kit-desktop.png', fullPage: true });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.screenshot({ path: process.env.MOBILE_SCREENSHOT_PATH || '/tmp/rr-ui-kit-mobile.png', fullPage: true });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, 'mobile page should not overflow horizontally');
    await page.goto(pathToFileURL(path.resolve(__dirname, '../examples/native.html')).href);
    await page.locator('rr-dropdown select').selectOption('developer');
    assert.equal(await page.locator('rr-dropdown').evaluate(el => el.value), 'developer');
    await page.locator('rr-file-input input').setInputFiles({ name: 'example.png', mimeType: 'image/png', buffer: Buffer.from('example') });
    assert.equal(await page.locator('rr-file-input').evaluate(el => el.files[0].name), 'example.png');
    assert.equal(await page.locator('form').evaluate(form => new FormData(form).get('kategori')), 'developer');
    console.log('Browser smoke test passed: seven styles, two themes, native select and file input, keyboard focus, mobile overflow.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
