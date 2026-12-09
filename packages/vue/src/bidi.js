import { h, Text, Fragment } from 'vue';
export const bidiDir = (value) => /\p{L}/u.test(String(value ?? '')) ? 'auto' : 'ltr';
// Template slot fallbacks arrive inside Fragments (not only as direct Text nodes).
// Recreate only those structural wrappers; authored elements/components own their isolation.
export const bidiSlot = (nodes) => nodes.map(n => {
  if (n.type === Text) return h('bdi', { dir: bidiDir(n.children) }, n.children);
  if (n.type !== Fragment || !Array.isArray(n.children)) return n;
  const fragment = h(Fragment, n.props, bidiSlot(n.children));
  // Scoped slot styles and refs live on the VNode, outside props. Keep those,
  // but let Vue reconcile the new children instead of reusing old block hints.
  fragment.scopeId = n.scopeId;
  fragment.slotScopeIds = n.slotScopeIds;
  fragment.ref = n.ref;
  return fragment;
});
