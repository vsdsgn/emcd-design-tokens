# Ответы разработчику — 01.12

## Сделано в Figma (после Publish Components)
- Pagination: «…» — слой ellipsis в Pagination, не вариант Pagination item (описание Pagination item поправлено); размеры ellipsis на токенах: S — size/media/sm × control/height/sm, M — size/media/md × control/height/md.
- Key-value row: толщина Leader — border/width/default; пунктир 1 / 3 и maxWidth 200 у key / value — в реестре исключений (Plugin API не привязывает dashPattern и maxWidth текста).
- Chart metric: maxWidth 228 — та же строка реестра.
- Icon button: тултип — экземпляр общего Tooltip (12/16, радиус 16, высота 36), по центру над кнопкой; свой слой удалён.
- Спиннер в Button / Icon button: размер через ось Size у Progress circle (16 → XS, 20 → S, 24 → M), не растяжение.
- Promo card: обводка не входит в раскладку у всех тонов — сдвига на 1 px нет.
- Action bar: в описании Secondary + Primary.
- Date range field: формат «дд.мм.гг» и в правилах, и в макете.
- Table row / Table cell: описания уже 64 (size/row/lg) / 48 — обновите билд после Publish.
- Input amount: шеврон icon/primary — намеренно: кнопка монеты — Secondary Default (обычный цвет текста и иконки).
- Sidebar Layout=Full: баннер заменён на Promo card S (картинку передаёт продукт) — legacy-экземпляров внутри больше нет.
- Старый Tab bar — deprecated (в архиве), используйте Tab bar с осью Selected.

## Решения по вопросам
1. Chip: одиночный выбор — контейнер role=radiogroup в коде, отдельный ChipGroup в Figma не делаем (это раскладка); множественный / переключатель — aria-pressed.
2. Page indicator: правильное — одна остановка Tab на весь индикатор, стрелки ← → листают; точки — не отдельные кнопки. Описание _Page dot приведём к этому.
3. Скелетон в тёмной: блик не виден — согласен, правка токенов skeleton/* ждёт решения Стефана по уровням (OPEN-QUESTIONS, «уровни светлой темы»); до неё — блик white 8 % поверх base допустим в коде.
4. Тултип Icon button — общий Tooltip (12/16, радиус 16, высота 36).
5. Спиннер — см. выше.
6. Tooltip tour Accent «Пропустить»: Hover / Pressed — тот же слой состояния state/layer 6 / 10 %, текст text/on-accent не меняется. Подложка: затемнение с вырезом (spotlight) под элемент шага, радиус выреза = радиус элемента + 4; пока элемент не найден — тур не показываем.
7. Chart tooltip «вне нормы»: да, видимый знак — icon/alert-triangle 12 перед значением (цвет — тона), текст для читалки оставить.
8. Address: да, полный адрес в тултипе и при фокусе с клавиатуры.
9. Range bars: до 12 периодов; больше — агрегируем (недели → месяцы) или горизонтальный скролл графика.
10. Цифры: расширяем — латинские цифры во всех локалях, включая fa, bn, hi и арабскую.
