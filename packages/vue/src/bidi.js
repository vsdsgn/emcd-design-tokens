import { h, Text } from 'vue';
export const bidiDir = (value) => /\p{L}/u.test(String(value ?? '')) ? 'auto' : 'ltr';
export const bidiSlot = (nodes) => nodes.map(n => n.type === Text ? h('bdi', { dir: bidiDir(n.children) }, n.children) : n);
