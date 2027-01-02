import { test } from 'node:test';
import assert from 'node:assert/strict';

class FakeElement {
  constructor(tag = '') {
    this.tagName = tag;
    this.attrs = new Map();
    this.children = [];
    this.classList = { add() {} };
    this.value = '';
    this.textContent = '';
  }
  hasAttribute(name) { return this.attrs.has(name); }
  getAttribute(name) { return this.attrs.has(name) ? this.attrs.get(name) : null; }
  setAttribute(name, value) {
    this.attrs.set(name, String(value));
    if (this.constructor.observedAttributes?.includes(name)) this.attributeChangedCallback?.(name);
  }
  removeAttribute(name) {
    this.attrs.delete(name);
    if (this.constructor.observedAttributes?.includes(name)) this.attributeChangedCallback?.(name);
  }
  replaceChildren(...children) { this.children = children; }
  focus() { this.focused = true; }
}
class FakeSelect extends FakeElement {
  constructor() { super('select'); this._value = ''; }
  get value() { return this._value; }
  set value(value) {
    this._value = this.children.some(option => option.value === value) ? value : '';
  }
  replaceChildren(...children) {
    this.children = children;
    this._value = children[0]?.value ?? '';
  }
}
const definitions = new Map();
globalThis.HTMLElement = FakeElement;
globalThis.document = {
  getElementById: () => null,
  createElement: tag => tag === 'select' ? new FakeSelect() : new FakeElement(tag),
};
globalThis.customElements = {
  get: name => definitions.get(name),
  define: (name, constructor) => definitions.set(name, constructor),
};
const { registerRrElements } = await import('../src/elements.mjs');

test('registers once and renders labelled dropdown with dynamic options', () => {
  registerRrElements();
  const Dropdown = definitions.get('rr-dropdown');
  const el = new Dropdown();
  el.setAttribute('label', 'Kategori');
  el.setAttribute('name', 'category');
  el.setAttribute('options', JSON.stringify([{ label: 'Media', value: 'media' }, { label: '<b>Dev</b>', value: 'dev' }]));
  el.setAttribute('value', 'dev');
  el.connectedCallback();
  assert.equal(el.value, 'dev');
  assert.equal(el._label.textContent, 'Kategori');
  assert.equal(el._label.htmlFor, el._select.id);
  assert.equal(el._select.name, 'category');
  assert.equal(el._select.children[1].textContent, '<b>Dev</b>');
  el.value = 'media';
  el.setAttribute('disabled', '');
  assert.equal(el._select.disabled, true);
  assert.equal(el.value, 'media');
  el.options = [{ label: 'Baru', value: 'new' }];
  assert.equal(el._select.children[0].value, 'new');
  assert.throws(() => { el.options = {}; }, TypeError);
});

test('selection set before asynchronous options is applied when options arrive', () => {
  const Dropdown = definitions.get('rr-dropdown');
  const el = new Dropdown();
  el.connectedCallback();
  el.value = 'developer';
  el.options = [{ label: 'Media', value: 'media' }, { label: 'Developer', value: 'developer' }];
  assert.equal(el.value, 'developer');
});

test('file input keeps native file control and reflects attributes', () => {
  const FileInput = definitions.get('rr-file-input');
  const el = new FileInput();
  el.setAttribute('label', 'Gambar');
  el.setAttribute('accept', 'image/*');
  el.setAttribute('multiple', '');
  el.connectedCallback();
  assert.equal(el._input.type, 'file');
  assert.equal(el._label.htmlFor, el._input.id);
  assert.equal(el._input.accept, 'image/*');
  assert.equal(el._input.multiple, true);
  el.setAttribute('disabled', '');
  assert.equal(el._input.disabled, true);
  el._input.value = 'example.png';
  el.clear();
  assert.equal(el._input.value, '');
});

test('tabs move with arrow keys, wrap around and show only the selected panel', () => {
  const Tabs = definitions.get('rr-tabs');
  const el = new Tabs();
  const panels = { a: {}, b: {} };
  const tabs = ['a', 'b'].map(id => {
    const tab = new FakeElement('button');
    tab.setAttribute('aria-controls', id);
    tab.closest = () => tab;
    return tab;
  });
  el.querySelectorAll = () => tabs;
  const original = document.getElementById;
  document.getElementById = id => panels[id];
  el.connectedCallback();
  let prevented = false;
  el.onkeydown({ type: 'keydown', key: 'ArrowLeft', target: tabs[0], preventDefault() { prevented = true; } });
  document.getElementById = original;
  assert.equal(prevented, true);
  assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
  assert.equal(tabs[1].focused, true);
  assert.deepEqual([tabs[0].tabIndex, tabs[1].tabIndex], [-1, 0]);
  assert.deepEqual([panels.a.hidden, panels.b.hidden], [true, false]);
});
