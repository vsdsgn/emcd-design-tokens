<!-- Table — таблица Web (паттерн, не набор Figma): шапка DsTableHeaderCell + строки DsTableRow. columns: [{ key, label, align, sortable, width }]; rows: [{ id, selected, …значения по key }];
     ячейка — слот `cell-<key>` ({ row }) или значение row[key]. v-model:sort — { key, dir } (данные сортирует продукт); событие row-click(row) — строки открывают детали; skeletonRows — строки-скелетоны. -->
<script setup>
import { ref, computed } from 'vue';
import DsButton from './DsButton.vue';
import DsTableHeaderCell from './DsTableHeaderCell.vue';
import DsTableRow from './DsTableRow.vue';
import DsTableCell from './DsTableCell.vue';
const props = defineProps({
  pageSize: { type: Number, default: 0 },
  page: Number,
  defaultPage: { type: Number, default: 1 },
  minWidth: [Number, String],
  previousLabel: { type: String, default: 'Предыдущая страница' },
  nextLabel: { type: String, default: 'Следующая страница' },
  paginationLabel: { type: String, default: 'Страницы таблицы' },
  columns: { type: Array, default: () => [] },
  rows: { type: Array, default: () => [] },
  density: { type: String, default: 'compact' },
  sort: { type: Object, default: undefined },
  label: String,
  caption: String,
  interactive: Boolean,
  skeletonRows: { type: Number, default: 0 },
});
const emit = defineEmits(['update:sort', 'update:page', 'row-click']);
const inner = ref(null);
const innerPage = ref(props.defaultPage);
const limit = computed(() => Number.isFinite(props.pageSize) && props.pageSize >= 1 ? Math.floor(props.pageSize) : 0);
const pages = computed(() => limit.value ? Math.max(1, Math.ceil(props.rows.length / limit.value)) : 1);
const current = computed(() => Math.min(pages.value, Math.max(1, Math.floor(Number(props.page ?? innerPage.value) || 1))));
const start = computed(() => limit.value ? (current.value - 1) * limit.value : 0);
const visible = computed(() => limit.value ? props.rows.slice(start.value, start.value + limit.value) : props.rows);
const setPage = (page) => { innerPage.value = page; emit('update:page', page); };
const cur = computed(() => props.sort ?? inner.value);
const setSort = (key, dir) => { inner.value = { key, dir }; emit('update:sort', { key, dir }); };
</script>
<template>
  <div class="emcd-table-wrap">
    <div class="emcd-table-scroll" :tabindex="minWidth != null ? 0 : undefined" :role="minWidth != null ? 'region' : undefined" :aria-label="minWidth != null ? label || caption || 'Таблица' : undefined">
    <table :style="minWidth != null ? { minWidth: typeof minWidth === 'number' ? minWidth + 'px' : minWidth } : undefined" class="emcd-table" :aria-label="caption ? undefined : label">
      <caption v-if="caption" class="emcd-table__caption">{{ caption }}</caption>
      <colgroup v-if="columns.length"><col v-for="(c, i) in columns" :key="c.key ?? i" :style="c.width != null ? { width: typeof c.width === 'number' ? c.width + 'px' : c.width } : undefined" /></colgroup>
      <thead v-if="columns.length">
        <tr class="emcd-table__head">
          <DsTableHeaderCell v-for="(c, i) in columns" :key="c.key ?? i" :label="c.label" :align="c.align" :sortable="!!c.sortable"
            v-bind="c.th || {}" :sort="c.sortable ? (cur && cur.key === c.key ? cur.dir : 'none') : undefined" @update:sort="setSort(c.key, $event)" />
        </tr>
      </thead>
      <tbody>
        <template v-if="columns.length">
          <DsTableRow v-for="(r, ri) in visible" :key="r.id ?? (start + ri)" :density="density" :selected="!!r.selected" :interactive="interactive" @click="emit('row-click', r, $event)">
            <template v-for="(c, ci) in columns" :key="c.key ?? ci">
              <DsTableCell v-if="c.textDetails && c.align !== 'end' && typeof r[c.key] === 'string' && !$slots[`cell-${c.key}`]" :align="c.align" :primary="r[c.key]" :text-details="c.textDetails" />
              <DsTableCell v-else :align="c.align"><slot :name="`cell-${c.key}`" :row="r">{{ r[c.key] }}</slot></DsTableCell>
            </template>
          </DsTableRow>
        </template>
        <slot v-else />
        <DsTableRow v-for="i in skeletonRows" :key="'sk' + i" :density="density"><DsTableCell v-for="(c, ci) in columns" :key="ci" :align="c.align" skeleton /></DsTableRow>
      </tbody>
    </table></div>
    <nav v-if="limit > 0" class="emcd-table__pagination" :aria-label="paginationLabel">
      <DsButton type="secondary" size="s" :label="previousLabel" :disabled="current <= 1" @click="setPage(current - 1)" />
      <span role="status" aria-live="polite"><bdi dir="ltr">{{ current }} / {{ pages }}</bdi></span>
      <DsButton type="secondary" size="s" :label="nextLabel" :disabled="current >= pages" @click="setPage(current + 1)" />
    </nav>
  </div>
</template>
