<!-- generated: scripts/cds-registry.mjs из контракта; руками не править -->
# Step progress

Полоска из 3–7 равных сегментов: сколько шагов пройдено в линейной последовательности без названий. Источник — legacy «slider counter» (DS Web и DS App); в Tooltip tour шаги считает Page indicator, Step progress никуда не вложен.

**Статус: —**

**Кода нет** (React — absent, Vue — absent, DSP Vue — unknown, Flutter — unknown). Карточка — спецификация из Figma и контракта: в режиме Concept собирать по анатомии на токенах и классах `emcd-*` соседних компонентов, в спецификации переноса — строка «отклонение: нет кода»; в режиме Production-ready не брать.

**Оси (Figma «Step progress»):** Count 3 · 4 · 5 · 6 · 7 (по умолчанию 3); Step 1 · 2 · 3 · 4 · 5 · 6 · 7 (по умолчанию 1).

**Когда какой:**
- Count: число шагов сценария, 3–7.
- Step: номер текущего шага, 1…Count; пройденные и текущий — `control/checked`, остальные — `control/track`. Step больше Count не бывает (матрица 25 из 35).
- Ширина — на всю ширину контейнера, сегменты поровну; высота — `size/track/sm`.

**Анатомия:**
- Корень — горизонтальный ряд, зазор `space/4`, высота `size/track/sm` → Count × `_Step segment` (State Done / Current — `control/checked`, Upcoming — `control/track`; `radius/chip`, высота `size/track/sm`).

**Состояния:** нет: неинтерактивный элемент
- Своих состояний нет; оси State нет. Состояние каждого сегмента (Done / Current / Upcoming) задаёт ось Step.

**Поведение и движение:**
- Статичен.

**Доступность:**
- Полоска декоративна (`aria-hidden`); позиция — текстом «Шаг 2 из 5» рядом или для читалки.
- Смысл не только цветом: число шагов и текущий шаг передаёт текст.

**Платформы:**
- Размеры и плотность — из режима Platform (Web · Mobile web · iOS · Android); цвета от платформы не зависят.

**API будущего кода (имена по правилам Figma → код):** `StepProgress` / `DsStepProgress` — `count`: 3 | 4 | 5 | 6 | 7; `step`: 1 | 2 | 3 | 4 | 5 | 6 | 7.

**Токены (5):** `control/checked`, `control/track`, `radius/chip`, `size/track/sm`, `space/4`.
