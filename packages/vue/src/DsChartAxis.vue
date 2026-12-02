<!-- Chart axis (draft) — подписи осей рядом с Chart plot: position left (Y, по правому краю) | right (вторая Y, по левому краю) | bottom (X, по краям и равномерно).
     labels — сверху вниз (Y) или слева направо (X); подпись Y центрирована на линии сетки; height — высота оси Y (как у Chart plot, 140). Декоративна (aria-hidden). Контракт: docs/components/chart-axis.md -->
<script setup>
defineProps({
  position: { type: String, default: 'left' },
  labels: { type: Array, default: () => [] },
  height: { type: [Number, String], default: 140 },
});
</script>
<template>
  <div aria-hidden="true" :class="['emcd-chart-axis', `emcd-chart-axis--${position}`]" :style="position !== 'bottom' ? { height: typeof height === 'number' ? height + 'px' : height } : undefined">
    <span v-for="(t, i) in labels" :key="i" class="emcd-chart-axis__label" :style="position !== 'bottom' ? { top: (labels.length > 1 ? (i / (labels.length - 1)) * 100 : 50) + '%' } : undefined">{{ t }}</span>
  </div>
</template>
