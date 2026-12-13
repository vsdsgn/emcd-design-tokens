<script setup>
import { CHART_FILL_TEXTURES } from './chart.js';

defineProps({
  id: { type: String, required: true },
  series: { type: Number, required: true },
  transform: String,
});
</script>

<template>
  <pattern :id="id" patternUnits="userSpaceOnUse" width="8" height="8" :patternTransform="transform">
    <rect width="8" height="8" fill="var(--c)" />
    <path :d="CHART_FILL_TEXTURES[series]" fill="none" stroke="var(--surface-current, var(--surface-level-1))"
      stroke-width="1" vector-effect="non-scaling-stroke" />
  </pattern>
</template>
