<!-- Text block (draft) — «заголовок + описание»: size m (Label/LG + Body/MD) | s (Label/MD + Body/SM); order title-first | description-first; showDescription. Контракт: docs/components/text-block.md -->
<script setup>
defineProps({
  size: { type: String, default: 'm' },
  order: { type: String, default: 'title-first' },
  title: String,
  description: String,
  showDescription: { type: Boolean, default: true },
});
</script>
<template>
  <div :class="['emcd-text-block', size === 's' && 'emcd-text-block--s']">
    <span v-if="order === 'description-first' && showDescription && description != null" class="emcd-text-block__desc">{{ description }}</span>
    <span class="emcd-text-block__title"><slot>{{ title }}</slot></span>
    <span v-if="order !== 'description-first' && showDescription && description != null" class="emcd-text-block__desc">{{ description }}</span>
  </div>
</template>
