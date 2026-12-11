const DANGER_DOT = { clipPath: 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)' };
const DANGER_HATCH = { backgroundImage: 'repeating-linear-gradient(135deg, transparent 0 3px, var(--surface-current, var(--surface-level-1)) 3px 4px)' };
const dangerMarkerStyle = (tone, marker) => {
  if (tone !== 'danger') return undefined;
  if (marker === 'dot') return DANGER_DOT;
  if (marker === 'bar') return { ...DANGER_HATCH, width: '5px' };
  return undefined;
};

export { DANGER_HATCH, dangerMarkerStyle };
