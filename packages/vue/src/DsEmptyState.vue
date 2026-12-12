<!-- Empty state — пустое состояние: слот illustration («media (заменить)», L 200 / M 96; без слота — заглушка surface/disabled; showIllustration=false — без неё), title, text (showText),
     слот actions (showActions). size: l | m | s (S — без иллюстрации); layout: vertical | horizontal (L, M); dashed — пунктирная рамка; titleLevel — уровень заголовка. Контракт: docs/components/empty-state.md -->
<script setup>
import { pendingDefault } from './nextMajor.js';
import { computed } from 'vue';
const props = defineProps({
  size: { type: String, default: 'l' },
  layout: { type: String, default: 'vertical' },
  title: String,
  text: String,
  wrapText: Boolean,
  showText: { type: Boolean, default: true },
  showIllustration: { type: Boolean, default: true },
  showActions: { type: Boolean, default: true },
  dashed: Boolean,
  titleLevel: { type: Number, default: 3 },
});
pendingDefault('EmptyState', 'size', 'l', 'm');
const horiz = computed(() => props.layout === 'horizontal' && props.size !== 's');
const tag = computed(() => 'h' + Math.min(6, Math.max(1, props.titleLevel)));
</script>
<template>
  <div :class="['emcd-empty', `emcd-empty--${size}`, horiz && 'emcd-empty--horizontal', dashed && 'emcd-empty--dashed', wrapText && 'emcd-empty--wrap-text']">
    <div v-if="size !== 's' && showIllustration" class="emcd-empty__media" aria-hidden="true"><slot name="illustration"><span class="emcd-empty__placeholder" /></slot></div>
    <div v-if="horiz" class="emcd-empty__column">
      <div class="emcd-empty__text"><component :is="tag" class="emcd-empty__title">{{ title }}</component><p v-if="showText && text != null" class="emcd-empty__desc">{{ text }}</p></div>
      <slot />
      <div v-if="showActions && $slots.actions" class="emcd-empty__actions"><slot name="actions" /></div>
    </div>
    <template v-else>
      <div class="emcd-empty__text"><component :is="tag" class="emcd-empty__title">{{ title }}</component><p v-if="showText && text != null" class="emcd-empty__desc">{{ text }}</p></div>
      <slot />
      <div v-if="showActions && $slots.actions" class="emcd-empty__actions"><slot name="actions" /></div>
    </template>
  </div>
</template>
