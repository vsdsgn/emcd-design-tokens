<!-- Sidebar nav item (служебный `_Sidebar nav item`, 30.11 — 1:1 legacy «Sidebar item») — пункт DsSidebar layout="full": иконка icon/nav 24 в рамке 32, подпись label/lg, lock — замок,
     badge — текст бейджа (badgeTone neutral | accent); selected — полоска и свечение слева, подложка surface/hover, иконка icon/accent. href — ссылка, иначе кнопка (событие click). Контракт: docs/components/sidebar.md -->
<script setup>
import DsIcon from './DsIcon.vue';
defineProps({
  label: String,
  icon: { type: String, default: 'nav-wallet' },
  selected: Boolean,
  lock: Boolean,
  lockLabel: { type: String, default: 'недоступно' },
  badge: String,
  badgeTone: { type: String, default: 'neutral' }, // neutral | accent
  href: String,
});
defineEmits(['click']);
</script>
<template>
  <component :is="href ? 'a' : 'button'" :href="href" :type="href ? undefined : 'button'" :aria-current="selected ? 'page' : undefined"
    :class="['emcd-side-item', selected && 'emcd-side-item--selected']" @click="$emit('click', $event)">
    <span v-if="selected" class="emcd-side-item__mark" aria-hidden="true" />
    <span class="emcd-side-item__icon" aria-hidden="true"><slot name="icon"><DsIcon :name="icon" /></slot></span>
    <span class="emcd-side-item__text"><span class="emcd-side-item__label"><slot>{{ label }}</slot></span><DsIcon v-if="lock" name="lock" size="sm" :label="lockLabel" class="emcd-side-item__lock" /></span>
    <span v-if="badge != null" :class="['emcd-side-item__badge', badgeTone === 'accent' && 'emcd-side-item__badge--accent']">{{ badge }}</span>
  </component>
</template>
