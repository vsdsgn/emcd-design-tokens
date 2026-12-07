# APCA-отчёт по токенам

Сгенерировано `scripts/apca-check.py` из `build/json`. Вторая метрика рядом с WCAG (`a11y-check.py`): WCAG 2.2 остаётся базой, APCA ловит то, что WCAG пропускает (светлый серый текст в тёмной теме, тонкий текст на средних тонах). Уровни по |Lc|: 90 желательно для основного текста, 75 минимум для основного, 60 для вторичного, 45 для крупного текста, иконок и графики, 30 для placeholder и disabled.

## Сводка

| Набор | Пар | Ниже по APCA | Ниже по WCAG | WCAG ok, APCA ниже | APCA ok, WCAG ниже |
|---|---|---|---|---|---|
| emcd.dark.android | 79 | 64 | 0 | 64 | 0 |
| emcd.light.android | 79 | 10 | 0 | 10 | 0 |
| geometria.dark.android | 79 | 64 | 0 | 64 | 0 |
| geometria.light.android | 79 | 10 | 0 | 10 | 0 |
| wl-default.dark.android | 79 | 64 | 0 | 64 | 0 |
| wl-default.light.android | 79 | 10 | 0 | 10 | 0 |

## emcd.dark.android

| Роль | Фон | Lc | Нужно | WCAG | Нужно | Итог |
|---|---|---|---|---|---|---|
| textSecondary | surfaceLevel0 | 44 | 75 | 6.48 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceLevel0 | 34 | 60 | 4.96 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceLevel0 | 40 | 75 | 5.66 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel0 | 40 | 75 | 5.66 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel0 | 43 | 75 | 6.20 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel0 | 41 | 75 | 5.99 | 4.5 | WCAG ok, APCA ниже |
| textWarning | surfaceLevel0 | 45 | 75 | 6.48 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel0 | 40 | 75 | 5.66 | 4.5 | WCAG ok, APCA ниже |
| iconSecondary | surfaceLevel0 | 44 | 45 | 6.48 | 3 | WCAG ok, APCA ниже |
| iconTertiary | surfaceLevel0 | 34 | 45 | 4.96 | 3 | WCAG ok, APCA ниже |
| iconAccent | surfaceLevel0 | 40 | 45 | 5.66 | 3 | WCAG ok, APCA ниже |
| iconDanger | surfaceLevel0 | 43 | 45 | 6.20 | 3 | WCAG ok, APCA ниже |
| iconSuccess | surfaceLevel0 | 41 | 45 | 5.99 | 3 | WCAG ok, APCA ниже |
| iconWarning | surfaceLevel0 | 45 | 45 | 6.48 | 3 | WCAG ok, APCA ниже |
| iconInfo | surfaceLevel0 | 40 | 45 | 5.66 | 3 | WCAG ok, APCA ниже |
| borderStrong | surfaceLevel0 | 25 | 45 | 3.77 | 3 | WCAG ok, APCA ниже |
| borderFocus | surfaceLevel0 | 44 | 45 | 6.48 | 3 | WCAG ok, APCA ниже |
| textSecondary | surfaceLevel1 | 45 | 75 | 6.42 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceLevel1 | 36 | 60 | 4.97 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceLevel1 | 39 | 75 | 5.40 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel1 | 39 | 75 | 5.40 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel1 | 43 | 75 | 5.92 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel1 | 41 | 75 | 5.72 | 4.5 | WCAG ok, APCA ниже |
| textWarning | surfaceLevel1 | 44 | 75 | 6.18 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel1 | 39 | 75 | 5.40 | 4.5 | WCAG ok, APCA ниже |
| iconTertiary | surfaceLevel1 | 36 | 45 | 4.97 | 3 | WCAG ok, APCA ниже |
| iconAccent | surfaceLevel1 | 39 | 45 | 5.40 | 3 | WCAG ok, APCA ниже |
| iconDanger | surfaceLevel1 | 43 | 45 | 5.92 | 3 | WCAG ok, APCA ниже |
| iconSuccess | surfaceLevel1 | 41 | 45 | 5.72 | 3 | WCAG ok, APCA ниже |
| iconWarning | surfaceLevel1 | 44 | 45 | 6.18 | 3 | WCAG ok, APCA ниже |
| iconInfo | surfaceLevel1 | 39 | 45 | 5.40 | 3 | WCAG ok, APCA ниже |
| borderStrong | surfaceLevel1 | 27 | 45 | 3.82 | 3 | WCAG ok, APCA ниже |
| textSecondary | surfaceLevel2 | 47 | 75 | 6.22 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceLevel2 | 37 | 60 | 4.88 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceLevel2 | 38 | 75 | 4.98 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel2 | 38 | 75 | 4.98 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel2 | 42 | 75 | 5.45 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel2 | 40 | 75 | 5.27 | 4.5 | WCAG ok, APCA ниже |
| textWarning | surfaceLevel2 | 43 | 75 | 5.69 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel2 | 38 | 75 | 4.98 | 4.5 | WCAG ok, APCA ниже |
| iconTertiary | surfaceLevel2 | 37 | 45 | 4.88 | 3 | WCAG ok, APCA ниже |
| iconAccent | surfaceLevel2 | 38 | 45 | 4.98 | 3 | WCAG ok, APCA ниже |
| iconDanger | surfaceLevel2 | 42 | 45 | 5.45 | 3 | WCAG ok, APCA ниже |
| iconSuccess | surfaceLevel2 | 40 | 45 | 5.27 | 3 | WCAG ok, APCA ниже |
| iconWarning | surfaceLevel2 | 43 | 45 | 5.69 | 3 | WCAG ok, APCA ниже |
| iconInfo | surfaceLevel2 | 38 | 45 | 4.98 | 3 | WCAG ok, APCA ниже |
| borderStrong | surfaceLevel2 | 29 | 45 | 3.81 | 3 | WCAG ok, APCA ниже |
| textSecondary | surfaceLevel3 | 47 | 75 | 5.89 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceLevel3 | 38 | 60 | 4.69 | 4.5 | WCAG ok, APCA ниже |
| textSecondary | surfaceRaised | 47 | 75 | 6.01 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceRaised | 38 | 60 | 4.76 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceRaised | 38 | 75 | 4.66 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceRaised | 38 | 75 | 4.66 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceRaised | 41 | 75 | 5.10 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceRaised | 39 | 75 | 4.93 | 4.5 | WCAG ok, APCA ниже |
| textWarning | surfaceRaised | 43 | 75 | 5.33 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceRaised | 38 | 75 | 4.66 | 4.5 | WCAG ok, APCA ниже |
| iconTertiary | surfaceRaised | 38 | 45 | 4.76 | 3 | WCAG ok, APCA ниже |
| iconAccent | surfaceRaised | 38 | 45 | 4.66 | 3 | WCAG ok, APCA ниже |
| iconDanger | surfaceRaised | 41 | 45 | 5.10 | 3 | WCAG ok, APCA ниже |
| iconSuccess | surfaceRaised | 39 | 45 | 4.93 | 3 | WCAG ok, APCA ниже |
| iconWarning | surfaceRaised | 43 | 45 | 5.33 | 3 | WCAG ok, APCA ниже |
| iconInfo | surfaceRaised | 38 | 45 | 4.66 | 3 | WCAG ok, APCA ниже |
| borderStrong | surfaceRaised | 29 | 45 | 3.75 | 3 | WCAG ok, APCA ниже |

