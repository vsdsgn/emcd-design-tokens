# Checkbox

Множественный выбор, согласие с условиями, выбор строк таблицы.

**Оси (как в Figma «🟡 Checkbox»):** Status — Off · On · Indeterminate; Tone — Default · Danger; Size — S · M; Control position — Start (по умолчанию) · End (в RTL зеркалится); State — Default · Hover · Pressed · Disabled. Свойства: Label, Description.

**Когда какой:** Indeterminate — только у «выбрать все» и родителя группы. Tone · Danger — ошибка проверки (обязательное согласие не отмечено), рядом текст ошибки. Size M — подпись 16/24 (формы, настройки); S — 14/20 (таблицы, плотные списки); коробочка 20 в обоих. Control position · Start — списки и формы; End — строки настроек с подписью на всю ширину; в одной группе — одинаково.

**Когда нет:** Мгновенное включение настройки — Toggle; один из нескольких — Radio; 8 и больше вариантов — Multiselect.

**Правила:** без отрицательных формулировок («Не присылать»); чекбокс не запускает действие сразу. Подпись переносится, коробочка остаётся у первой строки; ширина строки ≤ 480 px. «Всё умещается» (03.12): подпись — одна строка «…» (полный текст — `title` / Tooltip), описание — до 2 строк «…». Сейчас — по согласию: класс `emcd-fit` на `<html>` или контейнере; без него текст переносится, как раньше. По умолчанию — в следующем major (`docs/migration/next-major.md`, NM-08).

**Состояния:** Hover и Pressed — слой `state-layer` 6 % / 10 % на коробочке, Pressed — масштаб 0.96 за 120 мс. Disabled — `control-surface-disabled`, тексты `text-disabled`.

**Доступность:** нативный `<input type="checkbox">` внутри `<label>` — зона нажатия вся строка; фокус — кольцо 2 px `border-focus-ring` с зазором 2 px на коробочке; ошибка — `aria-invalid` и `aria-describedby` на текст ошибки. Хаптик `selection` (App).

Классы: `emcd-check [emcd-check--s] [emcd-check--end] [emcd-check--danger]`; внутри — `input`, `emcd-check__text` (подпись и `emcd-check__desc`). Indeterminate — свойство `indeterminate` у `input`.
