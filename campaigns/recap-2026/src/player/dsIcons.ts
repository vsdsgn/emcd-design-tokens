// EMCD DS 2.0 icons (Lucide frame, 20 px, stroke 1.5): copied from icons/svg/*.svg in this repo.
// pause and chevrons-right are not in the DS set yet: drawn on the same grid and stroke (docs/OPEN-QUESTIONS.md).
const svg = (d: string) => `<svg class="ds-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="${d}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
export const DS_ICON = {
  close: svg('M15 5L5 15M5 5L15 15'),
  chevronLeft: svg('M12.5 15L7.5 10L12.5 5'),
  arrowRight: svg('M4.16666 10H15.8333M10 15.8333L15.8333 10L10 4.16667'),
  play: svg('M5.83 3.33L15.83 10L5.83 16.67Z'),
  pause: svg('M7.5 4.17V15.83M12.5 4.17V15.83'),
  chevronsRight: svg('M5.83 14.17L10 10L5.83 5.83M10.83 14.17L15 10L10.83 5.83'),
};
