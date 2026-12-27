// Run with PLAYWRIGHT_PATH pointing to an installed Playwright package.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const http = require('node:http');
const fs = require('node:fs');

// Sajikan repo lewat HTTP: browser menolak modul ES (elements.mjs) dari file://.
const root = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.mjs': 'text/javascript', '.js': 'text/javascript' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async text => { window.__rrCopied = text; } },
      });
    });
    await page.goto(`${base}/examples/index.html`);
    assert.equal(await page.locator('.component').count(), 5);
    await page.locator('#dropdown-tab-0').focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.locator('#dropdown-tab-1').getAttribute('aria-selected'), 'true');
    assert.equal(await page.locator('#dropdown-panel-1').isVisible(), true);
    assert.equal(await page.locator('#file-tab-0').getAttribute('aria-selected'), 'true');
    await page.locator('#dropdown-tab-2').click();
    await page.locator('#dropdown-panel-2 [data-copy]').click();
    assert.match(await page.evaluate(() => window.__rrCopied), /<RrDropdown/);
    assert.equal(await page.locator('#dropdown .copy-status').textContent(), 'Kode berhasil disalin.');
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
    await page.goto(`${base}/examples/native.html`);
    await page.locator('rr-dropdown select').selectOption('developer');
    assert.equal(await page.locator('rr-dropdown').evaluate(el => el.value), 'developer');
    await page.locator('rr-file-input input').setInputFiles({ name: 'example.png', mimeType: 'image/png', buffer: Buffer.from('example') });
    assert.equal(await page.locator('rr-file-input').evaluate(el => el.files[0].name), 'example.png');
    assert.equal(await page.locator('form').evaluate(form => new FormData(form).get('kategori')), 'developer');
    console.log('Browser smoke test passed: seven styles, two themes, native select and file input, keyboard focus, mobile overflow.');
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
