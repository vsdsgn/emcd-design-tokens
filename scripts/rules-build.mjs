// Реестр правил с уровнями и системные контракты (GOAL-7 Q4 + Q5, 08.12).
// Источники (править там): docs/rules.json — правила (id, уровень, область, источник решения, проверка, исключения со сроком);
//   scripts/system-contracts.mjs — состав системных контрактов и объявления наборов; docs/contracts/*.json — кто какой контракт реализует.
// Собирает: docs/contracts-system/<id>.md, docs/contracts-system/README.md, docs/contracts-system/index.json,
//   раздел «7. Правила с уровнями» docs/BUILD-RULES.md (между метками rules:start / rules:end).
// Запуск: node scripts/rules-build.mjs [--check]
//   --check: ничего не пишет; код 1, если реестр не проходит проверку или собранное отличается от диска.
// Проверяет: структура правила; уровень и слой из словаря; контракт существует; проверка — «вручную», существующий npm-скрипт или файл;
//   документ из source.ref существует; запись E-NNN из исключения есть в docs/ERRORS-LOG.md и не закрыта (E-559); срок исключения не истёк;
//   предложение смягчения (softened.status = proposed) записано в docs/OPEN-QUESTIONS.md по id правила;
//   у каждого системного контракта есть универсальное правило MUST / MUST NOT и хотя бы один набор.
// Отсутствие данных ≠ успех: правила без даты решения и новые правила без подтверждённой реализации выводятся числом и списком.
import fs from 'node:fs';
import path from 'node:path';
import { SYSTEM, SYSTEM_IDS } from './system-contracts.mjs';
import { loadContracts } from './contract-json.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
process.chdir(ROOT);
const check = process.argv.includes('--check');
const rd = (f) => fs.readFileSync(f, 'utf8');
const DIR = 'docs/contracts-system';
const LEVELS = ['MUST', 'MUST NOT', 'SHOULD', 'MAY'];
const LAYERS = ['universal', 'emcd-preset', 'process'];
const SCOPES = ['component', 'construction', 'layout', 'screen', 'flow', 'code', 'figma', 'process'];
const ISO = /^\d{4}-\d{2}-\d{2}$/;

const reg = JSON.parse(rd('docs/rules.json'));
const pkg = JSON.parse(rd('package.json'));
const errorsLog = rd('docs/ERRORS-LOG.md');
// Статус записи лога: предпоследний столбец строки «| E-NNN | … | статус | урок |» (разделитель в ячейке экранирован «\\|»)
const errorStatus = (id) => { const line = errorsLog.split('\n').find((l) => l.startsWith(`| ${id} |`)); if (!line) return null; const cells = line.split(/(?<!\\)\|/).map((c) => c.trim()); return cells[cells.length - 3] || ''; };
const openQ = rd('docs/OPEN-QUESTIONS.md');
const today = new Date().toISOString().slice(0, 10); // срок исключения — по календарю, не по дате реестра
const errs = [];
const rules = reg.rules;