## emcd.light.android

| Роль | Фон | Lc | Нужно | WCAG | Нужно | Итог |
|---|---|---|---|---|---|---|
| textAccent | surfaceLevel0 | 74 | 75 | 5.64 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel0 | 74 | 75 | 5.64 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel0 | 70 | 75 | 5.06 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel0 | 75 | 75 | 5.71 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel0 | 74 | 75 | 5.64 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceLevel2 | 74 | 75 | 5.64 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel2 | 74 | 75 | 5.64 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel2 | 70 | 75 | 5.06 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel2 | 75 | 75 | 5.71 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel2 | 74 | 75 | 5.64 | 4.5 | WCAG ok, APCA ниже |

## geometria.dark.android

| Роль | Фон | Lc | Нужно | WCAG | Нужно | Итог |
|---|---|---|---|---|---|---|
| textSecondary | surfaceLevel0 | 44 | 75 | 6.48 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceLevel0 | 34 | 60 | 4.96 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceLevel0 | 43 | 75 | 6.13 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel0 | 43 | 75 | 6.13 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel0 | 43 | 75 | 6.20 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel0 | 41 | 75 | 5.99 | 4.5 | WCAG ok, APCA ниже |
| textWarning | surfaceLevel0 | 45 | 75 | 6.48 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel0 | 43 | 75 | 6.13 | 4.5 | WCAG ok, APCA ниже |
| iconSecondary | surfaceLevel0 | 44 | 45 | 6.48 | 3 | WCAG ok, APCA ниже |
| iconTertiary | surfaceLevel0 | 34 | 45 | 4.96 | 3 | WCAG ok, APCA ниже |
| iconAccent | surfaceLevel0 | 43 | 45 | 6.13 | 3 | WCAG ok, APCA ниже |
| iconDanger | surfaceLevel0 | 43 | 45 | 6.20 | 3 | WCAG ok, APCA ниже |
| iconSuccess | surfaceLevel0 | 41 | 45 | 5.99 | 3 | WCAG ok, APCA ниже |
| iconWarning | surfaceLevel0 | 45 | 45 | 6.48 | 3 | WCAG ok, APCA ниже |
| iconInfo | surfaceLevel0 | 43 | 45 | 6.13 | 3 | WCAG ok, APCA ниже |
| borderStrong | surfaceLevel0 | 25 | 45 | 3.77 | 3 | WCAG ok, APCA ниже |
| borderFocus | surfaceLevel0 | 44 | 45 | 6.48 | 3 | WCAG ok, APCA ниже |
| textSecondary | surfaceLevel1 | 45 | 75 | 6.42 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceLevel1 | 36 | 60 | 4.97 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceLevel1 | 42 | 75 | 5.85 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel1 | 42 | 75 | 5.85 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel1 | 43 | 75 | 5.92 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel1 | 41 | 75 | 5.72 | 4.5 | WCAG ok, APCA ниже |
| textWarning | surfaceLevel1 | 44 | 75 | 6.18 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel1 | 42 | 75 | 5.85 | 4.5 | WCAG ok, APCA ниже |
| iconTertiary | surfaceLevel1 | 36 | 45 | 4.97 | 3 | WCAG ok, APCA ниже |
| iconAccent | surfaceLevel1 | 42 | 45 | 5.85 | 3 | WCAG ok, APCA ниже |
| iconDanger | surfaceLevel1 | 43 | 45 | 5.92 | 3 | WCAG ok, APCA ниже |
| iconSuccess | surfaceLevel1 | 41 | 45 | 5.72 | 3 | WCAG ok, APCA ниже |
| iconWarning | surfaceLevel1 | 44 | 45 | 6.18 | 3 | WCAG ok, APCA ниже |
| iconInfo | surfaceLevel1 | 42 | 45 | 5.85 | 3 | WCAG ok, APCA ниже |
| borderStrong | surfaceLevel1 | 27 | 45 | 3.82 | 3 | WCAG ok, APCA ниже |
| textSecondary | surfaceLevel2 | 47 | 75 | 6.22 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceLevel2 | 37 | 60 | 4.88 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceLevel2 | 41 | 75 | 5.39 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel2 | 41 | 75 | 5.39 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel2 | 42 | 75 | 5.45 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel2 | 40 | 75 | 5.27 | 4.5 | WCAG ok, APCA ниже |
| textWarning | surfaceLevel2 | 43 | 75 | 5.69 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel2 | 41 | 75 | 5.39 | 4.5 | WCAG ok, APCA ниже |
| iconTertiary | surfaceLevel2 | 37 | 45 | 4.88 | 3 | WCAG ok, APCA ниже |
| iconAccent | surfaceLevel2 | 41 | 45 | 5.39 | 3 | WCAG ok, APCA ниже |
| iconDanger | surfaceLevel2 | 42 | 45 | 5.45 | 3 | WCAG ok, APCA ниже |
| iconSuccess | surfaceLevel2 | 40 | 45 | 5.27 | 3 | WCAG ok, APCA ниже |
| iconWarning | surfaceLevel2 | 43 | 45 | 5.69 | 3 | WCAG ok, APCA ниже |
| iconInfo | surfaceLevel2 | 41 | 45 | 5.39 | 3 | WCAG ok, APCA ниже |
| borderStrong | surfaceLevel2 | 29 | 45 | 3.81 | 3 | WCAG ok, APCA ниже |
| textSecondary | surfaceLevel3 | 47 | 75 | 5.89 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceLevel3 | 38 | 60 | 4.69 | 4.5 | WCAG ok, APCA ниже |
| textSecondary | surfaceRaised | 47 | 75 | 6.01 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceRaised | 38 | 60 | 4.76 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceRaised | 41 | 75 | 5.05 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceRaised | 41 | 75 | 5.05 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceRaised | 41 | 75 | 5.10 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceRaised | 39 | 75 | 4.93 | 4.5 | WCAG ok, APCA ниже |
| textWarning | surfaceRaised | 43 | 75 | 5.33 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceRaised | 41 | 75 | 5.05 | 4.5 | WCAG ok, APCA ниже |
| iconTertiary | surfaceRaised | 38 | 45 | 4.76 | 3 | WCAG ok, APCA ниже |
| iconAccent | surfaceRaised | 41 | 45 | 5.05 | 3 | WCAG ok, APCA ниже |
| iconDanger | surfaceRaised | 41 | 45 | 5.10 | 3 | WCAG ok, APCA ниже |
| iconSuccess | surfaceRaised | 39 | 45 | 4.93 | 3 | WCAG ok, APCA ниже |
| iconWarning | surfaceRaised | 43 | 45 | 5.33 | 3 | WCAG ok, APCA ниже |
| iconInfo | surfaceRaised | 41 | 45 | 5.05 | 3 | WCAG ok, APCA ниже |
| borderStrong | surfaceRaised | 29 | 45 | 3.75 | 3 | WCAG ok, APCA ниже |

