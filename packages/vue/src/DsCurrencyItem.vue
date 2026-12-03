<!-- Currency item (draft, виджет) — строка одной монеты (03.12): layout row | inline, trailing rate (value + change Badge S, тон по знаку) | balance (value + caption ≈ фиат).
     Без layout — прежний вид Geometria (монета 40, название, число Heading/XL) до следующего major (NM-10). Контракт: docs/components/currency-item.md -->
<script setup>
import { computed } from 'vue';
import DsCoin from './DsCoin.vue';
import DsBadge from './DsBadge.vue';
const props = defineProps({
  coin: { type: String, default: 'btc' }, name: String, value: [String, Number],
  ticker: String, caption: [String, Number], change: [String, Number],
  changeTone: String, // neutral | success | danger; без него — по знаку change
  trailing: { type: String, default: 'rate' }, // rate | balance
  layout: String, // row | inline; без него — прежний вид (NM-10)
  showName: { type: Boolean, default: true },
});
const tone = computed(() => { if (props.changeTone) return props.changeTone; const t = String(props.change ?? '').trim(); return /^[+]/.test(t) ? 'success' : /^[-−–]/.test(t) ? 'danger' : 'neutral'; });
</script>
<template>
  <div v-if="!layout" class="emcd-currency-item"><span class="emcd-currency-item__title"><DsCoin :coin="coin" size="xl" /><span class="emcd-currency-item__name">{{ name }}</span></span><span class="emcd-currency-item__value">{{ value }}</span></div>
  <div v-else :class="['emcd-currency-item', `emcd-currency-item--${layout === 'inline' ? 'inline' : 'row'}`]" :data-trailing="trailing === 'balance' ? 'balance' : 'rate'">
    <span class="emcd-currency-item__lead"><DsCoin :coin="coin" :size="layout === 'inline' ? 'm' : 'l'" /><span class="emcd-currency-item__text"><span class="emcd-currency-item__ticker" :title="ticker"><slot name="ticker">{{ ticker ?? coin.toUpperCase() }}</slot></span><span v-if="showName && (name != null || $slots.name)" class="emcd-currency-item__name" :title="name"><slot name="name">{{ name }}</slot></span></span></span>
    <span class="emcd-currency-item__trailing"><span class="emcd-currency-item__value"><slot name="value">{{ value }}</slot></span><DsBadge v-if="trailing !== 'balance' && change != null" size="s" :tone="tone" :label="String(change)" class="emcd-currency-item__change" /><span v-else-if="trailing === 'balance' && caption != null" class="emcd-currency-item__caption">{{ caption }}</span></span>
  </div>
</template>
