<!-- Input amount — поле суммы (08.12, GOAL-7 Q2 — первый код набора): подпись (+ ⓘ: infoIcon, infoText), баланс и «Макс» (showBalance, balance; событие max), сумма крупно, описание лимитов (description),
     выбор монеты (showCurrency, currency — тикер, coin; событие currency → Menu / Sheet продукта), строка комиссии (showFee: fee, receive — видны до подтверждения), ошибка (message).
     state: default | focus | hover | filled | error | disabled | skeleton. v-model — строка, как введена.
     rules — проверка на месте (amountCheck, data.js): { decimals, min, max, balance, fee, feeSameAsset, feeMode, reserve, ticker } — лишние знаки не вводятся, вставка длиннее точности — ошибка;
     ошибка называет число; «Макс» без обработчика max = баланс − комиссия − резерв, вниз по точности. Контракт: docs/components/input-amount.md -->
<script setup>
import { computed, ref, watch, useId, getCurrentInstance } from 'vue';
import DsButton from './DsButton.vue';
import DsIcon from './DsIcon.vue';
import DsCoin from './DsCoin.vue';
import DsTooltip from './DsTooltip.vue';
import { amountInputRejection, amountCheck, amountMax, amountFormat } from './data.js';
defineOptions({ inheritAttrs: false });
const props = defineProps({
  state: { type: String, default: 'default' },
  label: String,
  placeholder: { type: String, default: '0.00' },
  description: String,
  balance: String,
  showBalance: { type: Boolean, default: true },
  maxLabel: { type: String, default: 'Макс' },
  infoIcon: Boolean,
  infoText: String,
  infoLabel: { type: String, default: 'Что это' },
  message: String,
  showCurrency: { type: Boolean, default: true },
  currency: String,
  coin: String,
  showFee: Boolean,
  fee: String,
  receive: String,
  receiveLabel: { type: String, default: 'К получению' },
  rules: Object,
});
const model = defineModel({ type: [String, Number], default: undefined });
const emit = defineEmits(['max', 'currency']);
const id = useId();
const inner = ref('');
const rejection = ref(null);
const text = computed(() => { const v = model.value !== undefined ? model.value : inner.value; return v == null ? '' : String(v); });
watch(text, () => { rejection.value = null; });
const setVal = (v) => { inner.value = v; model.value = v; };
const chk = computed(() => (text.value !== '' ? amountCheck(text.value, props.rules ?? {}) : null));
const bad = computed(() => chk.value && !chk.value.ok && (props.rules != null || chk.value.code === 'precision'));
const st = computed(() => ((rejection.value || bad.value) && props.state !== 'disabled' && props.state !== 'skeleton' ? 'error' : props.state));
const msg = computed(() => rejection.value ?? props.message ?? (bad.value ? chk.value.message : undefined));
const off = computed(() => st.value === 'disabled');
const onInput = (e) => {
  const raw = e.target.value;
  rejection.value = amountInputRejection(raw, e.inputType, props.rules ?? {});
  if (rejection.value === null) setVal(raw);
  else e.target.value = text.value;
};
const inst = getCurrentInstance();
const setMax = (e) => {
  if (inst && inst.vnode.props && inst.vnode.props.onMax) { emit('max', e); return; }
  const max = props.rules?.balance != null ? amountMax(props.rules) : null;
  if (max != null) { rejection.value = null; setVal(max); }
};
const got = computed(() => props.receive ?? (!rejection.value && chk.value?.ok && props.rules?.fee != null ? `${props.receiveLabel} ${amountFormat(chk.value.receive)}${props.rules.ticker ? ' ' + props.rules.ticker : ''}` : undefined));
const feeOn = computed(() => props.showFee && (props.fee != null || got.value != null));
const describedby = computed(() => [props.description != null && `${id}-d`, feeOn.value && `${id}-f`, st.value === 'error' && msg.value && `${id}-m`].filter(Boolean).join(' ') || undefined);
</script>
<template>
  <div v-if="st === 'skeleton'" class="emcd-input-amount emcd-input-amount--skeleton" aria-busy="true" />
  <div v-else :class="['emcd-input-amount', st === 'error' && 'emcd-input-amount--error', off && 'emcd-input-amount--disabled', st === 'focus' && 'emcd-input-amount--focus']">
    <div class="emcd-input-amount__header">
      <span class="emcd-input-amount__label"><label :for="id" class="emcd-input-amount__label-text">{{ label }}</label>
        <DsTooltip v-if="infoIcon && infoText" :text="infoText" v-slot="{ describedby: tip }"><button type="button" class="emcd-input-amount__info" :aria-label="infoLabel" :aria-describedby="tip" :disabled="off"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button></DsTooltip>
      </span>
      <span v-if="showBalance && balance != null" class="emcd-input-amount__balance"><span class="emcd-input-amount__balance-value">{{ balance }}</span><DsButton type="link" size="s" :label="maxLabel" :disabled="off" @click="setMax" /></span>
    </div>
    <div class="emcd-input-amount__row">
      <div class="emcd-input-amount__amount">
        <input v-bind="$attrs" :id="id" type="text" inputmode="decimal" autocomplete="off" class="emcd-input-amount__value" :value="text" :placeholder="placeholder" :disabled="off"
          :aria-invalid="st === 'error' || undefined" :aria-describedby="describedby" @input="onInput" />
        <span v-if="description != null" :id="`${id}-d`" class="emcd-input-amount__description">{{ description }}</span>
      </div>
      <DsButton v-if="showCurrency && currency != null" type="secondary" size="m" :label="currency" class="emcd-input-amount__currency" :disabled="off" @click="emit('currency', $event)">
        <template v-if="coin" #iconLeft><DsCoin :coin="coin" size="xs" /></template>
        <template #iconRight><DsIcon name="chevron-down" /></template>
      </DsButton>
    </div>
    <div v-if="feeOn" :id="`${id}-f`" class="emcd-input-amount__fee"><span v-if="fee != null" class="emcd-input-amount__fee-text">{{ fee }}</span><span v-if="got != null" class="emcd-input-amount__receive">{{ got }}</span></div>
    <p v-if="st === 'error' && msg" :id="`${id}-m`" class="emcd-input-amount__message" role="alert">{{ msg }}</p>
  </div>
</template>
