import { defineComponent, h, onMounted, ref, watch } from 'vue';
import { registerRrElements } from './elements.mjs';

export const RrDropdown = defineComponent({
  name: 'RrDropdown',
  props: {
    modelValue: { type: [String, Number], default: '' },
    label: { type: String, required: true },
    name: { type: String, default: '' },
    options: { type: Array, default: () => [] },
    disabled: Boolean,
    required: Boolean,
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit, expose }) {
    const host = ref(null);
    const sync = () => {
      if (!host.value || !globalThis.customElements?.get('rr-dropdown')) return;
      host.value.options = props.options;
      host.value.value = props.modelValue;
    };
    onMounted(() => { registerRrElements(); sync(); });
    watch(() => [props.options, props.modelValue], sync, { deep: true, flush: 'post' });
    expose({ focus: () => host.value?.focus() });
    return () => h('rr-dropdown', {
      ref: host, label: props.label, name: props.name,
      disabled: props.disabled ? '' : null,
      required: props.required ? '' : null,
      onInput: () => emit('update:modelValue', host.value.value),
      onChange: event => emit('change', host.value.value, event),
    });
  },
});

export const RrFileInput = defineComponent({
  name: 'RrFileInput',
  props: {
    label: { type: String, required: true },
    name: { type: String, default: '' },
    accept: { type: String, default: '' },
    disabled: Boolean,
    required: Boolean,
    multiple: Boolean,
  },
  emits: ['change'],
  setup(props, { emit, expose }) {
    const host = ref(null);
    onMounted(() => registerRrElements());
    expose({ clear: () => host.value?.clear(), focus: () => host.value?.focus() });
    return () => h('rr-file-input', {
      ref: host, label: props.label, name: props.name, accept: props.accept,
      disabled: props.disabled ? '' : null,
      required: props.required ? '' : null,
      multiple: props.multiple ? '' : null,
      onChange: event => emit('change', host.value.files, event),
    });
  },
});
