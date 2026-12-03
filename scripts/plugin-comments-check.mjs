// Проверка текстов плагинов в scripts/figma/*.plugin.js: однострочный комментарий «//» не должен прятать код после себя.
// Генератор борд живёт длинными строками; комментарий в середине строки съедает остаток (03.12: в 12 не вставлялся экземпляр в кадр 560).
// См. docs/LESSONS.md#l-058. Запуск: node scripts/plugin-comments-check.mjs — код 1 при находке.
import fs from 'node:fs';
import path from 'node:path';
const dir = 'scripts/figma';
const bad = [];
// Грубый разбор строки: пропускаем строки в кавычках и регулярные выражения не трогаем — ищем «//» вне '…' и "…".
const commentAt = (l) => { let q = null; for (let i = 0; i < l.length - 1; i++) { const c = l[i]; if (q) { if (c === '\\') { i++; continue; } if (c === q) q = null; continue; } if (c === "'" || c === '"' || c === '`') { q = c; continue; } if (c === '/' && l[i + 1] === '/' && l[i - 1] !== ':' && l[i - 1] !== '\\') return i; } return -1; };
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.plugin.js'))) {
  fs.readFileSync(path.join(dir, f), 'utf8').split('\n').forEach((l, n) => {
    const k = commentAt(l); if (k < 0) return;
    const tail = l.slice(k + 2);
    // Код после комментария: вызов или объявление после «; » или «) ».
    if (/[;)]\s+(add|const|let|await|if|for|return|[a-zA-Z_$][\w$]*\.[a-zA-Z_$][\w$]*\s*\()\b/.test(tail) && /\(/.test(tail.split(/[;)]\s+/).slice(1).join(' '))) bad.push(`${f}:${n + 1}: код после «//» — ${tail.trim().slice(0, 80)}`);
  });
}
if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
console.log('plugin-comments-check: ок');
