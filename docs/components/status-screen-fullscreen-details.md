# Status screen · Fullscreen · Details — контракт · draft (2026-12-08)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/contracts/status-screen-fullscreen-details.json` (источники — `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs`) — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Status screen · Fullscreen · Details`. Status: draft. Level: organism.
- Figma: Components, страница «Status screen · Fullscreen» (`2730:3251`), набор `2730:8687`. Платформы: Web, Mobile web, iOS, Android.
- Системные контракты (`docs/contracts-system/`): Semantic indicator (`semantic-indicator.md`), Action placement (`action-placement.md`), Adaptivity (`adaptivity.md`), Financial operations (`financial-operations.md`), Accessibility (`accessibility.md`).

## 2. Intent
- Полноэкранный экран результата операции со строками деталей на токенах DS (Base, 07.12, E-340): иллюстрация status + Status, заголовок, описание, Key-value row на surface/level-1, Button L; legacy DS App «status screen» — только исходник.
- Когда использовать: итог операции с деньгами на Compact (App и мобильный веб), где важны детали — вывод, обмен, перевод: сумма и строки (комиссия, адрес, хеш, дата); каркас Layout / Compact Kind=Status (patterns §0 п. 9, §1.7).
- Когда нет: деталей нет — Status screen · Fullscreen; Web — итог в окне формы (Modal Header=Illustration) или Layout / Web Page=Status (§3.8); статус всей страницы — Empty state L; настройки и мелкие действия — Toast.
- Правило выбора варианта: не описано — заполнить при переводе в beta.

## 3. Anatomy
- Слои с токенами: `top`, `Icon button`, `hero`, `Status`, `text`, `title`, `description`, `details`, `Key-value row`, `Action bar`.
- Вложено: `OS status bar` ×4, `Icon button` ×4, `status` ×4, `Status` ×4, `Key-value row` ×16, `Action bar` ×4, `Home indicator` ×4.
- Служебные слои (вариантов из 4): кольцо фокуса 0 · зона Web 0 · зона касания 0 · безопасное поле 0.

## 4. States
- Оси State нет.

## 5. Properties
Оси (варианты):

| Ось | Значения | По умолчанию |
|---|---|---|
| Status | success · danger · warning · waiting | success |

Матрица полная: 4 вариантов.

## 6. Content / slots
- Заголовок — до 2 строк, текст — до 3 строк, дальше «…» (03.12)
- строки итога: подпись и пояснение — одна строка ≤ 120, «…»; значение — одна строка, не усекается (до 8 знаков после запятой)
- подпись кнопки — одна строка, «…»; примечание под кнопкой — до 2 строк
- «История» — одна строка ≤ 240

## 7. Events
- Не описано: заполнить при переводе в beta.

## 8. Behavior
- Не описано: заполнить при переводе в beta.

## 9. Accessibility
- Не описано: заполнить при переводе в beta.

## 10. Tokens
- `корень`: заливка / цвет `surface/level-0`.
- `top`: отступы `layout/margin`, `space/12`.
- `Icon button`: интервал `space/6`; высота `control/height/md`; радиус `radius/control`; ширина `control/height/md`.
- `hero`: интервал `space/12`; отступы `layout/margin`, `space/24`.
- `Status`: интервал `space/8`.
- `text`: интервал `space/8`.
- `title`: заливка / цвет `text/primary`; типографика `font-weight/bold`, `font/family/display`, `type/display/md`.
- `description`: заливка / цвет `text/secondary`; типографика `font-weight/regular`, `font/family/text`, `type/body/md`.
- `details`: заливка / цвет `surface/level-1`; интервал `space/8`; отступы `surface/padding/md`; радиус `radius/container`.
- `Key-value row`: интервал `space/16`; мин. ширина `size/row/content-min`; отступы `space/8`.
- `Action bar`: заливка / цвет `surface/level-0`; интервал `space/8`; отступы `space/16`, `space/24`.
- Значений без переменной: 8 (напр. `(root):w=375`, `(root):h=812`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Status screen · Fullscreen · Details`, вариантов 4 из 4; оси: Status.
- Борда: «Status screen · Fullscreen — борда · шаблон v3», разделов 9.
- Описание: 834 знаков, разделы: Status: Level: Base (07. Когда использовать: Когда нет:

## 13. Code projection
Кода в репо пока нет; прод (DSP / ui-emcd-web, Flutter) недоступен (`docs/dsp-check-2026-11-12.md`). Ожидаемый API по правилам имён `scripts/parity.mjs`.

- Vue: `<DsStatusScreenFullscreenDetails>`; Flutter: `DsStatusScreenFullscreenDetails`.
- Props: `status`: success | danger | warning | waiting.

## 14. Acceptance (2026-12-08)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
