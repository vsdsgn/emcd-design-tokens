<!-- Status bar — полоса статусов парка (draft; 02.12 — 1:1 как в Мониторинге: подпись Label/MD, дорожка 16, легенда Marker Bar M + Label/SM + число Body/SM): caption, segments [{ tone, label, value, count }] — порядок Danger → Warning → Success → Neutral, ширина — доля count. Контракт: docs/components/status-bar.md -->
<script setup>
import { computed } from 'vue';
import DsLegendSwatch from './DsLegendSwatch.vue';
import { dataNum } from './data.js';
import { DANGER_HATCH } from './status-visual.js';
const props = defineProps({
  caption: String,
  showCaption: { type: Boolean, default: true },
  showLegend: { type: Boolean, default: true },
  segments: { type: Array, default: () => [] },
  state: { type: String, default: 'default' }, // 08.12: default | no-data (пустая дорожка и «Нет данных», без легенды) | stale (дорожка приглушена, у подписи часы и давность)
  updated: String,
  noDataText: { type: String, default: 'Нет данных' },
});
const ORDER = ['danger', 'warning', 'success', 'neutral'];
const segs = computed(() => props.segments.filter(Boolean).slice().sort((a, b) => ORDER.indexOf(a.tone) - ORDER.indexOf(b.tone)));
const total = computed(() => segs.value.reduce((a, x) => a + (Number(x.count) || 0), 0));
// 08.12 (решение 1, E-499; E-158 пересмотрена): известный ноль — «0» (сегмента в дорожке нет), count не задан — «—» (нет данных)
const shown = (x) => x.value ?? (dataNum(x.count) == null ? '—' : x.count);
const noData = computed(() => props.state === 'no-data');
const stale = computed(() => props.state === 'stale');
const summary = computed(() => (noData.value ? props.noDataText : segs.value.map((x) => `${x.label} ${shown(x)}`).join(', ') + (stale.value && props.updated ? `, устарело: ${props.updated}` : '')));
</script>
<template>
  <div :class="['emcd-status-bar', noData && 'emcd-status-bar--no-data', stale && 'emcd-status-bar--stale']">
    <p v-if="showCaption && caption" class="emcd-status-bar__caption"><span v-if="stale && updated" class="emcd-status-bar__caption-text">{{ caption }}</span><template v-else>{{ caption }}</template><span v-if="stale && updated" class="emcd-data-age"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg><span class="emcd-sr-only">Данные устарели, обновлено </span><span class="emcd-data-age__text">{{ updated }}</span></span></p>
    <div class="emcd-status-bar__track" role="img" :aria-label="(caption ? caption + ': ' : '') + summary">
      <span v-for="(x, i) in noData ? [] : segs.filter((s) => Number(s.count) > 0)" :key="i"
        :class="['emcd-status-bar__segment', `emcd-status-bar__segment--${x.tone}`]"
        :title="typeof x.label === 'string' ? `${x.label} ${shown(x)}` : undefined"
        :style="[{ flexGrow: total ? Number(x.count) / total : 1 }, x.tone === 'danger' ? DANGER_HATCH : undefined]" />
    </div>
    <!-- No data (ит. 2, E-543): высота = Default — «Нет данных» на месте легенды, легенда — невидимая подложка -->
    <div v-if="noData && showLegend && segs.length" class="emcd-status-bar__foot">
      <p class="emcd-status-bar__no-data" aria-hidden="true">{{ noDataText }}</p>
      <ul class="emcd-status-bar__legend emcd-status-bar__legend--ghost" aria-hidden="true">
        <li v-for="(x, i) in segs" :key="i" class="emcd-status-bar__item"><DsLegendSwatch marker="bar" :tone="x.tone" size="m" /><span class="emcd-status-bar__label">{{ x.label }}</span><span class="emcd-status-bar__value">—</span></li>
      </ul>
    </div>
    <p v-else-if="noData" class="emcd-status-bar__no-data" aria-hidden="true">{{ noDataText }}</p>
    <ul v-if="showLegend && !noData" class="emcd-status-bar__legend" aria-hidden="true">
      <li v-for="(x, i) in segs" :key="i" class="emcd-status-bar__item"><DsLegendSwatch marker="bar" :tone="x.tone" size="m" /><span class="emcd-status-bar__label" :title="typeof x.label === 'string' ? x.label : undefined">{{ x.label }}</span><span class="emcd-status-bar__value">{{ shown(x) }}</span></li>
    </ul>
  </div>
</template>