## geometria.light.android

| Роль | Фон | Lc | Нужно | WCAG | Нужно | Итог |
|---|---|---|---|---|---|---|
| textAccent | surfaceLevel0 | 72 | 75 | 5.23 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel0 | 72 | 75 | 5.23 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel0 | 70 | 75 | 5.06 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel0 | 75 | 75 | 5.71 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel0 | 72 | 75 | 5.23 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceLevel2 | 72 | 75 | 5.23 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel2 | 72 | 75 | 5.23 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel2 | 70 | 75 | 5.06 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel2 | 75 | 75 | 5.71 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel2 | 72 | 75 | 5.23 | 4.5 | WCAG ok, APCA ниже |

## wl-default.dark.android

| Роль | Фон | Lc | Нужно | WCAG | Нужно | Итог |
|---|---|---|---|---|---|---|
| textSecondary | surfaceLevel0 | 44 | 75 | 6.48 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceLevel0 | 34 | 60 | 4.96 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceLevel0 | 40 | 75 | 5.66 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel0 | 40 | 75 | 5.66 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel0 | 43 | 75 | 6.20 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel0 | 41 | 75 | 5.99 | 4.5 | WCAG ok, APCA ниже |
| textWarning | surfaceLevel0 | 45 | 75 | 6.48 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel0 | 40 | 75 | 5.66 | 4.5 | WCAG ok, APCA ниже |
| iconSecondary | surfaceLevel0 | 44 | 45 | 6.48 | 3 | WCAG ok, APCA ниже |
| iconTertiary | surfaceLevel0 | 34 | 45 | 4.96 | 3 | WCAG ok, APCA ниже |
| iconAccent | surfaceLevel0 | 40 | 45 | 5.66 | 3 | WCAG ok, APCA ниже |
| iconDanger | surfaceLevel0 | 43 | 45 | 6.20 | 3 | WCAG ok, APCA ниже |
| iconSuccess | surfaceLevel0 | 41 | 45 | 5.99 | 3 | WCAG ok, APCA ниже |
| iconWarning | surfaceLevel0 | 45 | 45 | 6.48 | 3 | WCAG ok, APCA ниже |
| iconInfo | surfaceLevel0 | 40 | 45 | 5.66 | 3 | WCAG ok, APCA ниже |
| borderStrong | surfaceLevel0 | 25 | 45 | 3.77 | 3 | WCAG ok, APCA ниже |
| borderFocus | surfaceLevel0 | 44 | 45 | 6.48 | 3 | WCAG ok, APCA ниже |
| textSecondary | surfaceLevel1 | 45 | 75 | 6.42 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceLevel1 | 36 | 60 | 4.97 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceLevel1 | 39 | 75 | 5.40 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel1 | 39 | 75 | 5.40 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel1 | 43 | 75 | 5.92 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel1 | 41 | 75 | 5.72 | 4.5 | WCAG ok, APCA ниже |
| textWarning | surfaceLevel1 | 44 | 75 | 6.18 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel1 | 39 | 75 | 5.40 | 4.5 | WCAG ok, APCA ниже |
| iconTertiary | surfaceLevel1 | 36 | 45 | 4.97 | 3 | WCAG ok, APCA ниже |
| iconAccent | surfaceLevel1 | 39 | 45 | 5.40 | 3 | WCAG ok, APCA ниже |
| iconDanger | surfaceLevel1 | 43 | 45 | 5.92 | 3 | WCAG ok, APCA ниже |
| iconSuccess | surfaceLevel1 | 41 | 45 | 5.72 | 3 | WCAG ok, APCA ниже |
| iconWarning | surfaceLevel1 | 44 | 45 | 6.18 | 3 | WCAG ok, APCA ниже |
| iconInfo | surfaceLevel1 | 39 | 45 | 5.40 | 3 | WCAG ok, APCA ниже |
| borderStrong | surfaceLevel1 | 27 | 45 | 3.82 | 3 | WCAG ok, APCA ниже |
| textSecondary | surfaceLevel2 | 47 | 75 | 6.22 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceLevel2 | 37 | 60 | 4.88 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceLevel2 | 38 | 75 | 4.98 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel2 | 38 | 75 | 4.98 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel2 | 42 | 75 | 5.45 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel2 | 40 | 75 | 5.27 | 4.5 | WCAG ok, APCA ниже |
| textWarning | surfaceLevel2 | 43 | 75 | 5.69 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel2 | 38 | 75 | 4.98 | 4.5 | WCAG ok, APCA ниже |
| iconTertiary | surfaceLevel2 | 37 | 45 | 4.88 | 3 | WCAG ok, APCA ниже |
| iconAccent | surfaceLevel2 | 38 | 45 | 4.98 | 3 | WCAG ok, APCA ниже |
| iconDanger | surfaceLevel2 | 42 | 45 | 5.45 | 3 | WCAG ok, APCA ниже |
| iconSuccess | surfaceLevel2 | 40 | 45 | 5.27 | 3 | WCAG ok, APCA ниже |
| iconWarning | surfaceLevel2 | 43 | 45 | 5.69 | 3 | WCAG ok, APCA ниже |
| iconInfo | surfaceLevel2 | 38 | 45 | 4.98 | 3 | WCAG ok, APCA ниже |
| borderStrong | surfaceLevel2 | 29 | 45 | 3.81 | 3 | WCAG ok, APCA ниже |
| textSecondary | surfaceLevel3 | 47 | 75 | 5.89 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceLevel3 | 38 | 60 | 4.69 | 4.5 | WCAG ok, APCA ниже |
| textSecondary | surfaceRaised | 47 | 75 | 6.01 | 4.5 | WCAG ok, APCA ниже |
| textTertiary | surfaceRaised | 38 | 60 | 4.76 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceRaised | 38 | 75 | 4.66 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceRaised | 38 | 75 | 4.66 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceRaised | 41 | 75 | 5.10 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceRaised | 39 | 75 | 4.93 | 4.5 | WCAG ok, APCA ниже |
| textWarning | surfaceRaised | 43 | 75 | 5.33 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceRaised | 38 | 75 | 4.66 | 4.5 | WCAG ok, APCA ниже |
| iconTertiary | surfaceRaised | 38 | 45 | 4.76 | 3 | WCAG ok, APCA ниже |
| iconAccent | surfaceRaised | 38 | 45 | 4.66 | 3 | WCAG ok, APCA ниже |
| iconDanger | surfaceRaised | 41 | 45 | 5.10 | 3 | WCAG ok, APCA ниже |
| iconSuccess | surfaceRaised | 39 | 45 | 4.93 | 3 | WCAG ok, APCA ниже |
| iconWarning | surfaceRaised | 43 | 45 | 5.33 | 3 | WCAG ok, APCA ниже |
| iconInfo | surfaceRaised | 38 | 45 | 4.66 | 3 | WCAG ok, APCA ниже |
| borderStrong | surfaceRaised | 29 | 45 | 3.75 | 3 | WCAG ok, APCA ниже |

## wl-default.light.android

| Роль | Фон | Lc | Нужно | WCAG | Нужно | Итог |
|---|---|---|---|---|---|---|
| textAccent | surfaceLevel0 | 74 | 75 | 5.64 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel0 | 74 | 75 | 5.64 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel0 | 70 | 75 | 5.06 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel0 | 75 | 75 | 5.71 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel0 | 74 | 75 | 5.64 | 4.5 | WCAG ok, APCA ниже |
| textAccent | surfaceLevel2 | 74 | 75 | 5.64 | 4.5 | WCAG ok, APCA ниже |
| textLink | surfaceLevel2 | 74 | 75 | 5.64 | 4.5 | WCAG ok, APCA ниже |
| textDanger | surfaceLevel2 | 70 | 75 | 5.06 | 4.5 | WCAG ok, APCA ниже |
| textSuccess | surfaceLevel2 | 75 | 75 | 5.71 | 4.5 | WCAG ok, APCA ниже |
| textInfo | surfaceLevel2 | 74 | 75 | 5.64 | 4.5 | WCAG ok, APCA ниже |
