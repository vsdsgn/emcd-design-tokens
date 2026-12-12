<!-- Page header — шапка страницы (beta, 19.11). size: large — Web, Heading/XL, действия справа (до двух: Secondary M + Primary M); compact — под Top bar на корневых экранах App / мобильного веба, Heading/LG, действия рядом под заголовком с переносом. title — заголовок level (по умолчанию h1); subtitle — сводка одной строкой; слоты breadcrumbs (только вложенные страницы Web, в nav «Хлебные крошки»), actions, tabs (последним). Контракт: docs/components/page-header.md -->
<script setup>
import { computed, useSlots } from 'vue';
import DsBreadcrumbs from './DsBreadcrumbs.vue';
const props = defineProps({
  size: { type: String, default: 'large' },       // large — Web | compact — App / мобильный веб под Top bar
  level: { type: [Number, String], default: 1 },  // уровень заголовка: 1 | 2 | 3
  title: String,
  subtitle: String,
  wrapText: Boolean,
  showSubtitle: { type: Boolean, default: undefined }, // по умолчанию — есть ли subtitle
  content: { type: String, default: 'title' },     // 06.12 (E-132, = Figma Content, только добавлено): title — прежний вид | tabs-only — Tabs раздела вместо заголовка в одну строку с действиями, заголовок — только для скринридера
  breadcrumbs: Array,                              // [{ label, href }] — DsBreadcrumbs (последний — текущая страница); иначе слот breadcrumbs
  breadcrumbsLabel: { type: String, default: 'Хлебные крошки' },
  showActions: { type: Boolean, default: undefined },  // по умолчанию — есть ли слот actions
  showTabs: { type: Boolean, default: undefined },     // по умолчанию — есть ли слот tabs
});
const slots = useSlots();
const tag = computed(() => ([1, 2, 3].includes(Number(props.level)) ? `h${Number(props.level)}` : 'h1'));
const hasSubtitle = computed(() => (props.showSubtitle ?? true) && (props.subtitle != null || !!slots.subtitle));
const hasActions = computed(() => (props.showActions ?? true) && !!slots.actions);
const hasTabs = computed(() => (props.showTabs ?? true) && !!slots.tabs);
</script>
<template>
  <header v-if="content === 'tabs-only'" :class="['emcd-page-header', size === 'compact' && 'emcd-page-header--compact', 'emcd-page-header--tabs-only']">
    <component :is="tag" v-if="title != null || $slots.title" class="emcd-page-header__title emcd-page-header__title--hidden"><slot name="title">{{ title }}</slot></component>
    <div class="emcd-page-header__row">
      <div v-if="$slots.tabs" class="emcd-page-header__tabs"><slot name="tabs" /></div>
      <div v-if="hasActions" class="emcd-page-header__actions"><slot name="actions" /></div>
    </div>
  </header>
  <header v-else :class="['emcd-page-header', size === 'compact' && 'emcd-page-header--compact', wrapText && 'emcd-page-header--wrap-text']">
    <DsBreadcrumbs v-if="breadcrumbs" class="emcd-page-header__breadcrumbs" :items="breadcrumbs" :label="breadcrumbsLabel" />
    <nav v-else-if="$slots.breadcrumbs" class="emcd-page-header__breadcrumbs" :aria-label="breadcrumbsLabel"><slot name="breadcrumbs" /></nav>
    <div class="emcd-page-header__row">
      <div class="emcd-page-header__text">
        <component :is="tag" class="emcd-page-header__title"><slot name="title">{{ title }}</slot></component>
        <p v-if="hasSubtitle" class="emcd-page-header__subtitle"><slot name="subtitle">{{ subtitle }}</slot></p>
      </div>
      <div v-if="hasActions" class="emcd-page-header__actions"><slot name="actions" /></div>
    </div>
    <div v-if="hasTabs" class="emcd-page-header__tabs"><slot name="tabs" /></div>
  </header>
</template>
