<!-- Chart gauge (draft) — полукольцо. type: segments — распределение по 2–5 статусам (segments: [{ tone, label, count, value }], от плохого к хорошему) с итогом в центре (value, caption) и легендой в 2 колонки (showLegend; событие segment по пункту легенды);
     value — одно значение на шкале (percent 0–100, tone, badge, scale — до 4 подписей порогов [min, t1, t2, max]). state: default | empty («—», emptyCaption, в легенде «—») | overload (и само при percent > 100). Контракт: docs/components/chart-gauge.md -->
<script setup>
import { computed } from 'vue';
import DsLegendItem from './DsLegendItem.vue';
import DsBadge from './DsBadge.vue';
import { arcPath, gaugeArcs } from './chart.js';
import { dataNum } from './data.js';
const props = defineProps({
  type: { type: String, default: 'segments' }, // segments | value
  state: { type: String, default: 'default' }, // default | empty | overload (type=value — полная дуга danger; type=segments, ит. 2 — итог text/danger + Badge Danger под подписью, высота та же)
  segments: { type: Array, default: () => [] },
  value: [String, Number],
  caption: String,
  showLegend: { type: Boolean, default: true },
  tone: { type: String, default: 'success' },  // value: success | warning | danger | neutral
  percent: { type: Number, default: 0 },
  badge: String,
  scale: { type: Array, default: () => [] },
  emptyCaption: { type: String, default: 'Нет данных' },
  interactive: Boolean,                         // пункты легенды — кнопки (событие segment)
  label: String,
  overloadLabel: { type: String, default: 'Перегрузка' }, // 08.12: type=value, percent > 100 или state=overload — полная дуга danger + Badge «Перегрузка N %»
});
const over = computed(() => props.type === 'value' && props.state !== 'empty' && (props.state === 'overload' || Number(props.percent) > 100));
const tn = computed(() => (over.value ? 'danger' : props.tone));
const bd = computed(() => (over.value ? props.badge ?? `${props.overloadLabel} ${Number(props.percent) > 100 ? Math.max(101, Math.round(Number(props.percent))) : Math.round(Number(props.percent) || 0)}\u00a0%` : props.badge));
// 08.12 ит. 2 (Figma Type=Segments, State=Overload): percent > 100 или state="overload"; без percent — badge или одно слово
const overSeg = computed(() => props.type !== 'value' && props.state !== 'empty' && (props.state === 'overload' || Number(props.percent) > 100));
const overBadge = computed(() => props.badge ?? (Number(props.percent) > 100 ? `${props.overloadLabel} ${Math.max(101, Math.round(Number(props.percent)))}\u00a0%` : props.overloadLabel));
const emit = defineEmits(['segment']);
const LABEL = { danger: 'Сбой', warning: 'Риск', success: 'Норма', neutral: 'Выкл', info: 'Инфо' };
const empty = computed(() => props.state === 'empty');
const model = computed(() => gaugeArcs(props.segments, empty.value));
const p = computed(() => (empty.value ? 0 : Math.min(100, Math.max(0, Number(props.percent) || 0)) / 100));
const track = arcPath(153, 153, 137, 0, 1);
const vTrack = arcPath(153, 189, 138, 0, 1);
const vArc = computed(() => arcPath(153, 189, 138, 0, Math.min(p.value, 0.9999)));
</script>
<template>
  <div v-if="type === 'value'" role="img" :aria-label="empty ? [label ?? caption, emptyCaption].filter((x) => x != null).join(', ') : label ?? [caption, value, bd].filter((x) => x != null).join(', ')" :class="['emcd-gauge', 'emcd-gauge--value', `emcd-gauge--${tn}`, empty && 'emcd-gauge--empty', over && 'emcd-gauge--overload']">
    <svg class="emcd-gauge__svg" viewBox="0 0 306 217" aria-hidden="true" focusable="false"><path class="emcd-gauge__track" :d="vTrack" /><path v-if="p > 0" class="emcd-gauge__value-arc" :d="vArc" /></svg>
    <span v-if="scale[1] != null" class="emcd-gauge__tick emcd-gauge__tick--t1">{{ scale[1] }}</span><span v-if="scale[2] != null" class="emcd-gauge__tick emcd-gauge__tick--t2">{{ scale[2] }}</span>
    <span class="emcd-gauge__center"><span class="emcd-gauge__number">{{ empty ? '—' : value }}</span><DsBadge v-if="!empty && bd != null" size="s" :tone="tn" :label="bd" /></span>
    <span v-if="scale[0] != null" class="emcd-gauge__tick emcd-gauge__tick--min">{{ scale[0] }}</span><span v-if="scale[3] != null" class="emcd-gauge__tick emcd-gauge__tick--max">{{ scale[3] }}</span>
  </div>
  <div v-else role="group" :aria-label="label ?? caption" :class="['emcd-gauge', empty && 'emcd-gauge--empty', overSeg && 'emcd-gauge--overload']">
    <div class="emcd-gauge__arc">
      <svg class="emcd-gauge__svg" viewBox="0 0 306 161" aria-hidden="true" focusable="false">
        <path v-if="empty || !model.arcs.length" class="emcd-gauge__track emcd-gauge__track--round" :d="track" />
        <path v-for="a in model.arcs" v-else :key="a.key" :class="['emcd-gauge__segment', `emcd-gauge__segment--${a.tone}`]" :d="a.d" />
      </svg>
      <span class="emcd-gauge__center"><span class="emcd-gauge__total">{{ empty ? '—' : value }}</span><span class="emcd-gauge__caption">{{ empty ? emptyCaption : caption }}</span><DsBadge v-if="overSeg" size="s" tone="danger" :label="overBadge" /></span>
    </div>
    <ul v-if="showLegend && segments.length" class="emcd-gauge__legend" :style="{ gridTemplateRows: `repeat(${Math.ceil(segments.length / 2)}, auto)` }">
      <li v-for="(sg, i) in segments" :key="i">
        <DsLegendItem :label="sg.label ?? LABEL[sg.tone] ?? ''" :tone="sg.tone || 'neutral'" :value="empty ? '—' : sg.value ?? (dataNum(sg.count) == null ? '—' : String(model.counts[i]))" show-value :interactive="interactive" @click="interactive && emit('segment', sg)" />
      </li>
    </ul>
  </div>
</template>
