// Проверка набора паттернов docs/patterns.md (E6, 08.12). См. docs/LESSONS.md#l-109.
// (а) у каждого паттерна «### 6.N» есть строки **Правило**, **Пределы**, **Верно**, **Неверно**, **Платформы**;
// (б) в «Верно» — id кадра образца, который есть в реестре образцов §7.13 (страница «📐 Конструкции»), или ссылка на «📐 Лейауты»;
// (в) индекс тем в начале §6 и заголовки §6.N совпадают в обе стороны (L-103);
// (г) снятые формулировки (решение заменено позднее) не вернулись в текст — вне «цитат» и ~~зачёркнутого~~;
// (д) скан «или»: два набора через «или» в строке правила без условия выбора — ошибка (одна задача — один способ, правило 5 CLAUDE.md);
// (е) порог мастера §4.4: «шаги в одном окне» — только у сценария из строки «Исключение порога» §4.4 и со ссылкой на неё (E-466).
// Запуск: node scripts/patterns-check.mjs [--report]  (--report печатает все строки с «или» между наборами).
import fs from 'node:fs';

const text = fs.readFileSync('docs/patterns.md', 'utf8');
const manifest = JSON.parse(fs.readFileSync('docs/ds-manifest.json', 'utf8'));
const setNames = new Set(manifest.pages.flatMap((p) => p.sets.map((s) => s.name)));
const errors = [];
const report = process.argv.includes('--report');

