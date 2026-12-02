<!-- Time picker wheel (draft) — выбор времени: hours, minutes — значения колонок; v-model — { h, m }. Контракт: docs/components/time-picker-wheel.md -->
<script setup>
import { computed, ref } from 'vue';
const props = defineProps({
  hours: { type: Array, default: () => Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')) },
  minutes: { type: Array, default: () => ['00', '10', '20', '30', '40', '50'] },
  label: { type: String, default: 'Время' },
});
const model = defineModel({ type: Object, default: undefined });
const inner = ref({ h: props.hours[0], m: props.minutes[0] });
const cur = computed(() => model.value ?? inner.value);
const set = (k, v) => { const x = { ...cur.value, [k]: v }; inner.value = x; model.value = x; };
</script>
<template>
  <div role="group" :aria-label="label" class="emcd-time-wheel">
    <div role="listbox" aria-label="Часы" class="emcd-time-wheel__col"><button v-for="v in hours" :key="v" type="button" role="option" :aria-selected="cur.h === v" :class="['emcd-period-item', 'emcd-time-wheel__item', cur.h === v && 'emcd-period-item--selected']" @click="set('h', v)">{{ v }}</button></div>
    <span class="emcd-time-wheel__sep" aria-hidden="true" />
    <div role="listbox" aria-label="Минуты" class="emcd-time-wheel__col"><button v-for="v in minutes" :key="v" type="button" role="option" :aria-selected="cur.m === v" :class="['emcd-period-item', 'emcd-time-wheel__item', cur.m === v && 'emcd-period-item--selected']" @click="set('m', v)">{{ v }}</button></div>
  </div>
</template>
