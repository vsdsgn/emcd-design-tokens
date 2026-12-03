<!-- Spinner — неизвестная длительность; цвет от родителя. Контракт: docs/components/progress-circle.md (Mode=Indeterminate, 22.11) -->
<script setup>
import { pendingDefault } from './nextMajor.js';
defineProps({
  size: { type: String, default: 's' }, // s 16 | m 20 | l 24; xs — синоним s (имя Figma). Следующий major: xs 16 · s 20 · m 24, по умолчанию m
  label: { type: String, default: 'Загрузка' },
});
pendingDefault('Spinner', 'size', 's (16)', 'm (24)');
</script>
<template>
  <svg :class="['emcd-spinner', size !== 's' && size !== 'xs' && `emcd-spinner--${size}`]" viewBox="0 0 24 24" fill="none" role="status" :aria-label="label">
    <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".2" stroke-width="2" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
  </svg>
</template>
