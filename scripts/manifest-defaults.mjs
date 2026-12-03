// Вариант по умолчанию (defaultVariant — первый вариант набора) в docs/ds-manifest.json без пересъёмки страниц (03.12).
// Вход: JSON {"sets": {"<id набора>": {"Ось": "значение", …}}} — ответ чтения Figma (use_figma: set.defaultVariant.variantProperties
// по id наборов манифеста). Новые снимки scripts/figma/manifest.plugin.js и manifest-bases.plugin.js пишут defaultVariant сами.
// Запуск: node scripts/manifest-defaults.mjs <файл.json>. Проверка контрактов — node scripts/defaults-check.mjs.
import fs from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('usage: node scripts/manifest-defaults.mjs <defaults.json>'); process.exit(1); }
const F = JSON.parse(fs.readFileSync(file, 'utf8')).sets;
const M = JSON.parse(fs.readFileSync('docs/ds-manifest.json', 'utf8'));
let n = 0; const miss = [];
const put = (s) => {
  if (!s.axes || !Object.keys(s.axes).length) return;
  const d = F[s.id]; if (!d) { miss.push(s.name); return; }
  const bad = Object.keys(s.axes).filter((a) => !s.axes[a].includes(d[a]));
  if (bad.length) throw new Error(`${s.name}: умолчание ${JSON.stringify(d)} не из значений осей ${bad.join(', ')}`);
  s.defaultVariant = Object.fromEntries(Object.keys(s.axes).map((a) => [a, d[a]])); n++;
};
for (const p of M.pages) for (const s of p.sets) put(s);
for (const b of M.bases || []) for (const s of b.sets || []) put(s);
fs.writeFileSync('docs/ds-manifest.json', JSON.stringify(M, null, 1));
console.log(`manifest-defaults: записано ${n}${miss.length ? `, нет в файле: ${miss.join(', ')}` : ''}`);
