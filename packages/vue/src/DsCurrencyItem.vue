<!-- Currency item (draft, виджет) — монета (Coin XL 40) + название Label/LG, число Heading/XL. -->
<script setup>
import DsCoin from './DsCoin.vue';
defineProps({ coin: { type: String, default: 'btc' }, name: String, value: [String, Number] });
</script>
<template>
  <div class="emcd-currency-item"><span class="emcd-currency-item__title"><DsCoin :coin="coin" size="xl" /><span class="emcd-currency-item__name">{{ name }}</span></span><span class="emcd-currency-item__value">{{ value }}</span></div>
</template>
