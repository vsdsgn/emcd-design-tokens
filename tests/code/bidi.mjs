#!/usr/bin/env node
// Mounted Vue regression: slot Fragment isolation must survive updates and keyed moves.
// Run: cd tests/code && node bidi.mjs [--root /path/to/repo]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const rootArg = process.argv.indexOf('--root');
const ROOT = rootArg >= 0 ? path.resolve(process.argv[rootArg + 1]) : path.resolve(HERE, '../..');
const OUT = fs.mkdtempSync(path.join(HERE, '.out-bidi-'));
const dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true });
const { window } = dom;
// Vue runtime-dom must be imported after the document exists, as in dom.mjs/q2.mjs.
for (const name of ['window', 'document', 'navigator', 'Node', 'Element', 'HTMLElement', 'SVGElement', 'Event', 'MouseEvent']) {
  Object.defineProperty(globalThis, name, { value: name === 'window' ? window : window[name], configurable: true, writable: true });
}

const failures = [];
let passed = 0;
const check = (name, ok) => { if (ok) passed++; else failures.push(name); };
const apps = [];
try {
  // Reuse the dependency-resolution pattern of the existing SSR/DOM harnesses.
  fs.copyFileSync(path.join(ROOT, 'packages/vue/src/bidi.js'), path.join(OUT, 'bidi.mjs'));
  const vue = await import('vue');
  const { compile } = await import('@vue/compiler-dom');
  const { bidiSlot } = await import(pathToFileURL(path.join(OUT, 'bidi.mjs')).href);
  const { h, ref, createApp, nextTick, Fragment, createTextVNode, onMounted, onUnmounted } = vue;
  const warnings = [];
  const mount = (component) => {
    const host = document.createElement('div'); document.body.appendChild(host);
    const app = createApp(component); app.config.warnHandler = message => warnings.push(message);
    apps.push(app); app.mount(host); return host;
  };

  const mounted = { a: 0, b: 0 }, unmounted = { a: 0, b: 0 };
  const StatefulChild = {
    props: ['id'],
    setup(props) {
      const count = ref(0);
      onMounted(() => mounted[props.id]++);
      onUnmounted(() => unmounted[props.id]++);
      return () => h('button', { 'data-counter': props.id, onClick: () => count.value++ }, String(count.value));
    },
  };
  const SlotBoundary = {
    setup(_, { slots }) { return () => h('div', { 'data-slot-boundary': '' }, bidiSlot(slots.default?.() || [])); },
  };
  const entries = ref([
    { id: 'a', value: '38 / 40', note: 'authored A' },
    { id: 'b', value: '1 / 2', note: 'authored B' },
  ]);
  // Use compiler-produced slot/VNode block metadata rather than a hand-written
  // reconstruction of the helper's recursion. v-for supplies keyed Fragments.
  const template = `<SlotBoundary><template v-for="entry in entries" :key="entry.id">{{ entry.value }}<StatefulChild :id="entry.id"/><span :data-authored="entry.id" dir="auto">{{ entry.note }}</span></template></SlotBoundary>`;
  // This harness installs a compiled render function directly, without Vue's
  // runtime-compiler proxy setup. Explicit _ctx references avoid with(_ctx)
  // looking up compiler locals on the component and emitting fixture warnings.
  const render = new Function('Vue', compile(template, { mode: 'function', prefixIdentifiers: true }).code)(vue);
  const host = mount({ components: { SlotBoundary, StatefulChild }, setup: () => ({ entries }), render });
  await nextTick();
  const isolated = () => [...host.querySelectorAll('bdi')].map(e => e.textContent.trim());
  check('nested compiled slot text is isolated', isolated().includes('38 / 40') && isolated().includes('1 / 2'));
  check('numeric isolation keeps ltr', [...host.querySelectorAll('bdi')].filter(e => /\d/.test(e.textContent)).every(e => e.dir === 'ltr'));
  const buttonA = host.querySelector('[data-counter="a"]');
  const buttonB = host.querySelector('[data-counter="b"]');
  const authoredA = host.querySelector('[data-authored="a"]');
  check('authored elements and component roots are not wrapped in bdi', !!buttonA && !!authoredA && !buttonA.closest('bdi') && !authoredA.closest('bdi'));
  buttonA.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await nextTick();
  check('stateful child responds before slot update', buttonA.textContent === '1' && buttonB.textContent === '0');

  entries.value[0].value = '39 / 40';
  entries.value[0].note = 'authored A updated';
  await nextTick();
  check('slot text update reaches bdi', isolated().includes('39 / 40') && !isolated().includes('38 / 40'));
  check('authored node updates without replacement', host.querySelector('[data-authored="a"]') === authoredA && authoredA.textContent === 'authored A updated');
  check('component DOM and state survive slot update', host.querySelector('[data-counter="a"]') === buttonA && buttonA.textContent === '1');

  entries.value.reverse();
  await nextTick();
  check('keyed fragment order updates', [...host.querySelectorAll('[data-counter]')].map(e => e.dataset.counter).join(',') === 'b,a');
  check('keyed move preserves both component instances', host.querySelector('[data-counter="a"]') === buttonA && host.querySelector('[data-counter="b"]') === buttonB && buttonA.textContent === '1' && buttonB.textContent === '0');
  check('authored node survives keyed fragment move', host.querySelector('[data-authored="a"]') === authoredA);
  check('slot updates do not remount children', mounted.a === 1 && mounted.b === 1 && unmounted.a === 0 && unmounted.b === 0);

  // Vue attaches scope metadata outside props. Preserve it on structural
  // Fragments, then demonstrate that the slot scope reaches real DOM children.
  const structural = h(Fragment, { key: 'scoped-slot' }, [createTextVNode('7 / 9'), h('span', { 'data-scoped-authored': '' }, 'authored')]);
  structural.scopeId = 'data-v-owner';
  structural.slotScopeIds = ['data-v-slot-s'];
  const transformed = bidiSlot([structural])[0];
  check('fragment key is preserved', transformed.key === structural.key);
  check('fragment scopeId is preserved', transformed.scopeId === 'data-v-owner');
  check('fragment slotScopeIds are preserved', transformed.slotScopeIds?.length === 1 && transformed.slotScopeIds[0] === 'data-v-slot-s');
  const scopedHost = mount({ render: () => h('div', null, [transformed]) });
  await nextTick();
  check('slotted scope applies to isolated text in DOM', scopedHost.querySelector('bdi')?.hasAttribute('data-v-slot-s') === true);
  check('slotted scope applies to authored sibling in DOM', scopedHost.querySelector('[data-scoped-authored]')?.hasAttribute('data-v-slot-s') === true);
  check('mounted scenarios emit no Vue warnings', warnings.length === 0);

  console.log(JSON.stringify({ checks: passed + failures.length, passed, failed: failures.length, failures, warnings }, null, 2));
  process.exitCode = failures.length ? 1 : 0;
} finally {
  for (const app of apps) app.unmount();
  dom.window.close();
  fs.rmSync(OUT, { recursive: true, force: true });
}
