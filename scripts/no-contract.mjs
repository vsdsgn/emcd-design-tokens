// «Когда использовать» / «Когда нет» для опубликованных наборов без контракта (шаблон экрана — не Base).
// Общий источник для scripts/agent-tree.mjs (дерево §7.5) и scripts/when-check.mjs (сверка с описаниями Figma, E-297).
export const NO_CONTRACT = {
  'Status screen': ['статус всей страницы на Web без окна — доступ закрыт, ссылка устарела, итог мастера-страницы (шаблон экрана в Layout / Web Page=Status, не Base; patterns §3.8, §4.7).', 'итог операции из окна (вывод, сохранение) — то же окно, Modal Header=Illustration (§3.8); результат мелкого действия — Toast; пустой раздел — Empty state; Compact — `Layout / Compact` Kind=Status со Status screen · Fullscreen / · Details (§3.8, E-395).'],
};
