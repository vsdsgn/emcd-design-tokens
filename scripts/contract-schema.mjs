// Проверка контрактов docs/contracts/*.json по схеме docs/contracts/schema.json (E2, 07.12) + смысловые правила, которых нет в JSON Schema.
// Валидатор — подмножество JSON Schema 2020-12 без зависимостей: type, const, enum, pattern (u), minLength, minimum, minItems,
// required, properties, additionalProperties, items, oneOf, anyOf, $ref (#/$defs/…). Неизвестное ключевое слово схемы — ошибка (не молчаливый пропуск).
// Запуск: node scripts/contract-schema.mjs — проверяет файлы на диске (входит в npm run contracts:check через contract-build --check).
import fs from 'node:fs';
import path from 'node:path';
import { factCheck as systemFacts } from './system-contracts.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SCHEMA = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/contracts/schema.json'), 'utf8'));
const KNOWN = new Set(['$schema', '$id', 'title', 'description', '$comment', '$defs', '$ref', 'type', 'const', 'enum', 'pattern', 'minLength', 'minimum', 'minItems', 'required', 'properties', 'additionalProperties', 'items', 'oneOf', 'anyOf']);

const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v);
const typeOk = (v, t) => (Array.isArray(t) ? t : [t]).some((x) => x === typeOf(v) || (x === 'number' && typeof v === 'number'));

function check(v, s, at, errs, root = SCHEMA) {
  for (const k of Object.keys(s)) if (!KNOWN.has(k)) { errs.push(`${at}: схема — неизвестное ключевое слово «${k}»`); }
  if (s.$ref) { const def = s.$ref.replace(/^#\/\$defs\//, ''); if (!root.$defs[def]) errs.push(`${at}: $ref ${s.$ref} не найден`); else check(v, root.$defs[def], at, errs, root); }
  if (s.type && !typeOk(v, s.type)) { errs.push(`${at}: тип ${typeOf(v)}, нужен ${[].concat(s.type).join(' | ')}`); return; }
  if ('const' in s && JSON.stringify(v) !== JSON.stringify(s.const)) errs.push(`${at}: должно быть ${JSON.stringify(s.const)}`);
  if (s.enum && !s.enum.includes(v)) errs.push(`${at}: «${v}» не из ${s.enum.join(' | ')}`);
  if (typeof v === 'string') {
    if (s.pattern && !new RegExp(s.pattern, 'u').test(v)) errs.push(`${at}: «${v}» не по шаблону ${s.pattern}`);
    if (s.minLength && v.length < s.minLength) errs.push(`${at}: пусто`);
  }
  if (typeof v === 'number' && 'minimum' in s && v < s.minimum) errs.push(`${at}: ${v} < ${s.minimum}`);
  if (Array.isArray(v)) {
    if (s.minItems && v.length < s.minItems) errs.push(`${at}: элементов ${v.length} < ${s.minItems}`);
    if (s.items) v.forEach((x, i) => check(x, s.items, `${at}[${i}]`, errs, root));
  }
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    for (const r of s.required || []) if (!(r in v)) errs.push(`${at}: нет поля «${r}»`);
    for (const [k, x] of Object.entries(v)) {
      if (s.properties && k in s.properties) check(x, s.properties[k], `${at}.${k}`, errs, root);
      else if (s.additionalProperties === false && (s.properties || s.required)) errs.push(`${at}: лишнее поле «${k}»`);
      else if (s.additionalProperties && typeof s.additionalProperties === 'object') check(x, s.additionalProperties, `${at}.${k}`, errs, root);
    }
  }
  for (const [kw, need] of [['oneOf', 1], ['anyOf', 0]]) if (s[kw]) {
    const ok = s[kw].filter((sub) => { const e = []; check(v, sub, at, e, root); return !e.length; }).length;
    if (need ? ok !== 1 : ok < 1) errs.push(`${at}: ${kw} — подошло вариантов ${ok}`);
  }
}

// Смысловые правила (не выражаются схемой)
function semantic(c, errs) {
  const at = c.id;
  const P = c.properties;
  for (const a of P.axes) {
    if (a.default !== null && !a.values.includes(a.default)) errs.push(`${at}: умолчание оси ${a.name} «${a.default}» не из значений`);
    if (a.figmaDefault !== null && !a.values.includes(a.figmaDefault)) errs.push(`${at}: умолчание Figma оси ${a.name} «${a.figmaDefault}» не из значений`);
  }
  const full = P.axes.reduce((n, a) => n * a.values.length, 1);
  if (P.axes.length && full !== P.full) errs.push(`${at}: full ${P.full} ≠ произведение значений осей ${full}`);
  const k = c.states.combinations;
  if (!k.complete && Array.isArray(k.allowed)) {
    if (k.allowed.length !== P.variants) errs.push(`${at}: allowed ${k.allowed.length} ≠ вариантов ${P.variants}`);
    if (k.forbidden.length !== P.full - P.variants) errs.push(`${at}: forbidden ${k.forbidden.length} ≠ ${P.full} − ${P.variants}`);
    const def = P.axes.map((a) => `${a.name}=${a.figmaDefault}`).join(', ');
    if (P.axes.every((a) => a.figmaDefault) && !k.allowed.includes(def)) errs.push(`${at}: вариант по умолчанию (${def}) не среди допустимых сочетаний`);
  }
  if (k.complete && P.variants !== P.full) errs.push(`${at}: combinations.complete, а матрица ${P.variants} из ${P.full}`);
  if (c.kind === 'full' && (!c.intent.purpose || !c.intent.when || !c.intent.whenNot)) errs.push(`${at}: full-контракт без назначения или «Когда / Когда нет»`);
  if ((c.kind === 'full' || c.kind === 'draft') && !c.code) errs.push(`${at}: нет раздела code`);
  // Системные контракты: каждый набор объявил их (или причину «нет»), объявление сходится с фактами набора (GOAL-7 Q4)
  errs.push(...systemFacts(c));
  for (const r of ['react', 'vue']) if (c.implementations[r].status === 'implemented' && c.code && !c.code.inRepo && c.implementations.react.status === c.implementations.vue.status) errs.push(`${at}: React и Vue есть, а code.inRepo = false`);
}

export function validate(contracts) {
  const errs = [];
  for (const c of contracts) { const e = []; check(c, SCHEMA, c.id || '?', e); semantic(c, e); errs.push(...e.map((x) => `схема: ${x}`)); }
  return errs;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const dir = path.join(ROOT, 'docs/contracts');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'schema.json' && f !== 'index.json');
  const cs = files.map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  const errs = validate(cs);
  for (const [i, f] of files.entries()) if (cs[i].id + '.json' !== f) errs.push(`${f}: id «${cs[i].id}» ≠ имя файла`);
  if (errs.length) { console.error(errs.join('\n')); console.error(`contract-schema: ✗ ${errs.length}`); process.exit(1); }
  console.log(`contract-schema: ок — ${cs.length} контрактов по docs/contracts/schema.json`);
}
