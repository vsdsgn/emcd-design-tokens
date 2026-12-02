<!-- Sidebar — основная навигация Web (Large+). layout: sidebar — плавающая панель L1 (ниже); full (30.11, 1:1 legacy «sidebar / default») — платформа (событие platform), логотип, язык, balance { label, currency, value, cents, hideLabel } (событие hide-balance),
     hotkeys [{ icon, label }] (событие hotkey), items + secondaryItems → DsSidebarNavItem (событие navigate), слот promo, account (событие account).
     layout=sidebar: плавающая панель L1. collapsed — рейка 72 (v-model:collapsed + collapsible — кнопка «свернуть», aria-expanded).
     Header: слот header или logo (слот logo) + language (Button Tertiary XS, событие language) + слот cta. Nav: слот nav или items — [{ label, icon, href, selected, counter, badge, badgeLabel, badgeTone } | { divider: true }] (событие navigate(item)).
     promo — показывать слот promo (Promo card S), при collapsed скрыт. Footer: слот footer + account — { name, link, src } (событие account). Контракт: docs/components/sidebar.md -->
<script setup>
import DsIcon from './DsIcon.vue';
import DsIconButton from './DsIconButton.vue';
import DsButton from './DsButton.vue';
import DsNavItem from './DsNavItem.vue';
import DsAvatar from './DsAvatar.vue';
import DsSidebarNavItem from './DsSidebarNavItem.vue';
defineProps({
  layout: { type: String, default: 'sidebar' }, // sidebar | full
  platformLabel: { type: String, default: 'Платформа' },
  showPlatform: Boolean,
  balance: Object,
  hotkeys: { type: Array, default: () => [] },
  secondaryItems: { type: Array, default: () => [] },
  collapsible: Boolean,
  collapseLabel: { type: String, default: 'Свернуть меню' },
  expandLabel: { type: String, default: 'Развернуть меню' },
  logo: { type: String, default: 'EMCD' },
  language: String,
  items: { type: Array, default: () => [] },
  promo: { type: Boolean, default: true },
  account: Object,
  label: { type: String, default: 'Основная навигация' },
});
const collapsed = defineModel('collapsed', { type: Boolean, default: false });
const emit = defineEmits(['language', 'navigate', 'account', 'platform', 'hide-balance', 'hotkey']);
</script>
<template>
  <aside v-if="layout === 'full'" class="emcd-sidebar-full">
    <div class="emcd-sidebar-full__panel">
      <div class="emcd-sidebar-full__header">
        <span class="emcd-sidebar-full__brand">
          <button v-if="showPlatform" type="button" class="emcd-sidebar-full__chip emcd-sidebar-full__platform" :aria-label="platformLabel" @click="emit('platform', $event)"><DsIcon name="chevron-down" size="sm" /></button>
          <span class="emcd-sidebar-full__logo"><slot name="logo">{{ logo }}</slot></span>
        </span>
        <button v-if="language" type="button" class="emcd-sidebar-full__chip emcd-sidebar-full__language" @click="emit('language', $event)">{{ language }}</button>
      </div>
      <div v-if="balance" class="emcd-sidebar-full__balance">
        <span class="emcd-sidebar-full__balance-label">{{ balance.label ?? 'Баланс' }}</span>
        <span class="emcd-sidebar-full__balance-value"><span v-if="balance.currency != null" class="emcd-sidebar-full__currency">{{ balance.currency }}</span><span class="emcd-sidebar-full__amount">{{ balance.value }}</span><span v-if="balance.cents != null" class="emcd-sidebar-full__cents">{{ balance.cents }}</span></span>
        <button type="button" class="emcd-sidebar-full__hide" @click="emit('hide-balance', $event)">{{ balance.hideLabel ?? 'Скрыть баланс' }}</button>
      </div>
      <div v-if="hotkeys.length" class="emcd-sidebar-full__hotkeys">
        <button v-for="(k, i) in hotkeys" :key="i" type="button" class="emcd-sidebar-full__hotkey" :aria-label="k.label" :title="k.label" @click="emit('hotkey', k)"><DsIcon :name="k.icon" size="lg" /></button>
      </div>
      <nav class="emcd-sidebar-full__navs" :aria-label="label">
        <div class="emcd-sidebar-full__nav"><DsSidebarNavItem v-for="(it, i) in items" :key="it.key ?? i" v-bind="it" @click="emit('navigate', it)" /></div>
        <template v-if="secondaryItems.length">
          <hr class="emcd-sidebar-full__divider" />
          <div class="emcd-sidebar-full__nav"><DsSidebarNavItem v-for="(it, i) in secondaryItems" :key="it.key ?? i" v-bind="it" @click="emit('navigate', it)" /></div>
        </template>
      </nav>
      <span class="emcd-sidebar-full__spacer" />
      <div v-if="$slots.promo || account" class="emcd-sidebar-full__footer">
        <slot name="promo" />
        <button v-if="account" type="button" class="emcd-sidebar-full__account" @click="emit('account', $event)">
          <span class="emcd-sidebar-full__account-icon" aria-hidden="true"><DsIcon name="user" size="lg" /></span>
          <span class="emcd-sidebar-full__account-text"><span class="emcd-sidebar-full__account-name">{{ account.name }}</span><span class="emcd-sidebar-full__account-link">{{ account.link ?? 'Профиль' }}</span></span>
          <DsIcon name="chevron-down" size="sm" class="emcd-sidebar-full__account-chevron" />
        </button>
      </div>
    </div>
  </aside>
  <aside v-else :class="['emcd-sidebar', collapsed && 'emcd-sidebar--collapsed']">
    <div class="emcd-sidebar__header">
      <slot name="header">
        <div class="emcd-sidebar__brand">
          <DsIconButton v-if="collapsible" type="tertiary" size="xs" :label="collapsed ? expandLabel : collapseLabel" :aria-expanded="!collapsed" class="emcd-sidebar__toggle" @click="collapsed = !collapsed">
            <DsIcon :name="collapsed ? 'chevron-right' : 'chevron-left'" />
          </DsIconButton>
          <span v-if="!collapsed" class="emcd-sidebar__logo"><slot name="logo">{{ logo }}</slot></span>
          <DsButton v-if="!collapsed && language" type="tertiary" size="xs" :label="language" class="emcd-sidebar__language" @click="emit('language', $event)" />
        </div>
        <div v-if="!collapsed && $slots.cta" class="emcd-sidebar__cta"><slot name="cta" /></div>
      </slot>
    </div>
    <nav class="emcd-sidebar__nav" :aria-label="label">
      <slot name="nav">
        <template v-for="(it, i) in items" :key="it.key ?? i">
          <hr v-if="it.divider" class="emcd-sidebar__divider">
          <DsNavItem v-else :label="it.label" :icon="it.icon" :href="it.href" :selected="!!it.selected" :counter="it.counter ?? false" :badge="!!it.badge" :badge-label="it.badgeLabel"
            :badge-tone="it.badgeTone || 'neutral'" :collapsed="collapsed" @click="emit('navigate', it, $event)" />
        </template>
      </slot>
    </nav>
    <div v-if="!collapsed && promo && $slots.promo" class="emcd-sidebar__promo"><slot name="promo" /></div>
    <div v-if="$slots.footer || account" class="emcd-sidebar__footer">
      <slot name="footer" />
      <button v-if="account" type="button" class="emcd-sidebar__account" :aria-label="collapsed ? account.name : undefined" @click="emit('account', $event)">
        <DsAvatar size="m" :name="account.name" :src="account.src" />
        <span v-if="!collapsed" class="emcd-sidebar__account-text">
          <span class="emcd-sidebar__account-name">{{ account.name }}</span>
          <span class="emcd-sidebar__account-link">{{ account.link ?? 'Профиль' }}</span>
        </span>
        <DsIcon v-if="!collapsed" name="chevron-down" class="emcd-sidebar__account-chevron" />
      </button>
    </div>
  </aside>
</template>
