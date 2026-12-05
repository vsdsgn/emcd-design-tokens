<!-- Tab bar (02.12; Figma «Tab bar», 2681:1078, 1:1 legacy DS App «--2.0-- tabbar») — нижняя навигация App: ряд 56 (5 слотов) + Home indicator.
     Разделы home · mining · earn · assets (v-model — выбранный; событие change) и центральная кнопка со знаком EMCD (событие action, actionLabel — доступное имя; showAction — D4: только pool App, в major по умолчанию false, NM-19).
     labels / hrefs — { home, mining, earn, assets }; safeArea — нижнее поле safe area; homeIndicator — полоса iOS (для макетов). Контракт: docs/components/tab-bar.md -->
<script setup>
import { computed, ref } from 'vue';
import DsIcon from './DsIcon.vue';
import { pendingDefault } from './nextMajor.js';
const props = defineProps({
  showAction: { type: Boolean, default: true }, // центральная кнопка EMCD; D4 — только pool App: в следующем major по умолчанию false (NM-19, E-114)
  labels: { type: Object, default: () => ({}) },
  hrefs: { type: Object, default: () => ({}) },
  actionLabel: { type: String, default: 'Быстрые действия' },
  safeArea: { type: Boolean, default: true },
  homeIndicator: Boolean,
  label: { type: String, default: 'Основная навигация' },
});
const model = defineModel({ type: String, default: undefined });
const emit = defineEmits(['change', 'action']);
const inner = ref('home');
const cur = computed(() => model.value ?? inner.value);
const ITEMS = [['home', 'Home', 'nav-dashboard'], ['mining', 'Mining', 'nav-mining'], ['earn', 'Earn', 'nav-earn'], ['assets', 'Assets', 'nav-wallet']];
pendingDefault('TabBar', 'showAction', 'true', 'false');
const pick = (v) => { inner.value = v; model.value = v; emit('change', v); };
</script>
<template>
  <nav :aria-label="label" :class="['emcd-tab-bar', !safeArea && 'emcd-tab-bar--no-safe-area', homeIndicator && 'emcd-tab-bar--indicator']">
    <div class="emcd-tab-bar__items">
      <template v-for="(it, i) in ITEMS" :key="it[0]">
        <span v-if="i === 2 && showAction" class="emcd-tab-bar__slot"><button type="button" class="emcd-tab-bar__action" :aria-label="actionLabel" @click="emit('action', $event)"><DsIcon name="logo-emcd" size="lg" /></button></span>
        <component :is="hrefs[it[0]] ? 'a' : 'button'" :href="hrefs[it[0]]" :type="hrefs[it[0]] ? undefined : 'button'" :aria-current="it[0] === cur ? 'page' : undefined"
          :class="['emcd-tab-bar__item', it[0] === cur && 'emcd-tab-bar__item--selected']" @click="pick(it[0])">
          <span class="emcd-tab-bar__icon" aria-hidden="true"><DsIcon :name="it[2]" size="lg" /></span><span class="emcd-tab-bar__label">{{ labels[it[0]] ?? it[1] }}</span>
        </component>
      </template>
    </div>
    <span v-if="homeIndicator" class="emcd-tab-bar__home-indicator" aria-hidden="true" />
  </nav>
</template>