// ---------- проверка реестра ----------
const ids = new Set(); const exIds = new Set();
for (const r of rules) {
  const at = r.id || '?';
  if (!/^R-[A-Z0-9]+-\d{2}$/.test(r.id || '')) errs.push(`${at}: id не по шаблону R-XXX-NN`);
  if (ids.has(r.id)) errs.push(`${at}: id повторяется`); ids.add(r.id);
  if (!LEVELS.includes(r.level)) errs.push(`${at}: уровень «${r.level}» не из ${LEVELS.join(' | ')}`);
  if (!LAYERS.includes(r.layer)) errs.push(`${at}: слой «${r.layer}» не из ${LAYERS.join(' | ')}`);
  if (r.contract !== null && !SYSTEM_IDS.includes(r.contract)) errs.push(`${at}: системного контракта «${r.contract}» нет`);
  if (r.contract && r.layer === 'process') errs.push(`${at}: правило системного контракта — universal или emcd-preset, не process`);
  if (!Array.isArray(r.scope) || !r.scope.length || r.scope.some((s) => !SCOPES.includes(s))) errs.push(`${at}: область (scope) — непустой список из ${SCOPES.join(', ')}`);
  if (!r.text || r.text.length < 20) errs.push(`${at}: нет текста правила`);
  if (/никогда|всегда/i.test(r.text) && r.level !== 'MUST' && r.level !== 'MUST NOT') errs.push(`${at}: «всегда / никогда» в правиле уровня ${r.level}`);
  const s = r.source || {};
  if (!s.decision || !s.ref) errs.push(`${at}: нет источника решения (decision, ref)`);
  if (s.date !== null && !ISO.test(s.date || '')) errs.push(`${at}: дата решения — ГГГГ-ММ-ДД или null`);
  for (const part of (s.ref || '').split(';')) {
    const f = part.trim().split(/[ #]/)[0];
    if (/^(docs|scripts|packages|claude-ds|tests)\//.test(f) || f === 'CLAUDE.md') {
      if (f.startsWith(DIR + '/') && f.endsWith('.md')) { if (!SYSTEM_IDS.includes(path.basename(f, '.md'))) errs.push(`${at}: источник ${f} — такого системного контракта нет`); } else if (!fs.existsSync(f)) errs.push(`${at}: источник ${f} не найден`);
    }
  }
  const c = r.check || '';
  if (c !== 'вручную') {
    const m = c.match(/^npm run ([\w:-]+)$/);
    if (m) { if (!pkg.scripts[m[1]]) errs.push(`${at}: проверка «${c}» — такого npm-скрипта нет`); } else if (!fs.existsSync(c)) errs.push(`${at}: проверка «${c}» — файл не найден (или «вручную»)`);
  }
  if (!Array.isArray(r.exceptions)) errs.push(`${at}: exceptions — список (пустой, если исключений нет)`);
  for (const x of r.exceptions || []) {
    if (!/^X-[A-Z0-9]+-\d{2}-\d+$/.test(x.id || '') || exIds.has(x.id)) errs.push(`${at}: исключение «${x.id}» — id не по шаблону X-XXX-NN-N или повторяется`); exIds.add(x.id);
    if (!x.text) errs.push(`${at}: исключение ${x.id} без текста`);
    if (x.expires !== null && !ISO.test(x.expires || '')) errs.push(`${at}: срок исключения ${x.id} — ГГГГ-ММ-ДД или null (постоянное)`);
    if (x.expires && x.expires < today) errs.push(`${at}: срок исключения ${x.id} истёк ${x.expires} — исправить или продлить решением`);
    for (const e of (x.ref || '').match(/E-\d{3}/g) || []) if (!errorsLog.includes(`| ${e} |`)) errs.push(`${at}: исключение ${x.id} ссылается на ${e}, а строки в docs/ERRORS-LOG.md нет`);
    // 08.12 (E-559, L-120): сверяем не только наличие записи, но и статус — исключение, опирающееся на закрытую запись, называет открытым то, что уже исправлено
    for (const e of (x.ref || '').match(/E-\d{3}/g) || []) { const st = errorStatus(e); if (st && /^закрыт/.test(st)) errs.push(`${at}: исключение ${x.id} ссылается на ${e}, а запись закрыта («${st.slice(0, 60)}…») — снять исключение или сослаться на открытую запись`); }
  }
  if (r.softened) {
    const z = r.softened;
    if (!['applied', 'proposed'].includes(z.status) || !z.was || !z.proposal || !z.why) errs.push(`${at}: softened — нужны status (applied | proposed), was, proposal, why`);
    if (z.status === 'proposed' && !z.blockedBy) errs.push(`${at}: предложение смягчения без blockedBy (что мешает применить)`);
    if (z.remaining && !openQ.includes(r.id)) errs.push(`${at}: остаток смягчения (remaining) не записан в docs/OPEN-QUESTIONS.md (нет id правила)`);
    if (z.status === 'proposed' && !openQ.includes(r.id)) errs.push(`${at}: предложение смягчения не записано в docs/OPEN-QUESTIONS.md (нет id правила)`);
  }
}

// ---------- кто реализует ----------
const contracts = [...new Set(loadContracts().values())].sort((a, b) => a.id.localeCompare(b.id));
const impl = Object.fromEntries(SYSTEM_IDS.map((id) => [id, contracts.filter((c) => c.system && c.system.contracts.includes(id))]));
const noSystem = contracts.filter((c) => !c.system);
if (noSystem.length) errs.push(`docs/contracts: без раздела system — ${noSystem.map((c) => c.id).join(', ')} (node scripts/contract-build.mjs)`);
for (const s of SYSTEM) {
  const rs = rules.filter((r) => r.contract === s.id);
  if (!rs.some((r) => r.layer === 'universal' && (r.level === 'MUST' || r.level === 'MUST NOT'))) errs.push(`${s.id}: нет ни одного универсального правила MUST / MUST NOT`);
  if (!impl[s.id].length) errs.push(`${s.id}: контракт не реализует ни один набор`);
}

// ---------- разметка ----------
const byLevel = (rs) => LEVELS.map((l) => [l, rs.filter((r) => r.level === l)]).filter(([, a]) => a.length);
const exp = (x) => (x.expires ? `до ${x.expires}` : 'постоянное');
function ruleLines(rs) {
  const L = [];
  for (const [level, list] of byLevel(rs)) {
    L.push(`**${level}**`, '');
    for (const r of list) {
      L.push(`- \`${r.id}\`${r.new ? ' · новое 08.12, реализация не подтверждена' : ''} — ${r.text} _Источник: ${r.source.decision}${r.source.date ? `, ${r.source.date}` : ''} (${r.source.ref}). Проверка: ${r.check === 'вручную' ? 'вручную' : `\`${r.check}\``}._`);
      for (const x of r.exceptions) L.push(`  - **EXCEPTION** \`${x.id}\` (${exp(x)}): ${x.text}`);
    }
    L.push('');
  }
  return L;
}
function softLines(rs) {
  const L = [];
  for (const r of rs.filter((x) => x.softened)) {
    const z = r.softened;
    L.push(`- \`${r.id}\` (${z.status === 'applied' ? 'уровень снижен в реестре' : 'предложено, ждёт решения'}). Было: ${z.was} Предложение: ${z.proposal} Почему: ${z.why}${z.remaining ? ` Осталось: ${z.remaining}.` : ''}${z.blockedBy ? ` Что мешает применить: ${z.blockedBy}.` : ''}`);
  }
  return L;
}
const statusOf = (c) => (c.kind === 'full' ? c.identity.status : c.kind === 'draft' ? 'draft' : c.kind);
function implLines(list) {
  const groups = [['beta / stable', (c) => c.kind === 'full' && c.identity.status !== 'deprecated'], ['draft', (c) => c.kind === 'draft'], ['шаблон', (c) => c.kind === 'template'], ['deprecated', (c) => c.identity.status === 'deprecated']];
  const L = [];
  for (const [name, f] of groups) { const a = list.filter(f); if (a.length) L.push(`- ${name} (${a.length}): ${a.map((c) => `\`${c.identity.figmaName}\``).join(', ')}.`); }
  return L;
}

const want = new Map();
const HEAD = 'Собрано `scripts/rules-build.mjs` — править источники, не этот файл: правила — `docs/rules.json`; состав контракта и объявления наборов — `scripts/system-contracts.mjs`.';
for (const s of SYSTEM) {
  const rs = rules.filter((r) => r.contract === s.id);
  const uni = rs.filter((r) => r.layer === 'universal'); const pre = rs.filter((r) => r.layer === 'emcd-preset');
  const L = [`# ${s.name} — системный контракт: ${s.title.toLowerCase()} (${reg.revised})`, '', HEAD, ''];
  L.push('## 1. Что регулирует', `- Регулирует: ${s.governs}`, `- Не регулирует: ${s.notGoverns}`, '- Контракт не сливает наборы: каждый набор остаётся отдельным компонентом со своим контрактом (`docs/contracts/<id>.json`), общее — только правила ниже.', '');
  L.push(`## 2. Кто реализует (${impl[s.id].length} наборов, поле \`system.contracts\` в \`docs/contracts/<id>.json\`)`, ...implLines(impl[s.id]), '');
  L.push(`## 3. Универсальная часть (${uni.length} правил)`, 'Верна для любого продукта на DS: в правилах нет чисел, имён наборов и решений EMCD.', '', ...(uni.length ? ruleLines(uni) : ['- —', '']));
  L.push(`## 4. Пресет EMCD (${pre.length} правил)`, 'Числа, имена наборов и решения продукта. Другой продукт задаёт свои значения, универсальная часть при этом не меняется.', '', ...(pre.length ? ruleLines(pre) : ['- Пресета нет: контракт целиком универсален.', '']));
  const soft = softLines(rs);
  L.push('## 5. Предложения по смягчению', ...(soft.length ? soft : ['- Нет.']), '');
  const fresh = rs.filter((r) => r.new);
  L.push('## 6. Чего не хватает', fresh.length ? `- Новые правила без подтверждённой реализации (${fresh.length}): ${fresh.map((r) => `\`${r.id}\``).join(', ')} — закрываются узлом Figma, кодом или тестом, не этим документом.` : '- Новых правил без подтверждённой реализации нет.');
  const man = rs.filter((r) => r.check === 'вручную').length;
  L.push(`- Проверка вручную: ${man} из ${rs.length} правил.`, `- Исключений со сроком: ${rs.flatMap((r) => r.exceptions).filter((x) => x.expires).length}.`);
  want.set(`${DIR}/${s.id}.md`, L.join('\n') + '\n');
}
// README
{
  const L = ['# Системные контракты DS 2.0', '', HEAD, '',
    'Системный контракт — общая договорённость для нескольких наборов (не компонент и не слияние компонентов). У каждого: что регулирует, кто реализует, универсальные правила MUST / SHOULD и отдельно пресет EMCD.',
    `Уровни (значение по RFC 2119): ${Object.entries(reg.levels).map(([k, v]) => `**${k}** — ${v}`).join('; ')}.`, '',
    '| Контракт | Регулирует | Наборов | Универсальных | Пресет EMCD | MUST · MUST NOT · SHOULD · MAY | Исключений | Новых |', '|---|---|---|---|---|---|---|---|'];
  for (const s of SYSTEM) {
    const rs = rules.filter((r) => r.contract === s.id);
    L.push(`| [${s.name}](${s.id}.md) | ${s.title} | ${impl[s.id].length} | ${rs.filter((r) => r.layer === 'universal').length} | ${rs.filter((r) => r.layer === 'emcd-preset').length} | ${LEVELS.map((l) => rs.filter((r) => r.level === l).length).join(' · ')} | ${rs.flatMap((r) => r.exceptions).length} | ${rs.filter((r) => r.new).length} |`);
  }
  const none = contracts.filter((c) => c.system && !c.system.contracts.length);
  L.push('', `Наборы без системных контрактов (${none.length}, с причиной): ${none.map((c) => `\`${c.identity.figmaName}\` — ${c.system.none}`).join('; ')}.`, '',
    'Как добавить: правило — в `docs/rules.json`; объявление набора — `DECLARED` в `scripts/system-contracts.mjs`; затем `npm run contracts && npm run rules`. Проверка — `npm run contracts:check` (каждый набор объявил контракты, объявление сходится с фактами набора).');
  want.set(`${DIR}/README.md`, L.join('\n') + '\n');
}
// index.json
want.set(`${DIR}/index.json`, JSON.stringify({ $comment: 'Системные контракты: кто реализует и какие правила (scripts/rules-build.mjs). Источники — docs/rules.json, scripts/system-contracts.mjs, docs/contracts/*.json.', schemaVersion: reg.schemaVersion, revised: reg.revised,
  contracts: SYSTEM.map((s) => ({ id: s.id, name: s.name, title: s.title, doc: `${DIR}/${s.id}.md`, implementers: impl[s.id].map((c) => c.id), rules: rules.filter((r) => r.contract === s.id).map((r) => r.id) })) }, null, 1) + '\n');

// раздел BUILD-RULES
{
  const START = '<!-- rules:start (собрано scripts/rules-build.mjs из docs/rules.json — не править руками) -->'; const END = '<!-- rules:end -->';
  const own = rules.filter((r) => r.contract === null);
  const L = [START, '', `Реестр: \`docs/rules.json\` — ${rules.length} правил (${LEVELS.map((l) => `${l} ${rules.filter((r) => r.level === l).length}`).join(' · ')}), исключений ${rules.flatMap((r) => r.exceptions).length}. Ниже — правила построения без системного контракта (${own.length}); правила контрактов — \`docs/contracts-system/\`.`, '', ...ruleLines(own)];
  L.push('**Системные контракты**', '', '| Контракт | Наборов | Правил | Документ |', '|---|---|---|---|');
  for (const s of SYSTEM) L.push(`| ${s.name} | ${impl[s.id].length} | ${rules.filter((r) => r.contract === s.id).length} | \`${DIR}/${s.id}.md\` |`);
  L.push('', '**Смягчение категоричных запретов**', '', ...softLines(rules), '', END);
  const file = 'docs/BUILD-RULES.md'; const text = rd(file);
  const a = text.indexOf(START), b = text.indexOf(END);
  if (a < 0 || b < 0) errs.push(`${file}: нет меток rules:start / rules:end`);
  else want.set(file, text.slice(0, a) + L.join('\n') + text.slice(b + END.length));
}

