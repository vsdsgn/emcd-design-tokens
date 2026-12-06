// Свойства, привязанные не во всех вариантах набора по замыслу (03.12): у части вариантов слоя нет по смыслу.
// Такое свойство не считается «не привязано везде» (сводка манифеста), в контракте — пометка «так задумано».
// Новая запись — только с причиной; набор: { свойство: причина }.
export const PARTIAL_BOUND = {
  Sparkline: { 'End point': 'только линейные типы (Line, Area): у столбиков и составных типов точки конца нет' },
  'Page header': {
    'Show tabs': 'Content=Tabs only (06.12, E-056): вкладки — само содержимое шапки, слот Tabs показан всегда; свойство действует в Content=Title',
    Title: 'Content=Tabs only (06.12, E-056): заголовка нет — Tabs раздела вместо заголовка (D2, прод 80)',
    Subtitle: 'Content=Tabs only: подзаголовка нет', 'Show subtitle': 'Content=Tabs only: подзаголовка нет', Breadcrumbs: 'Content=Tabs only: крошек нет (верхний уровень раздела)',
  },
  'Stat strip': { 'Show captions': 'Hero (03.12, 1:1 App 112802:82270): подписей под значениями нет — caption скрыт вариантом; свойство действует в Row и Stack' },
};
export const partialOk = (set, prop) => !!(PARTIAL_BOUND[set] && PARTIAL_BOUND[set][prop]);
