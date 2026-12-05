<!-- Account widget (draft, виджет) — баланс счёта. type main (rows [{ label, value, lock, badge }], pending — «На выводе», actions [{ label, icon }] — событие action) | trading (changes [{ caption, value, decimals, tone }], showChanges, событие transfer) | mining.
     label, info (пояснение у «i»), amount, decimals.
     03.12 (Figma Type × Layout, только добавлено — L-081): layout compact (по умолчанию, прежний вид) | web — строка на всю ширину: сумма слева, кнопки L справа (actions, первое — Primary; иконки plus · refresh · send) и «Перевести»;
     подсчета полосой с отводом, pending справа. showSubBalances / showPending / showInfo / showBadge — как Show sub-balances / Show pending / Show info / Show badge (по умолчанию true). -->
<script setup>
import { computed } from 'vue';
import DsIcon from './DsIcon.vue';
import DsBadge from './DsBadge.vue';
import DsDivider from './DsDivider.vue';
import DsButton from './DsButton.vue';
import { nextMajor, isPassed } from './nextMajor.js';
const props = defineProps({
  type: { type: String, default: 'main' },
  layout: { type: String, default: 'compact' },
  label: String,
  info: String,
  amount: String,
  decimals: String,
  rows: { type: Array, default: () => [] },
  pending: Object,
  actions: { type: Array, default: () => [] },
  changes: { type: Array, default: () => [] },
  showChanges: { type: Boolean, default: true },
  showSubBalances: { type: Boolean, default: true },
  showPending: { type: Boolean, default: true },
  showInfo: { type: Boolean, default: true },
  showBadge: { type: Boolean, default: true },
  showTransfer: Boolean, // 05.12 (E-048, только добавлено; compact main): «Перевести» четвёртым действием (событие transfer), иконки actions — как у web
  transferLabel: { type: String, default: 'Перевести' },
});
const emit = defineEmits(['action', 'transfer']);
if (!isPassed('showInfo') && props.info != null) nextMajor('AccountWidget.showInfo', 'без showInfo сейчас ⓘ видна (true), в следующем major будет false (Figma Show info = Off, 04.12) — задайте showInfo явно, если ⓘ нужна.'); // NM-16, см. docs/LESSONS.md#l-081
const ICONS = ['plus', 'exchange', 'send'];
const WEB_ICONS = ['plus', 'refresh', 'send'];
const web = computed(() => props.layout === 'web');
const list = computed(() => [...props.rows, ...(props.pending && props.showPending ? ['divider', props.pending] : [])]);
const subs = computed(() => props.type === 'main' && props.showSubBalances && (props.rows.length > 0 || (props.showPending && props.pending)));
</script>
<template>
  <section v-if="web" role="group" :aria-label="label" :class="['emcd-account', `emcd-account--${type}`, 'emcd-account--web']">
    <div class="emcd-account__top">
      <div class="emcd-account__lead">
        <div class="emcd-account__header">
          <span class="emcd-account__label-row"><span class="emcd-account__label">{{ label }}</span><span v-if="showInfo && info != null" class="emcd-account__info" role="img" :aria-label="info" :title="info"><DsIcon name="info" size="sm" /></span></span>
          <span class="emcd-account__amount"><span class="emcd-account__value">{{ amount }}</span><span v-if="decimals != null" class="emcd-account__decimals">{{ decimals }}</span></span>
        </div>
        <div v-if="type === 'trading' && showChanges && changes.length" class="emcd-account__changes">
          <div v-for="(c, i) in changes" :key="i" class="emcd-account__change"><span class="emcd-account__label">{{ c.caption }}</span>
            <span :class="['emcd-account__change-value', c.tone && `emcd-account__change-value--${c.tone}`]">{{ c.value }}<span v-if="c.decimals != null" class="emcd-account__change-decimals">{{ c.decimals }}</span></span></div>
        </div>
      </div>
      <div v-if="type !== 'mining'" class="emcd-account__buttons">
        <div v-if="type === 'main' && actions.length" class="emcd-account__button-group">
          <DsButton v-for="(a, i) in actions.slice(0, 3)" :key="i" :type="i === 0 ? 'primary' : 'secondary'" size="l" :label="a.label" @click="emit('action', a)"><template #iconLeft><DsIcon :name="a.icon || WEB_ICONS[i]" /></template></DsButton>
        </div>
        <DsButton type="secondary" size="l" :label="transferLabel" @click="emit('transfer', $event)"><template #iconLeft><DsIcon name="exchange" /></template></DsButton>
      </div>
    </div>
    <div v-if="subs" class="emcd-account__sub">
      <span class="emcd-account__connector" aria-hidden="true" />
      <div class="emcd-account__strip">
        <span class="emcd-account__accounts">
          <template v-for="(r, i) in rows" :key="i">
            <span v-if="i > 0" class="emcd-account__sep" aria-hidden="true" />
            <span class="emcd-account__row"><span class="emcd-account__row-label" :title="r.label">{{ r.label }}</span><span class="emcd-account__row-value">{{ r.value }}</span><DsIcon v-if="r.lock" name="lock" size="sm" class="emcd-account__lock" /></span>
          </template>
        </span>
        <span v-if="showPending && pending" class="emcd-account__row"><span class="emcd-account__row-label" :title="pending.label">{{ pending.label }}</span><span class="emcd-account__row-value">{{ pending.value }}</span></span>
      </div>
    </div>
  </section>
  <section v-else role="group" :aria-label="label" :class="['emcd-account', `emcd-account--${type}`]">
    <div :class="type === 'trading' ? 'emcd-account__top' : 'emcd-account__header'">
      <div v-if="type === 'trading'" class="emcd-account__header">
        <span class="emcd-account__label-row"><span class="emcd-account__label">{{ label }}</span><span v-if="showInfo && info != null" class="emcd-account__info" role="img" :aria-label="info" :title="info"><DsIcon name="info" size="sm" /></span></span>
        <span class="emcd-account__amount"><span class="emcd-account__value">{{ amount }}</span><span v-if="decimals != null" class="emcd-account__decimals">{{ decimals }}</span></span>
      </div>
      <template v-else>
        <span class="emcd-account__label-row"><span class="emcd-account__label">{{ label }}</span><span v-if="showInfo && info != null" class="emcd-account__info" role="img" :aria-label="info" :title="info"><DsIcon name="info" size="sm" /></span></span>
        <span class="emcd-account__amount"><span class="emcd-account__value">{{ amount }}</span><span v-if="decimals != null" class="emcd-account__decimals">{{ decimals }}</span></span>
      </template>
      <div v-if="type === 'trading' && showChanges && changes.length" class="emcd-account__changes">
        <div v-for="(c, i) in changes" :key="i" class="emcd-account__change"><span class="emcd-account__label">{{ c.caption }}</span>
          <span :class="['emcd-account__change-value', c.tone && `emcd-account__change-value--${c.tone}`]">{{ c.value }}<span v-if="c.decimals != null" class="emcd-account__change-decimals">{{ c.decimals }}</span></span></div>
      </div>
    </div>
    <div v-if="type === 'main'" class="emcd-account__panel">
      <div v-if="showSubBalances" class="emcd-account__list">
        <template v-for="(r, i) in list" :key="i">
          <DsDivider v-if="r === 'divider'" />
          <div v-else class="emcd-account__row"><DsIcon v-if="r.lock" name="lock" size="sm" class="emcd-account__lock" /><span class="emcd-account__row-label">{{ r.label }}</span><DsBadge v-if="showBadge && r.badge != null" size="s" tone="accent" variant="solid" :label="r.badge" /><span class="emcd-account__row-value">{{ r.value }}</span></div>
        </template>
      </div>
      <div v-if="actions.length || showTransfer" class="emcd-account__actions"><div :class="['emcd-account__action-group', showTransfer && Math.min(actions.length, 3) === 3 && 'emcd-account__action-group--four']">
        <button v-for="(a, i) in actions.slice(0, 3)" :key="i" type="button" :class="['emcd-account__action', i === 0 && 'emcd-account__action--primary']" @click="emit('action', a)"><DsIcon :name="a.icon || (showTransfer ? WEB_ICONS : ICONS)[i]" /><span class="emcd-account__action-label">{{ a.label }}</span></button>
        <button v-if="showTransfer" type="button" :class="['emcd-account__action', !actions.length && 'emcd-account__action--primary']" @click="emit('transfer', $event)"><DsIcon name="exchange" /><span class="emcd-account__action-label">{{ transferLabel }}</span></button>
      </div></div>
    </div>
    <div v-if="type === 'trading'" class="emcd-account__footer"><DsButton type="secondary" size="l" :label="transferLabel" class="emcd-btn--xl emcd-account__transfer" @click="emit('transfer', $event)" /></div>
  </section>
</template>
