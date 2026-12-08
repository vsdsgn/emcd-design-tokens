#!/usr/bin/env node
// Проверка публичного реестра разбора аудита 08.12 (GOAL-7 Q1): docs/review/audit-2026-12-08-register.json и .md.
//   — 181 уникальная запись A-001…A-181, допустимые значения полей;
//   — у каждой confirmed — строка лога E-NNN (существует в docs/ERRORS-LOG.md) и тест приёмки;
//   — duplicate ссылается на существующую запись или строку лога; closed — только у разобранных статусов;
//   — в публичных файлах нет внутренних идентификаторов: id узлов после «F:», адресов и ключей файлов Figma, имён исходников production.
// Запуск: npm run audit-register [-- --root <копия репо>]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ai = process.argv.indexOf('--root');
const ROOT = ai > 0 ? path.resolve(process.argv[ai + 1]) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const JSON_PATH = path.join(ROOT, 'docs/review/audit-2026-12-08-register.json');
const MD_PATH = path.join(ROOT, 'docs/review/audit-2026-12-08-register.md');
const errors = [];
const err = (m) => errors.push(m);

const DISPOSITION = ['confirmed', 'already-fixed', 'duplicate', 'design-decision', 'risk', 'not-reproduced', 'blocked'];
const CLASS = ['дефект', 'архитектурный риск', 'UX', 'противоречие правил', 'отставание реализации', 'известное исключение', 'уже исправлено', 'нужно продуктовое решение'];
const OWNER = ['figma', 'code', 'rules', 'product decision'];
const PRIORITY = ['P0', 'P1', 'P2', '—'];
const TYPE = ['TEST', 'STATIC', 'VISUAL', 'UX', 'DECISION', 'RISK', 'KNOWN', 'WITHDRAWN', 'BLOCKED'];
const STATUS = ['open', 'closed'];
const TOTAL = 181;

const rawJson = fs.readFileSync(JSON_PATH, 'utf8');
const rawMd = fs.readFileSync(MD_PATH, 'utf8');
const reg = JSON.parse(rawJson);
const log = fs.readFileSync(path.join(ROOT, 'docs/ERRORS-LOG.md'), 'utf8');
const logIds = new Set([...log.matchAll(/^\| (E-\d+) \|/gm)].map((m) => m[1]));

const recs = reg.records || [];
if (recs.length !== TOTAL) err(`записей ${recs.length}, нужно ${TOTAL}`);
const ids = new Set(recs.map((r) => r.id));
if (ids.size !== recs.length) err('повторяющиеся id');
for (let i = 1; i <= TOTAL; i++) { const id = 'A-' + String(i).padStart(3, '0'); if (!ids.has(id)) err(`нет записи ${id}`); }
if (!/^[0-9a-f]{40}$/.test(reg.verified_sha || '')) err('verified_sha — не полный sha');

for (const r of recs) {
  const at = (m) => err(`${r.id}: ${m}`);
  if (!DISPOSITION.includes(r.disposition)) at(`disposition «${r.disposition}»`);
  if (!(CLASS.includes(r.class) || (r.class === '—' && r.disposition === 'not-reproduced'))) at(`class «${r.class}»`);
  if (!OWNER.includes(r.owner)) at(`owner «${r.owner}»`);
  if (!PRIORITY.includes(r.priority)) at(`priority «${r.priority}»`);
  if (!TYPE.includes(r.evidence_type)) at(`evidence_type «${r.evidence_type}»`);
  if (!STATUS.includes(r.status)) at(`status «${r.status}»`);
  if (!r.finding || r.finding.length < 10) at('нет формулировки');
  if (!r.evidence || r.evidence.length < 5) at('нет основания');
  if (r.verified_sha !== reg.verified_sha) at('verified_sha не совпадает с базой реестра');
  const eids = (r.linked_error_id || '').match(/E-\d+/g) || [];
  for (const e of eids) if (!logIds.has(e)) at(`${e} нет в docs/ERRORS-LOG.md`);
  if ((r.linked_error_id || '') && !eids.length) at(`linked_error_id без E-NNN: «${r.linked_error_id}»`);
  if (r.disposition === 'confirmed') {
    if (!eids.length) at('confirmed без строки лога E-NNN');
    if (!r.acceptance || r.acceptance.length < 20 || r.acceptance === '—') at('confirmed без теста приёмки');
    if (r.status !== 'open') at('confirmed закрыта без исправления (закрывать сменой статуса разбора на already-fixed с основанием)');
  }
  if (r.disposition === 'duplicate') {
    if (r.duplicate_of) { if (!ids.has(r.duplicate_of) || r.duplicate_of === r.id) at(`duplicate_of «${r.duplicate_of}»`); }
    else if (!eids.length && !/NM-\d+/.test(r.evidence)) at('duplicate без duplicate_of и без строки лога');
  } else if (r.duplicate_of) at('duplicate_of у записи, которая не duplicate');
  if (r.status === 'closed' && !['already-fixed', 'duplicate', 'not-reproduced', 'design-decision'].includes(r.disposition)) at(`closed при disposition ${r.disposition}`);
  if (r.disposition === 'not-reproduced' && r.status !== 'closed') at('not-reproduced должна быть closed');
}

