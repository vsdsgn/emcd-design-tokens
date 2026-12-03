<!-- Authorization widget (draft, виджет; Figma «Authorization widget», 03.12 — оси Container × Step × Switch × State, 1:1 по составу продуктов). Прежний API работает как раньше
     (v-model:type — sign-in | registration | reset-password, defaultType, showExternalLogin, v-model:phone / password / confirm / email, события submit(type), external-login,
     forgot, back, resend); новое только добавлено (L-081): container — card | panel | screen | bare; v-model:step — welcome | sign-in | registration | activation | reset-request |
     new-password | code (defaultStep); switch — tabs | link | none; state — default | error (+ error: общий текст над кнопкой); providers — [{ id, label }] или 'divider'
     (событие provider(id)); showProviders, showForgot, showPromoCode, showLegalNote (+ legalNote), showSupportLink, showOrgId, showPaste, showResend; v-model:code, v-model:orgId,
     v-model:nickname; события promo-code, paste, close, switch. Контракт: см. React AuthorizationWidget. -->
<script setup>
import { computed, ref } from 'vue';
import DsSegmented from './DsSegmented.vue';
import DsInput from './DsInput.vue';
import DsPasswordField from './DsPasswordField.vue';
import DsButton from './DsButton.vue';
import DsDivider from './DsDivider.vue';
import DsIconButton from './DsIconButton.vue';
import DsIcon from './DsIcon.vue';
const props = defineProps({
  container: { type: String, default: 'card' },
  defaultStep: { type: String, default: undefined },
  switch: { type: String, default: 'tabs' },
  state: { type: String, default: 'default' },
  error: String,
  defaultType: { type: String, default: 'sign-in' },
  showProviders: { type: Boolean, default: undefined },
  showExternalLogin: { type: Boolean, default: true },
  providers: Array,
  providersDivider: { type: String, default: 'или' },
  showForgot: { type: Boolean, default: true },
  showPromoCode: { type: Boolean, default: true },
  promoLabel: { type: String, default: 'Есть промокод?' },
  showLegalNote: { type: Boolean, default: true },
  legalNote: String,
  showSupportLink: { type: Boolean, default: true },
  supportNote: { type: String, default: 'Чтобы зарегистрироваться или восстановить пароль, напишите в поддержку' },
  showOrgId: { type: Boolean, default: true },
  identifier: String,
  showPaste: { type: Boolean, default: true },
  pasteLabel: { type: String, default: 'Вставить код' },
  codeLength: { type: Number, default: 6 },
  closeLabel: { type: String, default: 'Закрыть' },
  switchText: String,
  switchLinkLabel: String,
  showResend: Boolean,
  submitLabel: String,
  signInLabel: { type: String, default: 'Вход' },
  registrationLabel: { type: String, default: 'Регистрация' },
  tabsLabel: { type: String, default: 'Вход или регистрация' },
  phonePlaceholder: { type: String, default: 'Ваш номер телефона' },
  passwordPlaceholder: { type: String, default: 'Пароль' },
  confirmPlaceholder: { type: String, default: 'Подтверждение пароля' },
  emailPlaceholder: { type: String, default: 'Электронная почта' },
  requirements: Array,
  dividerLabel: { type: String, default: 'Или' },
  externalLabel: { type: String, default: 'Продолжить через Госуслуги' },
  forgotLabel: { type: String, default: 'Забыли пароль?' },
  title: { type: String, default: 'Восстановление пароля' },
  description: { type: String, default: 'Введите ваш адрес почты, на который мы отправим ссылку для сброса пароля' },
  backLabel: { type: String, default: 'Назад' },
  resendLabel: { type: String, default: 'Отправить письмо снова' },
});
const TITLE = { welcome: 'Привет, майнер', 'sign-in': 'Войти в аккаунт', registration: 'Создание аккаунта', activation: 'Активация аккаунта', 'reset-request': 'Восстановление пароля', 'new-password': 'Введите новый пароль', code: 'Введите код из Google Authenticator' };
const DESC = { welcome: 'Создай аккаунт или авторизуйся', activation: 'Проверьте данные и придумайте пароль для входа', 'reset-request': 'Введите ваш адрес почты, на который мы отправим ссылку для сброса пароля', code: 'Чтобы войти в систему' };
const SUBMIT = { 'sign-in': 'Войти', registration: 'Создать аккаунт', activation: 'Продолжить', 'reset-request': 'Сбросить пароль', 'new-password': 'Изменить пароль', code: 'Подтвердить' };
const model = defineModel('type', { type: String, default: undefined });
const stepModel = defineModel('step', { type: String, default: undefined });
const phone = defineModel('phone', { type: String, default: '' });
const password = defineModel('password', { type: String, default: '' });
const confirm = defineModel('confirm', { type: String, default: '' });
const email = defineModel('email', { type: String, default: '' });
const code = defineModel('code', { type: String, default: '' });
const orgId = defineModel('orgId', { type: String, default: '' });
const nickname = defineModel('nickname', { type: String, default: '' });
const emit = defineEmits(['submit', 'external-login', 'forgot', 'back', 'resend', 'provider', 'promo-code', 'paste', 'close', 'switch']);
const legacyApi = computed(() => stepModel.value === undefined && props.defaultStep === undefined);
const inner = ref(props.defaultStep ?? props.defaultType);
const raw = computed(() => (stepModel.value !== undefined ? stepModel.value : model.value !== undefined ? model.value : inner.value));
const cur = computed(() => (raw.value === 'reset-password' ? 'reset-request' : raw.value));
const go = (v) => { const old = v === 'reset-request' ? 'reset-password' : v; inner.value = legacyApi.value ? old : v; model.value = old; if (!legacyApi.value) stepModel.value = v; };
const card = computed(() => props.container === 'card');
const panel = computed(() => props.container === 'panel'); // 03.12: подписи полей над полем (Web App)
const reset = computed(() => cur.value === 'reset-request');
const reg = computed(() => cur.value === 'registration');
const entry = computed(() => cur.value === 'sign-in' || reg.value);
const sw = computed(() => (entry.value ? props.switch : 'none'));
const b2b = computed(() => card.value && cur.value === 'sign-in' && sw.value === 'none');
const legacy = computed(() => card.value && entry.value && sw.value === 'tabs');
const provOn = computed(() => (props.showProviders ?? props.showExternalLogin) && (entry.value || cur.value === 'welcome') && !b2b.value);
const idKind = computed(() => props.identifier ?? (legacy.value ? 'phone' : 'email'));
const submit = computed(() => props.submitLabel ?? SUBMIT[cur.value]);
// прежние умолчания title / description / resendLabel — тексты сброса; на других шагах вместо них тексты шага (L-081: умолчания props не меняем)
const OLD = { title: 'Восстановление пароля', description: 'Введите ваш адрес почты, на который мы отправим ссылку для сброса пароля', resend: 'Отправить письмо снова' };
const titleText = computed(() => (props.title !== OLD.title ? props.title : TITLE[cur.value]));
const descText = computed(() => (props.description !== OLD.description ? props.description : DESC[cur.value]));
const resendText = computed(() => (props.resendLabel !== OLD.resend ? props.resendLabel : (cur.value === 'code' ? 'Запросить код повторно' : OLD.resend)));
const onBack = (e) => { emit('back', e); if (reset.value) go('sign-in'); };
const onSwitch = (e) => { emit('switch', e); go(reg.value ? 'sign-in' : 'registration'); };
const showTitle = computed(() => cur.value === 'welcome' || !(entry.value && (sw.value === 'tabs' || b2b.value)));
const showBack = computed(() => reset.value || cur.value === 'new-password' || (cur.value === 'code' && props.container === 'screen'));
const showClose = computed(() => cur.value === 'code' && card.value);
const showForgotBtn = computed(() => cur.value === 'sign-in' && !b2b.value && props.showForgot);
const showPromo = computed(() => reg.value && !card.value && props.showPromoCode);
const legal = computed(() => ((cur.value === 'welcome' || reg.value) && props.showLegalNote ? (props.legalNote ?? (card.value ? null : (cur.value === 'welcome' ? 'При создании аккаунта ты соглашаешься с условиями использования' : 'При создании аккаунта вы соглашаетесь с условиями использования, условиями оказания услуг и порядком начисления вознаграждения'))) : null));
const support = computed(() => (b2b.value && props.showSupportLink ? props.supportNote : null));
const items = computed(() => [{ value: 'sign-in', label: props.signInLabel }, { value: 'registration', label: props.registrationLabel }]);
const tab = computed({ get: () => (reg.value ? 'registration' : 'sign-in'), set: (v) => go(v) });
const reqProps = computed(() => (props.requirements ? { requirements: props.requirements } : {}));
const forgot = (e) => { emit('forgot', e); go('reset-request'); };
const onSubmit = () => emit('submit', raw.value);
// прежний сброс (v-model:type / defaultType): без data-step — прежние зазоры и Heading/XL (NM-09)
const keepOld = computed(() => card.value && reset.value && legacyApi.value);
</script>
<template>
  <form v-if="legacy" :class="['emcd-auth', 'emcd-auth--card']" :data-state="state" novalidate @submit.prevent="onSubmit">
    <div class="emcd-auth__form">
      <DsSegmented v-model="tab" size="l" block :label="tabsLabel" :items="items" />
      <div class="emcd-auth__fields">
        <DsInput v-if="idKind === 'phone'" v-model="phone" size="l" type="tel" autocomplete="tel" :placeholder="phonePlaceholder" :aria-label="phonePlaceholder" />
        <DsInput v-else v-model="email" size="l" :type="idKind === 'email' ? 'email' : 'text'" autocomplete="email" :placeholder="emailPlaceholder" :aria-label="emailPlaceholder" />
        <DsPasswordField v-model="password" size="l" label="" :aria-label="passwordPlaceholder" :placeholder="passwordPlaceholder" :show-requirements="reg" v-bind="reqProps" />
        <DsPasswordField v-if="reg" v-model="confirm" size="l" label="" :aria-label="confirmPlaceholder" :placeholder="confirmPlaceholder" :show-requirements="false" autocomplete="new-password" />
      </div>
    </div>
    <p v-if="state === 'error' && error" class="emcd-auth__error" role="alert">{{ error }}</p>
    <div class="emcd-auth__actions">
      <DsButton type="primary" size="l" html-type="submit" :label="submit" class="emcd-btn--xl emcd-auth__wide" />
      <div v-if="provOn" class="emcd-auth__alt">
        <template v-if="providers">
          <template v-for="(p, i) in providers" :key="i">
            <DsDivider v-if="p === 'divider'" label :label-text="providersDivider" />
            <DsButton v-else type="tertiary" size="l" :label="p.label" class="emcd-btn--xl emcd-auth__wide" @click="emit('provider', p.id ?? i, $event)" />
          </template>
        </template>
        <template v-else>
          <DsDivider label :label-text="dividerLabel" />
          <DsButton type="tertiary" size="l" :label="externalLabel" class="emcd-btn--xl emcd-auth__wide" @click="emit('external-login', $event)" />
        </template>
      </div>
      <DsButton v-if="showForgotBtn" type="link" size="l" class="emcd-btn--xl" :label="forgotLabel" @click="forgot($event)" />
    </div>
    <p v-if="legal" class="emcd-auth__legal">{{ legal }}</p>
  </form>
  <form v-else :class="['emcd-auth', 'emcd-auth--' + container, reset && 'emcd-auth--reset']" :data-step="keepOld ? undefined : cur" :data-state="state" novalidate @submit.prevent="onSubmit">
    <div v-if="showBack || showClose" class="emcd-auth__nav">
      <DsIconButton v-if="showBack" type="tertiary" size="m" :label="backLabel" class="emcd-auth__back" @click="onBack"><DsIcon name="chevron-left" /></DsIconButton>
      <DsIconButton v-if="showClose" type="tertiary" size="m" :label="closeLabel" class="emcd-auth__close" @click="emit('close', $event)"><DsIcon name="close" /></DsIconButton>
    </div>
    <div class="emcd-auth__header">
      <DsSegmented v-if="entry && sw === 'tabs'" v-model="tab" size="l" block :label="tabsLabel" :items="items" />
      <h2 v-if="showTitle" class="emcd-auth__title">{{ titleText }}</h2>
      <p v-if="showTitle && descText && !entry" class="emcd-auth__desc">{{ descText }}</p>
      <p v-if="sw === 'link'" class="emcd-auth__switch">
        <span class="emcd-auth__switch-text">{{ switchText ?? (reg ? 'Уже есть аккаунт?' : 'Еще нет аккаунта?') }}</span>
        <DsButton type="link" size="m" :label="switchLinkLabel ?? (reg ? 'Войти' : (container === 'screen' ? 'Создать' : 'Создайте'))" @click="onSwitch" />
      </p>
    </div>
    <div v-if="cur !== 'welcome'" class="emcd-auth__fields">
      <DsInput v-if="(b2b || cur === 'activation') && showOrgId" v-model="orgId" size="l" label="ID организации" hint="Понадобится для входа, если у вас несколько организаций" />
      <template v-if="entry || cur === 'activation' || reset">
        <DsInput v-if="idKind === 'phone'" v-model="phone" size="l" type="tel" autocomplete="tel" :placeholder="phonePlaceholder" v-bind="panel ? { label: 'Телефон', labelPosition: 'above' } : { 'aria-label': phonePlaceholder }" />
        <DsInput v-else v-model="email" size="l" :type="idKind === 'email' ? 'email' : 'text'" autocomplete="email" :placeholder="emailPlaceholder" v-bind="panel ? { label: 'Email', labelPosition: 'above' } : { 'aria-label': emailPlaceholder }" />
      </template>
      <DsInput v-if="cur === 'activation'" v-model="nickname" size="l" label="Никнейм сотрудника" />
      <DsPasswordField v-if="entry || cur === 'activation' || cur === 'new-password'" v-model="password" size="l" :label="panel ? 'Пароль' : ''" :aria-label="panel ? undefined : passwordPlaceholder" :placeholder="passwordPlaceholder" :show-requirements="reg || cur === 'new-password'" v-bind="reqProps" />
      <DsPasswordField v-if="(reg && card) || cur === 'activation' || cur === 'new-password'" v-model="confirm" size="l" :label="panel ? 'Повторите пароль' : ''" :aria-label="panel ? undefined : confirmPlaceholder" :placeholder="confirmPlaceholder" :show-requirements="false" autocomplete="new-password" />
      <input v-if="cur === 'code'" v-model="code" class="emcd-auth__code" inputmode="numeric" autocomplete="one-time-code" :maxlength="codeLength" :size="codeLength" :aria-label="titleText" :aria-invalid="state === 'error' || undefined" />
      <div v-if="(!card && showForgotBtn) || showPromo || (cur === 'code' && showPaste)" class="emcd-auth__links">
        <DsButton v-if="!card && showForgotBtn" type="link" size="l" class="emcd-btn--xl" :label="forgotLabel" @click="forgot($event)" />
        <DsButton v-if="showPromo" type="link" size="m" :label="promoLabel" @click="emit('promo-code', $event)" />
        <DsButton v-if="cur === 'code' && showPaste" type="link" size="m" :label="pasteLabel" @click="emit('paste', $event)" />
      </div>
    </div>
    <p v-if="state === 'error' && error" class="emcd-auth__error" role="alert">{{ error }}</p>
    <div v-if="cur !== 'welcome'" class="emcd-auth__actions">
      <DsButton type="primary" size="l" html-type="submit" :label="submit" class="emcd-btn--xl emcd-auth__wide" />
      <DsButton v-if="card && showForgotBtn" type="link" size="l" class="emcd-btn--xl" :label="forgotLabel" @click="forgot($event)" />
      <DsButton v-if="(reset || cur === 'code') && showResend" type="link" size="l" class="emcd-btn--xl" :label="resendText" @click="emit('resend', $event)" />
    </div>
    <div v-if="provOn" class="emcd-auth__providers">
      <template v-if="providers">
        <template v-for="(p, i) in providers" :key="i">
          <DsDivider v-if="p === 'divider'" label :label-text="providersDivider" />
          <DsButton v-else :type="container === 'screen' ? 'secondary' : 'tertiary'" size="l" :label="p.label" class="emcd-btn--xl emcd-auth__wide" @click="emit('provider', p.id ?? i, $event)" />
        </template>
      </template>
      <template v-else>
        <DsDivider label :label-text="dividerLabel" />
        <DsButton type="tertiary" size="l" :label="externalLabel" class="emcd-btn--xl emcd-auth__wide" @click="emit('external-login', $event)" />
      </template>
    </div>
    <div v-if="legal || support" class="emcd-auth__footer">
      <p v-if="legal" class="emcd-auth__legal">{{ legal }}</p>
      <p v-if="support" class="emcd-auth__support">{{ support }}</p>
    </div>
  </form>
</template>
