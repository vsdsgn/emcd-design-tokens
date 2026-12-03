<!-- Account widget (draft, виджет) — баланс счёта. type main (rows [{ label, value, lock, badge }], pending — «На выводе», actions [{ label, icon }] — событие action) | trading (changes [{ caption, value, decimals, tone }], showChanges, событие transfer) | mining.
     label, info (пояснение у «i»), amount, decimals. -->
<script setup>
import { computed } from 'vue';
import DsIcon from './DsIcon.vue';
import DsBadge from './DsBadge.vue';
import DsDivider from './DsDivider.vue';
import DsButton from './DsButton.vue';
const props = defineProps({
  type: { type: String, default: 'main' },
  label: String,
  info: String,
  amount: String,
  decimals: String,
  rows: { type: Array, default: () => [] },
  pending: Object,
  actions: { type: Array, default: () => [] },
  changes: { type: Array, default: () => [] },
  showChanges: { type: Boolean, default: true },
  transferLabel: { type: String, default: 'Перевести' },
});
const emit = defineEmits(['action', 'transfer']);
const ICONS = ['plus', 'exchange', 'send'];
const list = computed(() => [...props.rows, ...(props.pending ? ['divider', props.pending] : [])]);
</script>
<template>
  <section role="group" :aria-label="label" :class="['emcd-account', `emcd-account--${type}`]">
    <div :class="type === 'trading' ? 'emcd-account__top' : 'emcd-account__header'">
      <div v-if="type === 'trading'" class="emcd-account__header">
        <span class="emcd-account__label-row"><span class="emcd-account__label">{{ label }}</span><span v-if="info != null" class="emcd-account__info" role="img" :aria-label="info" :title="info"><DsIcon name="info" size="sm" /></span></span>
        <span class="emcd-account__amount"><span class="emcd-account__value">{{ amount }}</span><span v-if="decimals != null" class="emcd-account__decimals">{{ decimals }}</span></span>
      </div>
      <template v-else>
        <span class="emcd-account__label-row"><span class="emcd-account__label">{{ label }}</span><span v-if="info != null" class="emcd-account__info" role="img" :aria-label="info" :title="info"><DsIcon name="info" size="sm" /></span></span>
        <span class="emcd-account__amount"><span class="emcd-account__value">{{ amount }}</span><span v-if="decimals != null" class="emcd-account__decimals">{{ decimals }}</span></span>
      </template>
      <div v-if="type === 'trading' && showChanges && changes.length" class="emcd-account__changes">
        <div v-for="(c, i) in changes" :key="i" class="emcd-account__change"><span class="emcd-account__label">{{ c.caption }}</span>
          <span :class="['emcd-account__change-value', c.tone && `emcd-account__change-value--${c.tone}`]">{{ c.value }}<span v-if="c.decimals != null" class="emcd-account__change-decimals">{{ c.decimals }}</span></span></div>
      </div>
    </div>
    <div v-if="type === 'main'" class="emcd-account__panel">
      <div class="emcd-account__list">
        <template v-for="(r, i) in list" :key="i">
          <DsDivider v-if="r === 'divider'" />
          <div v-else class="emcd-account__row"><DsIcon v-if="r.lock" name="lock" size="sm" class="emcd-account__lock" /><span class="emcd-account__row-label">{{ r.label }}</span><DsBadge v-if="r.badge != null" size="s" tone="accent" variant="solid" :label="r.badge" /><span class="emcd-account__row-value">{{ r.value }}</span></div>
        </template>
      </div>
      <div v-if="actions.length" class="emcd-account__actions"><div class="emcd-account__action-group">
        <button v-for="(a, i) in actions.slice(0, 3)" :key="i" type="button" :class="['emcd-account__action', i === 0 && 'emcd-account__action--primary']" @click="emit('action', a)"><DsIcon :name="a.icon || ICONS[i]" /><span class="emcd-account__action-label">{{ a.label }}</span></button>
      </div></div>
    </div>
    <div v-if="type === 'trading'" class="emcd-account__footer"><DsButton type="secondary" size="l" :label="transferLabel" class="emcd-btn--xl emcd-account__transfer" @click="emit('transfer', $event)" /></div>
  </section>
</template>
