// Native form controls stay in light DOM, so they participate in ordinary forms.
let nextId = 0;
function controlId() {
  let id;
  do { id = `rrui-control-${++nextId}`; } while (document.getElementById(id));
  return id;
}

function upgradeProperty(element, name) {
  if (Object.prototype.hasOwnProperty.call(element, name)) {
    const value = element[name];
    delete element[name];
    element[name] = value;
  }
}

export function registerRrElements(registry = globalThis.customElements) {
  if (!registry || !globalThis.HTMLElement || !globalThis.document) return;

  if (!registry.get('rr-dropdown')) {
    class RrDropdown extends HTMLElement {
      static get observedAttributes() { return ['label', 'name', 'disabled', 'required', 'options', 'value']; }
      constructor() {
        super();
        this._options = [];
        this._pendingValue = undefined;
      }
      connectedCallback() {
        if (this._select) return;
        const id = controlId();
        this.classList.add('rrui-field');
        this._label = document.createElement('label');
        this._label.className = 'rrui-label';
        this._label.htmlFor = id;
        this._select = document.createElement('select');
        this._select.id = id;
        this._select.className = 'rrui-control rrui-select';
        this.replaceChildren(this._label, this._select);
        this._readOptionsAttribute();
        if (this.hasAttribute('value')) this._pendingValue = this.getAttribute('value');
        upgradeProperty(this, 'options');
        upgradeProperty(this, 'value');
        this._sync();
      }
      attributeChangedCallback(name) {
        if (!this._select) return;
        if (name === 'options') this._readOptionsAttribute();
        if (name === 'value') this._pendingValue = this.getAttribute('value') ?? '';
        this._sync();
      }
      _readOptionsAttribute() {
        if (!this.hasAttribute('options')) return;
        try {
          const options = JSON.parse(this.getAttribute('options'));
          this._options = Array.isArray(options) ? options : [];
        } catch { this._options = []; }
      }
      _sync() {
        this._label.textContent = this.getAttribute('label') || '';
        this._label.hidden = !this._label.textContent;
        this._select.name = this.getAttribute('name') || '';
        this._select.disabled = this.hasAttribute('disabled');
        this._select.required = this.hasAttribute('required');
        const pending = this._pendingValue;
        const previous = this._select.value;
        const options = this._options.map(item => {
          const option = document.createElement('option');
          const entry = typeof item === 'string' ? { label: item, value: item } : (item || {});
          option.value = String(entry.value ?? '');
          option.textContent = String(entry.label ?? entry.value ?? '');
          option.disabled = Boolean(entry.disabled);
          return option;
        });
        this._select.replaceChildren(...options);
        if (pending !== undefined) {
          this._select.value = pending;
          if (options.some(option => option.value === pending)) this._pendingValue = undefined;
        } else if (previous !== '') this._select.value = previous;
      }
      get options() { return this._options.slice(); }
      set options(value) {
        if (!Array.isArray(value)) throw new TypeError('options must be an array');
        this._options = value.slice();
        if (this._select) this._sync();
      }
      get value() { return this._select ? this._select.value : (this._pendingValue ?? ''); }
      set value(value) {
        this._pendingValue = String(value ?? '');
        if (this._select) {
          this._select.value = this._pendingValue;
          if (this._options.some(item => String((typeof item === 'string' ? item : item?.value) ?? '') === this._pendingValue)) {
            this._pendingValue = undefined;
          }
        }
      }
      focus(options) { this._select?.focus(options); }
    }
    registry.define('rr-dropdown', RrDropdown);
  }

  if (!registry.get('rr-file-input')) {
    class RrFileInput extends HTMLElement {
      static get observedAttributes() { return ['label', 'name', 'accept', 'disabled', 'required', 'multiple']; }
      connectedCallback() {
        if (this._input) return;
        const id = controlId();
        this.classList.add('rrui-field');
        this._label = document.createElement('label');
        this._label.className = 'rrui-label';
        this._label.htmlFor = id;
        this._input = document.createElement('input');
        this._input.type = 'file';
        this._input.id = id;
        this._input.className = 'rrui-control rrui-file';
        this.replaceChildren(this._label, this._input);
        this._sync();
      }
      attributeChangedCallback() { if (this._input) this._sync(); }
      _sync() {
        this._label.textContent = this.getAttribute('label') || '';
        this._label.hidden = !this._label.textContent;
        for (const attr of ['name', 'accept']) this._input[attr] = this.getAttribute(attr) || '';
        for (const attr of ['disabled', 'required', 'multiple']) this._input[attr] = this.hasAttribute(attr);
      }
      get files() { return this._input?.files ?? null; }
      clear() { if (this._input) this._input.value = ''; }
      focus(options) { this._input?.focus(options); }
    }
    registry.define('rr-file-input', RrFileInput);
  }

  // Markup tab ditulis di HTML (role tablist/tab/tabpanel); elemen ini hanya menambah klik dan panah keyboard.
  if (!registry.get('rr-tabs')) {
    registry.define('rr-tabs', class RrTabs extends HTMLElement {
      connectedCallback() { this.onclick = this.onkeydown = event => this._handle(event); }
      _handle(event) {
        const current = event.target.closest('[role="tab"]');
        if (!current) return;
        const tabs = [...this.querySelectorAll('[role="tab"]')];
        const index = tabs.indexOf(current);
        const next = event.type === 'click' ? index : {
          ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        tabs.forEach((tab, i) => {
          tab.setAttribute('aria-selected', String(i === next));
          tab.tabIndex = i === next ? 0 : -1;
          document.getElementById(tab.getAttribute('aria-controls')).hidden = i !== next;
        });
        tabs[next].focus();
      }
    });
  }
}

registerRrElements();
