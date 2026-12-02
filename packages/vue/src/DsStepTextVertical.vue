<!-- Step text vertical (draft) — символ шага 24 + подпись: type numbered | icon (слот icon) | bullet | checked; state default | active | success; showLabel. Контракт: docs/components/step-text-vertical.md -->
<script setup>
import DsIcon from './DsIcon.vue';
defineProps({
  type: { type: String, default: 'numbered' },
  state: { type: String, default: 'default' },
  index: { type: Number, default: 1 },
  label: String,
  icon: { type: String, default: 'lightning' },
  showLabel: { type: Boolean, default: true },
});
</script>
<template>
  <span :class="['emcd-step-v', `emcd-step-v--${state}`, `emcd-step-v--${type}`]">
    <span class="emcd-step-v__symbol" :aria-hidden="type !== 'numbered' || undefined">
      <svg v-if="type === 'checked'" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 10.5l3 3 7-7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
      <span v-else-if="type === 'bullet'" class="emcd-step-v__dot" />
      <slot v-else-if="type === 'icon'" name="icon"><DsIcon :name="icon" /></slot>
      <template v-else>{{ index }}</template>
    </span>
    <span v-if="showLabel && label != null" class="emcd-step-v__label">{{ label }}</span>
    <span v-if="state !== 'default'" class="emcd-sr">{{ state === 'success' ? ', выполнено' : ', текущий шаг' }}</span>
  </span>
</template>
