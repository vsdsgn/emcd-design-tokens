<!-- Avatar — круг: инициалы (text, до 2 букв; 2xs / xs — 1), иконка (icon) или фото (image); status — точка «в сети». Контракт: docs/components/avatar.md -->
<script setup>
import { pendingDefault } from './nextMajor.js';
import { computed } from 'vue';
const props = defineProps({
  size: { type: String, default: 'xs' }, // 2xs 16 | xs 20 | s 24 | m 32 | l 40 | xl 56 (24.11)
  type: String,                          // text | icon | image; по умолчанию — по данным
  initials: String,
  name: String,                          // доступное имя; без initials — первые буквы имени и фамилии
  src: String,
  alt: { type: String, default: '' },
  status: Boolean,
  skeleton: Boolean,
});
pendingDefault('Avatar', 'size', 'xs', 'm');
const kind = computed(() => props.type || (props.src ? 'image' : (props.initials || props.name) ? 'text' : 'icon'));
// До 2 заглавных: initials или первые буквы имени и фамилии; 2xs и xs — 1 (03.12, как React avatarInitials)
const letter = computed(() => {
  const src = props.initials && props.initials.trim() ? props.initials.trim() : (props.name || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => Array.from(w)[0]).join('');
  return Array.from(src).slice(0, props.size === '2xs' || props.size === 'xs' ? 1 : 2).join('').toLocaleUpperCase();
});
const labelled = computed(() => !!props.name && kind.value !== 'image');
</script>
<template>
  <span :class="['emcd-avatar', size !== 'xs' && `emcd-avatar--${size}`, kind === 'icon' && 'emcd-avatar--icon', skeleton && 'emcd-avatar--skeleton']"
    :role="labelled ? 'img' : undefined" :aria-label="labelled ? name : undefined" :aria-hidden="skeleton || undefined">
    <span class="emcd-avatar__circle">
      <img v-if="kind === 'image'" :src="src" :alt="alt" />
      <span v-else-if="kind === 'text'" aria-hidden="true">{{ letter }}</span>
      <slot v-else name="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></slot>
    </span>
    <span v-if="status && !skeleton" class="emcd-avatar__status" role="img" aria-label="В сети" />
  </span>
</template>
