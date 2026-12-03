# Spinner

> 22.11: в Figma — Progress circle · Mode=Indeterminate (Spinner, Progress circle и Circle timer слиты); размеры XS 16 · S 20 · M 24. В коде — `Spinner`.

> **MAJOR для потребителей (03.12):** `size` = Figma: `xs` 16 · `s` 20 · `m` 24 (было `s` · `m` · `l`); по умолчанию 24. При обновлении: `s` → `xs`, `m` → `s`, `l` → `m`; без `size` — передать `xs`, чтобы остался 16.

Индикатор загрузки: действие идёт, длительность неизвестна.

**Оси (как в Figma Progress circle · Mode=Indeterminate):** Size XS · S · M — в коде `size` xs · s · m.

**Когда какой:** размер — по соседней иконке или тексту: XS 16 `icon-size-sm`, S 20 `icon-size-control` (как иконка в контроле), M 24 `icon-size-lg`. В кнопке — свойство Loading у Button, ширина кнопки не меняется.

**Когда нет:** загрузка данных — Skeleton; известная доля — Progress; линия во всю ширину блока — Progress Mode = Indeterminate.

**Правила:** один спиннер на блок; цвет — от родителя (`currentColor`, по умолчанию `text-primary`): дорожка 20 %, дуга 100 %. Дольше 10 с — добавить текст, что происходит. Не делаем: несколько спиннеров в блоке, свой цвет.

**Состояния:** нет. «Уменьшить движение» — вращение медленнее.

**Доступность:** `role="status"` + `aria-label` («Загрузка»); у родителя — `aria-busy`.

По умолчанию `size="m"` — 24, как умолчание Figma (Progress circle M). 03.12: имена размеров кода = Figma (было s · m · l = 16 · 20 · 24, теперь xs · s · m); MAJOR: `size="s"` → `"xs"`, `"m"` → `"s"`, `"l"` → `"m"`, классы `--m` → `--s`, `--l` → `--m`.

Классы: `emcd-spinner [emcd-spinner--{s|m}]` (без модификатора — XS 16).
