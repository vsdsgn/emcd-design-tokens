// Следующий major (docs/migration/next-major.md, docs/LESSONS.md#l-081): ломающие изменения API — не молча.
// Как nextMajor / pendingDefault в packages/react/src/index.js: в разработке — одно предупреждение на компонент и свойство, в production — тишина.
import { getCurrentInstance } from 'vue';

const DEV = (() => {
  try { if (import.meta.env && typeof import.meta.env.DEV === 'boolean') return import.meta.env.DEV; } catch (e) { /* не Vite */ }
  try { return typeof process !== 'undefined' && !!process.env && process.env.NODE_ENV !== 'production'; } catch (e) { return false; }
})();
const warned = new Set();

export function nextMajor(key, msg) {
  if (!DEV || warned.has(key)) return;
  warned.add(key);
  console.warn(`[EMCD DS next-major] ${key}: ${msg} См. docs/migration/next-major.md`);
}

// Предупреждение разработки (08.12, GOAL-7 Q1 / Q8): неверное использование — один раз на ключ; в production — тишина. Как devWarn в React.
const warnedDev = new Set();
export function devWarn(key, msg) {
  if (!DEV || warnedDev.has(key)) return;
  warnedDev.add(key);
  console.warn(`[EMCD DS] ${key}: ${msg}`);
}

// Свойство не передано (в разметке нет ни prop, ни kebab-case), а его умолчание сменится в следующем major. Вызывать в setup.
export function pendingDefault(comp, prop, now, next) {
  if (!DEV) return;
  const inst = getCurrentInstance();
  const raw = (inst && inst.vnode.props) || {};
  const kebab = prop.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
  if (raw[prop] === undefined && raw[kebab] === undefined) nextMajor(`${comp}.${prop}`, `без ${prop} сейчас «${now}», в следующем major будет «${next}» — задайте ${prop} явно.`);
}

export function isPassed(prop) {
  const inst = getCurrentInstance();
  const raw = (inst && inst.vnode.props) || {};
  return raw[prop] !== undefined || raw[prop.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())] !== undefined;
}
