<!-- Spinner — неизвестная длительность; цвет от родителя. size = Figma: xs 16 · s 20 · m 24 (по умолчанию, 03.12). Контракт: docs/components/progress-circle.md (Mode=Indeterminate, 22.11) -->
<script setup>
defineProps({
  size: { type: String, default: 'm' }, // xs | s | m
  label: { type: String, default: 'Загрузка' },
});
</script>
<template>
  <svg :class="['emcd-spinner', size !== 'xs' && `emcd-spinner--${size}`]" viewBox="0 0 24 24" fill="none" role="status" :aria-label="label">
    <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".2" stroke-width="2" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
  </svg>
</template>
