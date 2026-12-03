<!-- Currency item (draft, виджет) — строка одной монеты (03.12): layout row | inline, trailing rate (value + change Badge S, тон по знаку) | balance (value + caption ≈ фиат).
     Без layout — прежний вид Geometria (монета 40, название, число Heading/XL) до следующего major (NM-10). Контракт: docs/components/currency-item.md -->
<script setup>
import { computed } from 'vue';
import DsCoin from './DsCoin.vue';
import DsBadge from './DsBadge.vue';
import DsIcon from './DsIcon.vue';
const props = defineProps({
  coin: { type: String, default: 'btc' }, name: String, value: [String, Number],
  ticker: String, caption: [String, Number], change: [String, Number],
  changeTone: String, // neutral | success | danger; без него — по знаку change
  trailing: { type: String, default: 'rate' }, // rate | balance
  layout: String, // row | inline | account (App «Все счета», 03.12); без него — прежний вид (NM-10)
  showName: { type: Boolean, default: true },
  coinAmount: [String, Number], // 03.12: баланс в монете (Figma Coin amount; row · balance, account); без него — value
  period: { type: String, default: '24Ч' }, // inline · rate — Badge S периода изменения
});
const tone = computed(() => { if (props.changeTone) return props.changeTone; const t = String(props.change ?? '').trim(); return /^[+]/.test(t) ? 'success' : /^[-−–]/.test(t) ? 'danger' : 'neutral'; });
const lay = computed(() => (props.layout === 'inline' ? 'inline' : props.layout === 'account' ? 'account' : 'row'));
const rate = computed(() => props.trailing !== 'balance');
const showLine = computed(() => lay.value === 'account' || (lay.value === 'row' && !rate.value));
</script>
<template>
  <div v-if="!layout" class="emcd-currency-item"><span class="emcd-currency-item__title"><DsCoin :coin="coin" size="xl" /><span class="emcd-currency-item__name">{{ name }}</span></span><span class="emcd-currency-item__value">{{ value }}</span></div>
  <div v-else :class="['emcd-currency-item', `emcd-currency-item--${lay}`]" :data-trailing="rate ? 'rate' : 'balance'">
    <span class="emcd-currency-item__lead"><DsCoin :coin="coin" :size="lay === 'inline' ? 'xs' : 'l'" />
      <span class="emcd-currency-item__text">
        <span v-if="showLine" class="emcd-currency-item__line"><span class="emcd-currency-item__amount">{{ coinAmount ?? value }}</span><span class="emcd-currency-item__ticker" :title="ticker"><slot name="ticker">{{ ticker ?? coin.toUpperCase() }}</slot></span></span>
        <span v-else class="emcd-currency-item__ticker" :title="ticker"><slot name="ticker">{{ ticker ?? coin.toUpperCase() }}</slot></span>
        <span v-if="lay === 'row' && rate && showName && (name != null || $slots.name)" class="emcd-currency-item__name" :title="name"><slot name="name">{{ name }}</slot></span>
        <span v-if="lay === 'account' && caption != null" class="emcd-currency-item__fiat">{{ caption }}</span>
      </span>
    </span>
    <span class="emcd-currency-item__trailing">
      <span v-if="lay !== 'row' || rate" class="emcd-currency-item__value"><slot name="value">{{ value }}</slot></span>
      <DsBadge v-if="lay === 'row' && rate && change != null" size="s" :tone="tone" :label="String(change)" class="emcd-currency-item__change" />
      <span v-if="lay !== 'row' && rate && change != null" :class="['emcd-currency-item__delta', `emcd-currency-item__delta--${tone}`]">{{ change }}</span>
      <span v-if="!rate && lay !== 'account' && caption != null" class="emcd-currency-item__caption">{{ caption }}</span>
      <DsBadge v-if="lay === 'inline' && rate && period != null" size="s" :label="period" class="emcd-currency-item__period" />
    </span>
    <DsIcon v-if="lay === 'account'" name="chevron-right" class="emcd-currency-item__chevron" />
  </div>
</template>