// ---------- запись / сверка ----------
let changed = 0;
fs.mkdirSync(DIR, { recursive: true });
for (const f of fs.readdirSync(DIR)) if (!want.has(`${DIR}/${f}`)) { changed++; if (check) console.log(`✗ ${DIR}/${f}: лишний файл`); else fs.unlinkSync(`${DIR}/${f}`); }
for (const [file, text] of want) {
  const old = fs.existsSync(file) ? rd(file) : '';
  if (old === text) continue;
  changed++;
  if (check) console.log(`✗ ${file}: отличается от сборки — node scripts/rules-build.mjs`); else fs.writeFileSync(file, text);
}
for (const e of errs) console.error(`✗ ${e}`);
const noDate = rules.filter((r) => r.source && r.source.date === null);
const fresh = rules.filter((r) => r.new);
const soft = rules.filter((r) => r.softened);
const manual = rules.filter((r) => r.check === 'вручную');
const allEx = rules.flatMap((r) => r.exceptions);
console.log(`rules-build: правил ${rules.length} (${LEVELS.map((l) => `${l} ${rules.filter((r) => r.level === l).length}`).join(' · ')}); слои: ${LAYERS.map((l) => `${l} ${rules.filter((r) => r.layer === l).length}`).join(' · ')}; исключений ${allEx.length} (со сроком ${allEx.filter((x) => x.expires).length}, постоянных ${allEx.filter((x) => !x.expires).length}); системных контрактов ${SYSTEM.length}, наборов с объявлением ${contracts.filter((c) => c.system && c.system.contracts.length).length} из ${contracts.length}; ${check ? 'расходится' : 'записано'} ${changed}${errs.length ? `, ошибок ${errs.length}` : ''}`);
console.log(`  · не подтверждено (отсутствие данных ≠ пройдено): без даты решения ${noDate.length}; проверка вручную ${manual.length}; новых правил без подтверждённой реализации ${fresh.length} (${fresh.map((r) => r.id).join(', ')})`);
console.log(`  · смягчение: применено ${soft.filter((r) => r.softened.status === 'applied').length}, предложено ${soft.filter((r) => r.softened.status === 'proposed').length} (${soft.filter((r) => r.softened.status === 'proposed').map((r) => r.id).join(', ')})`);
process.exit((check && changed) || errs.length ? 1 : 0);
