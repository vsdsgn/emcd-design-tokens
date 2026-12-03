<!-- Icon button — действие иконкой; label обязателен (доступное имя). Контракт: docs/components/icon-button.md -->
<script setup>
import { pendingDefault } from './nextMajor.js';
import { computed } from 'vue';
const props = defineProps({
  type: { type: String, default: 'tertiary' }, // primary | secondary | tertiary | link (Figma 30.11; бывший ghost)
  tone: { type: String, default: 'default' },
  size: { type: String, default: 'm' },        // xs 24 | s 32 | m 40 | l 48 (XL снят 17.11)
  label: { type: String, required: true },
  loading: Boolean,
  disabled: Boolean,
});
pendingDefault('IconButton', 'type', 'tertiary', 'primary');
const TONES = { primary: [], secondary: ['accent', 'danger'], tertiary: [], link: ['danger'] }; // тон вне матрицы не применяется
const cls = computed(() => ['emcd-btn', 'emcd-icon-btn', `emcd-btn--${TONES[props.type] ? props.type : 'primary'}`, (TONES[props.type] || []).includes(props.tone) && `emcd-btn--${props.tone}`, props.size !== 'm' && `emcd-btn--${props.size}`]);
</script>
<template>
  <button type="button" :class="cls" :disabled="disabled" :aria-label="label" :title="label" :aria-busy="loading || undefined">
    <svg v-if="loading" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".24" stroke-width="2"/><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
    <slot v-else />
  </button>
</template>
