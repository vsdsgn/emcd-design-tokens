<!-- Transaction — операция: layout row — строка списка, card — карточка App (01.12: date + Badge статуса, Coin + asset + сумма, label снизу); нажимается вся строка (событие click → детали). Знак суммы — по type и status. Completed (19.11) — без Status: сумма + фиат «≈ $…» (fiat); Status — только у pending / failed. Контракт: docs/components/transaction.md -->
<script setup>
import { computed, getCurrentInstance } from 'vue';
import DsListItem from './DsListItem.vue';
import DsAmount from './DsAmount.vue';
import DsStatus from './DsStatus.vue';
import DsBadge from './DsBadge.vue';
import DsCoin from './DsCoin.vue';
import DsIcon from './DsIcon.vue';
import { nextMajor } from './nextMajor.js';
const props = defineProps({
  layout: { type: String, default: 'row' },      // row | card (01.12)
  content: String,                               // 03.12: accrual | payout | wallet (Figma Content); без content — прежний вид (wallet), умолчание accrual — следующий major (NM-12)
  explorerHref: String,                          // payout: Link «В Explorer» (новая вкладка)
  explorerLabel: { type: String, default: 'В Explorer' },
  date: String,                                  // card: дата и время сверху
  asset: String,                                 // card: название монеты («Bitcoin»)
  coin: { type: String, default: 'btc' },        // card: монета (Coin M 24)
  showLeading: { type: Boolean, default: true }, // false — без плашки типа (история начислений App); при content accrual / payout без showLeading — false (Coin 40)
  type: { type: String, default: 'withdrawal' }, // withdrawal | deposit | reward | exchange
  status: { type: String, default: 'completed' }, // completed | pending | failed
  label: String,                                 // «Вывод BTC»
  description: String,                           // дата
  value: [String, Number],
  ticker: String,
  fiat: String,                                  // «≈ $12.40» — только у completed
  statusLabel: String,
  href: String,
});
const emit = defineEmits(['click', 'explorer']);
if (props.content === undefined) nextMajor('DsTransaction.content', 'без content сейчас «wallet», в следующем major будет «accrual» — задайте content явно.');
const mining = computed(() => props.content === 'accrual' || props.content === 'payout');
const raw = getCurrentInstance()?.vnode.props || {};
const leadSet = 'showLeading' in raw || 'show-leading' in raw;
const lead = computed(() => (mining.value && !leadSet ? false : props.showLeading));
// 03.12: при ссылке «В Explorer» строка никогда не <a> (и при href) — div role="link" | "button", без вложенных интерактивных элементов
const nested = computed(() => props.content === 'payout' && !!props.explorerHref);
const activate = (e) => { emit('click', e); if (props.href && !e.defaultPrevented && typeof window !== 'undefined') window.location.assign(props.href); };
const onKey = (e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || (!props.href && e.key === ' '))) { e.preventDefault(); activate(e); } };
const TYPE = {
  withdrawal: ['Вывод', 'M12 19V5M6 11l6-6 6 6'], deposit: ['Пополнение', 'M12 5v14M18 13l-6 6-6-6'],
  reward: ['Начисление', 'M13 2.5L4.5 13.5H12l-1 8 8.5-11H12l1-8z'], exchange: ['Обмен', 'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7'],
};
const STATUS = { completed: ['success', 'Выполнено'], pending: ['warning', 'В обработке'], failed: ['danger', 'Отклонено'] };
const t = computed(() => TYPE[props.type] || TYPE.withdrawal);
const st = computed(() => STATUS[props.status] || STATUS.completed);
const MINUS = '−';
const signed = computed(() => (sign.value === 'negative' ? MINUS + ' ' : sign.value === 'positive' ? '+ ' : '') + (props.value ?? ''));
const sign = computed(() => (props.status === 'failed' || props.type === 'exchange' ? 'none' : props.type === 'withdrawal' ? 'negative' : 'positive'));
</script>
<template>
  <component :is="href ? 'a' : 'button'" v-if="layout === 'card'" :href="href" :type="href ? undefined : 'button'" :class="['emcd-tx-card', `emcd-tx--${type}`, `emcd-tx--${status}`]" @click="$emit('click', $event)">
    <span class="emcd-tx-card__top"><span class="emcd-tx-card__date">{{ date ?? description }}</span><DsBadge size="s" :tone="st[0]" :label="statusLabel ?? st[1]" /></span>
    <span class="emcd-tx-card__main"><DsCoin :coin="coin" size="m" /><span class="emcd-tx-card__asset">{{ asset ?? ticker }}</span>
      <span class="emcd-tx-card__amount"><span class="emcd-tx-card__value">{{ signed }}</span><span v-if="ticker != null" class="emcd-tx-card__ticker">{{ ticker }}</span></span></span>
    <span class="emcd-tx-card__title">{{ label ?? t[0] }}</span>
  </component>
  <DsListItem v-else-if="mining" size="m" :label="label ?? (content === 'payout' ? 'Выплата' : 'Начисление')" :description="description" :href="nested ? undefined : href"
    :interactive="!href && !nested" :role="nested ? (href ? 'link' : 'button') : undefined" :tabindex="nested ? 0 : undefined" :class="['emcd-tx', `emcd-tx--${content}`, nested && 'emcd-list-item--interactive']" @click="nested ? activate($event) : $emit('click', $event)" @keydown="nested && onKey($event)">
    <template v-if="lead" #leading><DsCoin :coin="coin" size="xl" /></template>
    <template #trailing>
      <DsAmount size="m" :sign="content === 'payout' ? 'none' : 'positive'" :value="value" :ticker="ticker" :fiat="content === 'payout' ? undefined : fiat" :show-fiat="content !== 'payout' && fiat != null" align="end" />
      <a v-if="content === 'payout' && explorerHref" class="emcd-btn emcd-btn--link emcd-btn--s emcd-tx__explorer" :href="explorerHref" target="_blank" rel="noopener noreferrer" @click.stop="$emit('explorer', $event)"><span>{{ explorerLabel }}</span><DsIcon name="arrow-new-tab" size="sm" /></a>
    </template>
  </DsListItem>
  <DsListItem v-else size="m" :label="label ?? t[0]" :description="description" :href="href" :interactive="!href" :class="['emcd-tx', `emcd-tx--${type}`, `emcd-tx--${status}`]" @click="$emit('click', $event)">
    <template v-if="lead" #leading><span class="emcd-tx__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="t[1]"/></svg></span></template>
    <template #trailing>
      <DsAmount v-if="status === 'completed'" size="m" :sign="sign" :value="value" :ticker="ticker" :fiat="fiat" :show-fiat="fiat != null" align="end" />
      <template v-else>
        <DsAmount size="m" :sign="sign" :value="value" :ticker="ticker" :show-fiat="false" align="end" />
        <DsStatus size="s" :tone="st[0]" :label="statusLabel ?? st[1]" />
      </template>
    </template>
  </DsListItem>
</template>
