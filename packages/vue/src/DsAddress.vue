<!-- Address — адрес кошелька или хэш с копированием и QR (08.12, GOAL-7 Q2 — первый код набора). format: short — 6 + «•••» + 6 (усечение только серединой; полный адрес — читалке) | full — целиком, моноширинным
     (шаг проверки перед отправкой: без предела строк, E-496). state: default | copied | warning | error — без state считается сам: copied — 2 с после «Копировать»;
     network (+ networkLabel) — выбранная сеть: адрес другой сети — Warning, текст называет обе; verify(address, family) → false — Error «контрольная сумма не сошлась».
     message — свой текст; событие copy(address) (без обработчика — буфер обмена: copyToClipboard), qr. Проверка — addressCheck (data.js): контрольную сумму считает продукт. Контракт: docs/components/address.md -->
<script setup>
import { computed, ref, onBeforeUnmount } from 'vue';
import DsIconButton from './DsIconButton.vue';
import DsIcon from './DsIcon.vue';
import { addressShort, addressCheck } from './data.js';
const props = defineProps({
  format: { type: String, default: 'short' },   // short | full
  state: { type: String, default: undefined },  // default | copied | warning | error; без него — по копированию и проверке
  address: String,
  label: String,
  showQR: { type: Boolean, default: true },
  copyLabel: { type: String, default: 'Копировать адрес' },
  qrLabel: { type: String, default: 'Показать QR-код' },
  copiedText: { type: String, default: 'Адрес скопирован' },
  copyFailedText: { type: String, default: 'Не удалось скопировать' },
  message: String,
  network: String,
  networkLabel: String,
  verify: Function,
  texts: Object, // 08.12 (E-570): словарь текстов проверки от продукта (ключи DATA_TEXTS.address); без него — нейтральные тексты ядра
  copyToClipboard: { type: Boolean, default: true }, // false — копирует продукт по событию copy
  onCopy: Function, // слушатель @copy(address, event): его результат (false / отклонённый Promise) — неудача копирования, когда copyToClipboard=false
});
const emit = defineEmits(['qr']);
const copied = ref(false); // false | true | 'failed'
let tm = null;
onBeforeUnmount(() => clearTimeout(tm));
const full = computed(() => String(props.address ?? ''));
const chk = computed(() => (props.network != null || props.verify ? addressCheck(full.value, { network: props.network, networkLabel: props.networkLabel, verify: props.verify, texts: props.texts }) : null));
const alert = computed(() => (props.state === 'warning' || props.state === 'error' ? props.state : props.state == null && chk.value && chk.value.state !== 'default' ? chk.value.state : null));
const msg = computed(() => props.message ?? (chk.value ? chk.value.message : ''));
const isCopied = computed(() => props.state === 'copied' || (props.state == null && copied.value === true));
const isFailed = computed(() => props.state == null && copied.value === 'failed');
// «Скопирован» — только после успеха: нет буфера обмена или запись отклонена — «Не удалось скопировать» (E-548).
// copyToClipboard=false — копирует продукт в слушателе @copy: вернул false или отклонённый Promise — неудача (как onCopy в React).
const copy = (e) => {
  const show = (v) => { copied.value = v; clearTimeout(tm); tm = setTimeout(() => { copied.value = false; }, 2000); };
  const ok = () => show(true); const fail = () => show('failed');
  try {
    const r = props.onCopy ? props.onCopy(full.value, e) : undefined;
    if (props.copyToClipboard) {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(full.value).then(ok, fail);
      else fail();
    } else if (!props.onCopy) fail();
    else if (r && typeof r.then === 'function') r.then((v) => (v === false ? fail() : ok()), fail);
    else if (r === false) fail(); else ok();
  } catch (err) { fail(); }
};
</script>
<template>
  <div :class="['emcd-address', format === 'full' && 'emcd-address--full', alert && `emcd-address--${alert}`]">
    <span v-if="isCopied" class="emcd-address__status" role="status">{{ copiedText }}</span>
    <span v-else-if="isFailed" class="emcd-address__status emcd-address__status--failed" role="alert">{{ copyFailedText }}</span>
    <span v-else-if="label != null" class="emcd-address__label">{{ label }}</span>
    <div class="emcd-address__row">
      <span v-if="format === 'full'" class="emcd-address__value">{{ full }}</span>
      <span v-else class="emcd-address__value"><span aria-hidden="true">{{ addressShort(full) }}</span><span class="emcd-sr-only">{{ full }}</span></span>
      <DsIconButton type="tertiary" size="s" :label="copyLabel" class="emcd-address__copy" @click="copy"><DsIcon :name="isCopied ? 'check' : 'copy'" /></DsIconButton>
      <DsIconButton v-if="showQR" type="tertiary" size="s" :label="qrLabel" class="emcd-address__qr" @click="emit('qr', $event)"><DsIcon name="qr-scan" /></DsIconButton>
    </div>
    <p v-if="alert && msg" class="emcd-address__message" :role="alert === 'error' ? 'alert' : 'status'">
      <span class="emcd-address__message-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle v-if="alert === 'error'" cx="12" cy="12" r="9"/><path :d="alert === 'error' ? 'M12 8v4.5M12 16h.01' : 'M10.3 4.2L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0zM12 10v4M12 17h.01'"/></svg></span>
      <span class="emcd-address__message-text">{{ msg }}</span>
    </p>
  </div>
</template>
