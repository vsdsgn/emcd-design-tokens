# Text block

Текстовый блок «заголовок + описание» — 1:1 из legacy DS Web baseTextComp / text with description.

**Оси (как в Figma «🟠 Text block»):** Size M · S × Order Title first · Description first (бывший invert); Show description.

**Размеры:** M — заголовок Label/LG 16 + описание Body/MD 14; S — Label/MD 14 + Body/SM 12; зазор 2. Заголовок `text/primary`, описание `text/secondary`.

**Когда использовать:** подпись к блоку данных, пункт настроек, строка в карточке без интерактива. **Когда нет:** строка списка с действием — List item; пара «ключ — значение» — Key-value row; заголовок раздела — Section header.

Классы: `emcd-text-block [--s]`, `__title`, `__desc`.
