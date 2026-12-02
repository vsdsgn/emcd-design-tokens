# Empty state

Пустое состояние: иллюстрация, заголовок «что случилось», текст «что сделать» и действия.

**Оси (как в Figma «🟡 Empty state»):** Size L · M · S × Layout Vertical · Horizontal (S — только Vertical); Show text, Show illustration, Show actions, Dashed background; слоты Illustration, Actions.

**Когда какой:** L — страница / раздел целиком (иллюстрация 200, до двух кнопок: Primary M + Secondary M); M — внутри карточки / таблицы (96, одна Secondary S); S — строка списка / поиска без иллюстрации (Button Link S «Сбросить фильтры»).

**Иллюстрация (30.11):** в библиотеке — только место «media (заменить)» (L 200 × 200, M 96 × 96, заглушка `surface/disabled`, `radius/container`). Содержимое передаёт продукт (`illustration`): растр, вектор (Illustrations) или видео; размер слота сохраняется.

**Правила:** заголовок — что случилось, текст — что сделать, одно предложение. Dashed background (`dashed`) — пунктир `border/default` вокруг пустой области.

**Доступность:** заголовок — уровень раздела (`titleLevel`, по умолчанию h3); иллюстрация декоративная (`aria-hidden`).

Классы: `emcd-empty --{l|m|s} [--horizontal] [--dashed]`, `__media`, `__placeholder`, `__column`, `__text`, `__title`, `__desc`, `__actions`.
