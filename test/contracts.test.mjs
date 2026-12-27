import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/rr-ui.css', import.meta.url), 'utf8');
const legacy = readFileSync(new URL('../src/legacy/rr.css', import.meta.url), 'utf8');
const example = readFileSync(new URL('../examples/index.html', import.meta.url), 'utf8');

test('the legacy baseline retains all seven user interface preferences', () => {
  for (const name of ['soft', 'glass', 'minimal', 'outline', 'elegan', 'neon']) assert.match(legacy, new RegExp(`data-ui="${name}"`));
  assert.match(legacy, /Default neo-brutal/);
});
test('form controls remain native, labelled and keyboard focusable', () => {
  assert.match(example, /<label[^>]+for="example-select"/);
  assert.match(example, /<select[^>]+id="example-select"/);
  assert.match(example, /<label[^>]+for="example-file"/);
  assert.match(example, /<input[^>]+id="example-file"[^>]+type="file"/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /::file-selector-button/);
});