// --- секции
const sectionOf = (re) => { const m = text.match(re); if (!m) return ''; const rest = text.slice(m.index + m[0].length); const end = rest.search(/\n## /); return end < 0 ? rest : rest.slice(0, end); };
const s6 = sectionOf(/^## 6\. .*$/m);
const s713 = (() => { const i = text.indexOf('### 7.13 '); const j = text.indexOf('\n### 7.12 ', i); return i < 0 ? '' : text.slice(i, j < 0 ? undefined : j); })();
if (!s6) errors.push('patterns: нет раздела «## 6.»');
if (!s713) errors.push('patterns: нет реестра образцов «### 7.13»');

// (а) поля паттерна
const FIELDS = ['Правило', 'Пределы', 'Верно', 'Неверно', 'Платформы'];
const heads = [...s6.matchAll(/^### (6\.\d+[a-z]?) (.+)$/gm)];
const bodies = heads.map((m, k) => ({ id: m[1], title: m[2], body: s6.slice(m.index, k + 1 < heads.length ? heads[k + 1].index : undefined) }));
for (const p of bodies) for (const f of FIELDS) if (!new RegExp(`^- \\*\\*${f}[^*]*:\\*\\*`, 'm').test(p.body)) errors.push(`§${p.id} «${p.title}»: нет строки «**${f}:**»`);

// (б) образцы: id кадров «Верно» ∈ реестр §7.13
const registry = new Set([...s713.matchAll(/\b(\d{4}:\d{2,6})\b/g)].map((m) => m[1]));
for (const p of bodies) {
  const line = (p.body.match(/^- \*\*Верно[^*]*:\*\*.*$/m) || [''])[0];
  const ids = [...line.matchAll(/\b(\d{3,6}:\d{2,6})\b/g)].map((m) => m[1]);
  const own = ids.filter((id) => registry.has(id));
  if (!own.length && !/📐 Лейауты/.test(line)) errors.push(`§${p.id}: в «Верно» нет кадра образца из реестра §7.13 (или «📐 Лейауты») — образца нет → задача в таблице «Образцы — задачи»`);
  for (const id of ids) if (/^3\d{3}:/.test(id) && !registry.has(id)) errors.push(`§${p.id}: кадр ${id} в «Верно» не найден в реестре образцов §7.13`);
}

// (в) индекс ↔ заголовки
const intro = s6.slice(0, heads.length ? heads[0].index : undefined);
const indexIds = new Set([...intro.matchAll(/§(6\.\d+[a-z]?)/g)].map((m) => m[1]));
for (const p of bodies) if (!indexIds.has(p.id)) errors.push(`§${p.id}: нет в индексе тем E6 в начале §6`);
for (const id of indexIds) if (!bodies.some((p) => p.id === id)) errors.push(`индекс §6 называет §${id}, а заголовка «### ${id}» нет`);

// (г) снятые формулировки: [регэксп, чем заменено]
const STALE = [
  [/Breadcrumbs не используем/, 'Breadcrumbs — Web, страница объекта (§0.0 п.4, §6.10)'],
  [/период\s*—\s*всегда Chip/, 'период графика — Chip, всей страницы — Segmented (§0.0, E-287)'],
  [/меню \(Sheet\), не Tab bar/, 'мобильный веб — бургер → Sidebar Fullscreen (§1.2)'],
  [/Button XL 56 — только одна главная|кнопки в формах и на welcome — XL/, 'XL у Button снят 03.12 (BUILD-RULES §2): App — L'],
  [/Web Mobile — полный экран, App — Sheet/, 'включение 2FA на Compact — экран-флоу (§6.14)'],
  [/Tertiary \(серая подложка\)/, 'серая подложка — Secondary (контракт Button)'],
  [/`Table row` с раскрытием/, 'раскрытие на месте не делаем (§0 п.8); Web — Side panel'],
  [/на Compact — Informer/, 'Informer — только App (контракт Toast, §6.7)'],
  [/Padding M \(23\.11, было L/, 'карточка на фоне — Padding L (§2.2)'],
  [/ряд Button Tertiary M × 2/, 'одна Floating + Icon button в меню экрана (§1.5, §3.5)'],
  [/Compact — `Sheet` с тем же составом/, 'форма на Compact — экран (решение 04.12)'],
  [/`Stat card` × 2–4 или одна/, 'Stat strip / Stat card по §7.2'],
  [/столбиком \(WL\) или карусель/, 'шаги на Compact — карусель (§3.11)'],
  [/`Segmented` под графиком \(App\) или над/, 'период — Chip (§0 п.4)'],
  [/Modal \(Web\) или Sheet/, 'объект: Web — страница, Compact — экран Inner (§0.0 п.4)'],
  [/Above в формах; On border — только калькуляторы/, 'подпись поля — §0 п.12 (08.12)'],
];
// журналы — факты и история, не правила: §0.1, §5, §7.11, §7.12, §7.13 (см. «Как читать»)
const cut = (src, from, toRe) => { const i = src.indexOf(from); if (i < 0) return src; const rest = src.slice(i + from.length); const j = rest.search(toRe); return src.slice(0, i) + (j < 0 ? '' : rest.slice(j)); };
let rules = text;
rules = cut(rules, '\n## 0.1 ', /\n## /);
rules = cut(rules, '\n## 5. ', /\n## (?!5)/);
rules = cut(rules, '\n### 7.11 ', /\n### /);
rules = cut(rules, '\n### 7.13 ', /\n### 7\.12 /);
rules = cut(rules, '\n### 7.12 ', /\n### /);
const clean = rules.replace(/«[^«»\n]*»/g, '«»').replace(/~~[^~\n]*~~/g, '');
for (const [re, hint] of STALE) {
  const m = clean.match(new RegExp(re.source, 'g'));
  if (m) errors.push(`снятая формулировка «${m[0]}» (${m.length}) — ${hint}`);
}

// (д) «или» между наборами в строке правила без условия выбора
const DESCRIPTIVE = /^\s*(?:- )?\*\*(?:Где|Расхожд|Источник|Основной майнинг|Сверка|В продукте|Продукты|Образец|Не путать|Связь|Неверно)|^\s*- (?:Расхождения продуктов|Основной майнинг)|^\|/;
const CONDITION = /когда|если|по числу|по вьюпорту|по задаче|по контракту|по правилу|до \d|от \d|больше|меньше|только|без деталей|\((?:Web|Compact|App)\)|(?:Web|Compact|App|мобильный веб) —/i;
const orLines = [];
clean.split('\n').forEach((line, n) => {
  if (DESCRIPTIVE.test(line)) return;
  for (const m of line.matchAll(/`([^`]+)`[^`.;]{0,40}?\sили\s[^`.;]{0,20}?`([^`]+)`/g)) {
    const a = m[1].replace(/ (?:[A-Z]{1,2}|[A-Z][a-z]+=.*)$/, ''); const b = m[2].replace(/ (?:[A-Z]{1,2}|[A-Z][a-z]+=.*)$/, '');
    if (!setNames.has(a) || !setNames.has(b) || a === b) continue;
    const ctx = line.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40); // условие — рядом с парой, а не где-то в строке
    const ok = CONDITION.test(ctx);
    orLines.push({ ok, where: `patterns.md (строка правил ${n + 1})`, pair: `${a} или ${b}` });
    if (!ok) errors.push(`«${a}» или «${b}» без условия выбора: ${line.trim().slice(0, 140)}`);
  }
});

// (е) порог мастера §4.4 (E-466, L-109): «шаги в одном окне» (Web-окно на 3+ шага) — только у сценариев из строки «Исключение порога» §4.4
const excLine = (text.match(/^- Исключение порога[^\n]*$/m) || [''])[0];
const excNames = [...excLine.matchAll(/включение ([A-Za-zА-Яа-я0-9]+)/g)].map((m) => m[1]);
if (!excLine) errors.push('§4.4: нет строки «- Исключение порога …» — порог мастера без перечня исключений');
let oneWindow = 0;
clean.split('\n').forEach((line) => {
  if (!/шаги в одном окне/.test(line)) return; oneWindow++;
  if (!excNames.some((x) => line.includes(x))) errors.push(`«шаги в одном окне» вне исключений порога §4.4 (${excNames.join(', ') || 'нет'}): ${line.trim().slice(0, 140)}`);
  if (!/^- Исключение порога/.test(line) && !/§4\.4|исключени/i.test(line)) errors.push(`«шаги в одном окне» без ссылки на исключение порога §4.4: ${line.trim().slice(0, 140)}`);
});

if (report) for (const o of orLines) console.log(`${o.ok ? 'с условием' : 'БЕЗ условия'} · ${o.pair}`);
if (errors.length) { console.error(`patterns-check: ${errors.length} ошибок\n` + errors.join('\n')); process.exit(1); }
console.log(`patterns-check: ок — «шаги в одном окне»: ${oneWindow} (все — исключения §4.4: ${excNames.join(', ')}); паттернов §6: ${bodies.length} (поля ${FIELDS.length}/${FIELDS.length}), кадров в реестре §7.13: ${registry.size}, снятых формулировок: 0 из ${STALE.length}, «или» между наборами: ${orLines.length} (все с условием выбора)`);