// Сводка и порядок исправлений сходятся с записями
const count = (k) => recs.reduce((a, r) => { a[r[k]] = (a[r[k]] || 0) + 1; return a; }, {});
for (const [name, k] of [['by_disposition', 'disposition'], ['by_class', 'class'], ['by_priority', 'priority'], ['by_status', 'status']]) {
  const want = count(k); const got = (reg.summary || {})[name] || {};
  for (const key of new Set([...Object.keys(want), ...Object.keys(got)])) if (want[key] !== got[key]) err(`summary.${name}.${key}: ${got[key]} ≠ ${want[key]}`);
}
for (const f of reg.fix_order || []) {
  if (!logIds.has(f.error_id)) err(`fix_order: ${f.error_id} нет в логе`);
  for (const a of f.audit_ids || []) { const r = recs.find((x) => x.id === a); if (!r || r.disposition !== 'confirmed') err(`fix_order: ${a} не confirmed`); }
  if (!f.test || !OWNER.includes(f.owner)) err(`fix_order ${f.error_id}: нет теста или исполнителя`);
}
const inOrder = new Set((reg.fix_order || []).flatMap((f) => f.audit_ids));
for (const r of recs) if (r.disposition === 'confirmed' && !inOrder.has(r.id)) err(`${r.id}: confirmed, но нет в fix_order`);

// Таблица md содержит все записи
for (const r of recs) if (!rawMd.includes(`| ${r.id} | `)) err(`md: нет строки ${r.id}`);

// Запрещённое в публичных файлах
const FORBIDDEN = [
  [/F:\s*\d+:\d+/, 'id узла Figma после «F:»'],
  [/\b\d{2,5}:\d{3,6}\b/, 'похоже на id узла Figma'],
  [/figma\.com/i, 'адрес Figma'],
  [/node-id=/i, 'ссылка на узел'],
  [/\b(?=[0-9A-Za-z]*[a-z])(?=[0-9A-Za-z]*[A-Z])(?=[0-9A-Za-z]*\d)[0-9A-Za-z]{22}\b/, 'похоже на ключ файла Figma'],
  [/\b(?!Ds[A-Z])[A-Z][A-Za-z]+\.vue\b/, 'имя исходника production (.vue без префикса Ds)'],
  [/toaster\.ts|ui-emcd-web\/|ds-playground\//i, 'путь исходника production'],
  [/docs\/private\/(?!LINKS\.md)/, 'ссылка на приватный файл'],
];
for (const [name, text] of [['register.json', rawJson.replace(/"(verified_sha|audit_checked_sha)": "[0-9a-f]{40}"/g, '')], ['register.md', rawMd]]) {
  text.split('\n').forEach((line, i) => { for (const [rx, what] of FORBIDDEN) { const m = line.match(rx); if (m) err(`${name}:${i + 1}: ${what} — «${m[0]}»`); } });
}

if (errors.length) { console.error(`audit-register: ${errors.length} ошибок`); for (const e of errors) console.error('  ✗ ' + e); process.exit(1); }
const d = count('disposition');
console.log(`audit-register: ${recs.length} записей · confirmed ${d.confirmed || 0} · risk ${d.risk || 0} · design-decision ${d['design-decision'] || 0} · duplicate ${d.duplicate || 0} · already-fixed ${d['already-fixed'] || 0} · исправлений в очереди ${(reg.fix_order || []).length} · запрещённых идентификаторов 0`);
