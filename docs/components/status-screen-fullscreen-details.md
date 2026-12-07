# Status screen · Fullscreen · Details — контракт · draft (2026-12-07)

Заготовка: собрана автоматически, набор в Figma не менялся и по критерию «Готово» не проверялся. В макеты и код не брать.
Собрано `scripts/contract-build.mjs` из `docs/ds-manifest.json`, `scripts/contract-draft-data.txt` (выжимка описания набора в Figma) и `scripts/draft-findings.mjs` — править там, не здесь.
При переводе в beta: запись в `scripts/contract-data.mjs` (разделы 2–4, 6–9, 11, 15), правки из раздела 14, плагины и стенд. Схема — `docs/component-contract.md`.

## 1. Identity
- Набор: `Status screen · Fullscreen · Details`. Status: draft. Level: organism.
- Figma: Components, страница «Status screen · Fullscreen» (`2730:3251`), набор `2730:8687`. Платформы: Web, Mobile web, iOS, Android.

## 2. Intent
- Полноэкранный экран результата операции со строками деталей — 1:1 из legacy DS App «status screen» (01.12).
- Когда использовать: итог операции с деньгами на Compact (App и мобильный веб), где важны детали — вывод, обмен, перевод: сумма и строки (комиссия, адрес, хеш, дата); каркас Layout / Compact Kind=Status (patterns §0 п. 9, §1.7); пока набор draft (тёмный legacy-вид, E-316) — экран Kind=Flow без Top bar по образцу §3.8.
- Когда нет: деталей нет — Status screen · Fullscreen; Web — итог в окне формы (Modal Header=Illustration) или Layout / Web Page=Status (§3.8); статус всей страницы — Empty state L; настройки и мелкие действия — Toast.
- Правило выбора варианта: не описано — заполнить при переводе в beta.

## 3. Anatomy
- Слои с токенами: `modal header / fullscreen`, `Modal bar`, `Solid`, `Vector`, `divider`, `margin`, `fade`, `Ellipse 2899`, `title`, `text`, `.sum list group`, `label string`, `Ellipse 2`, `line`, `value string`, `description string`, `button group`, `bg`, `Button`, `Send more`, `home indicator`, `Сначала прими условия`, `Ellipse 1`, `history`.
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
- `корень`: заливка / цвет `surface/level-1`.
- `modal header / fullscreen`: заливка / цвет `surface/level-1`.
- `Modal bar`: заливка / цвет `surface/level-1`.
- `Solid`: заливка / цвет `icon/on-accent`, `icon/primary`.
- `Vector`: обводка `icon/primary`.
- `divider`: заливка / цвет `border/subtle`.
- `margin`: заливка / цвет `surface/level-1`.
- `fade`: заливка / цвет `status/danger/solid`, `status/success/solid`, `status/warning/solid`, `text/disabled`.
- `Ellipse 2899`: заливка / цвет `surface/inverse`.
- `title`: заливка / цвет `text/on-accent`; типографика `font-weight/bold`, `font/family/display`, `type/display/md`.
- `text`: заливка / цвет `text/on-accent`, `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `.sum list group`: заливка / цвет `surface/level-2`.
- `label string`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `Ellipse 2`: заливка / цвет `icon/on-accent`.
- `line`: обводка `border/subtle`.
- `value string`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/md`.
- `description string`: заливка / цвет `text/tertiary`; типографика `font-weight/medium`, `font/family/text`, `type/label/sm`.
- `button group`: заливка / цвет `surface/level-1`.
- `bg`: заливка / цвет `surface/level-1`.
- `Button`: заливка / цвет `action/primary/default`.
- `Send more`: заливка / цвет `text/primary`; типографика `font-weight/medium`, `font/family/text`, `type/label/lg`.
- `home indicator`: заливка / цвет `surface/level-1`.
- `Сначала прими условия`: типографика `font-weight/medium`, `font/family/text`, `type/label/sm`.
- `Ellipse 1`: заливка / цвет `border/subtle`.
- `history`: заливка / цвет `border/subtle`.
- Значений без переменной: 464 (напр. `(root):w=375`, `(root):h=812`, `Border:s=#ffffff`, `Border:r=2.67`).

## 11. Platforms
- Не описано: заполнить при переводе в beta.

## 12. Figma projection
- Набор `Status screen · Fullscreen · Details`, вариантов 4 из 4; оси: Status.
- Борда: «Status screen · Fullscreen — борда · шаблон v3», разделов 9.
- Описание: 856 знаков, разделы: Status: Level: Когда использовать: Когда нет:

## 13. Code projection
Кода в репо пока нет; прод (DSP / ui-emcd-web, Flutter) недоступен (`docs/dsp-check-2026-11-12.md`). Ожидаемый API по правилам имён `scripts/parity.mjs`.

- Vue: `<DsStatusScreenFullscreenDetails>`; Flutter: `DsStatusScreenFullscreenDetails`.
- Props: `status`: success | danger | warning | waiting.

## 14. Acceptance (2026-12-07)
- Плагины `audit`, `variables-check`, `audit-parity` и стенд не прогонялись: набор draft.
- Замечания по манифесту (`npm run draft-audit`) — что мешает перевести в beta:
  - DESC: нет: Правила:, A11y:
  - RAW: `Border:s=#ffffff`, `Border:r=2.67`, `Border:sw=1`, `Border:o=0.35` и ещё 24

## 15. Migration
- Legacy: не указано в описании набора — искать в `docs/migration/components.csv`, DS Web / App и продуктах
