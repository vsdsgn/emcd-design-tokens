<!-- Stepper vertical (draft) — вертикальные шаги: steps [{ label, state: default | active | success, icon }], type numbered | icon | bullet | checked, showLabels, trail line | dotted, spacing. Контракт: docs/components/stepper-vertical.md -->
<script setup>
import DsStepTextVertical from './DsStepTextVertical.vue';
defineProps({
  steps: { type: Array, default: () => [] },
  type: { type: String, default: 'numbered' },
  showLabels: Boolean,
  trail: { type: String, default: 'line' },
  spacing: Boolean,
  label: { type: String, default: 'Шаги' },
});
</script>
<template>
  <ol :aria-label="label" :class="['emcd-stepper-v', trail === 'dotted' && 'emcd-stepper-v--dotted', spacing && 'emcd-stepper-v--spacing']">
    <li v-for="(st, i) in steps" :key="i" class="emcd-stepper-v__item" :aria-current="st.state === 'active' ? 'step' : undefined">
      <DsStepTextVertical :type="type" :state="st.state || 'default'" :index="i + 1" :label="st.label" :icon="st.icon || 'lightning'" :show-label="showLabels" />
      <span v-if="i < steps.length - 1" class="emcd-stepper-v__trail" aria-hidden="true" />
    </li>
  </ol>
</template>
