<!-- Status — точка + подпись: состояние, которое обновляется само. showLabel=false — подпись уходит в aria-label. Контракт: docs/components/status.md -->
<script setup>
import { computed, useAttrs } from 'vue';
import { pendingDefault, devWarn } from './nextMajor.js';
import { dangerMarkerStyle } from './status-visual.js';
const props = defineProps({
  size: { type: String, default: 's' },       // s — таблицы (12) | m — карточки и шапки (14); точка 6 у обоих
  tone: { type: String, default: 'success' }, // success | warning | danger | info | neutral
  label: String,
  showLabel: { type: Boolean, default: true },
});
pendingDefault('Status', 'size', 's', 'm');
// 08.12 (E-489): без подписи имя — строка label или aria-label / aria-labelledby; имени нет — точка декоративна (aria-hidden) и предупреждение разработки
const attrs = useAttrs();
const mute = computed(() => !props.showLabel && !props.label && attrs['aria-label'] == null && attrs['aria-labelledby'] == null);
if (mute.value) devWarn('Status.label', 'showLabel=false без строки label (или aria-label): у статуса нет доступного имени — точка скрыта от читалки.');
</script>
<template>
  <span :class="['emcd-status', size === 'm' && 'emcd-status--m', tone !== 'success' && `emcd-status--${tone}`]" :role="showLabel || mute ? undefined : 'img'" :aria-label="showLabel ? undefined : label" :title="showLabel ? undefined : label" :aria-hidden="mute ? 'true' : undefined">
    <span class="emcd-status__dot" aria-hidden="true" :style="dangerMarkerStyle(tone, 'dot')" />
    <span v-if="showLabel" class="emcd-status__label"><slot>{{ label }}</slot></span>
  </span>
</template>
