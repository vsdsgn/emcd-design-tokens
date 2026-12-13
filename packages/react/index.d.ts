// EMCD DS 2.0 — типы компонентов React (документация props; Claude DS читает <Comp>Props).
// Значения props — из контрактов docs/components/*.md. Стили — классы emcd-* (components.css), токены — build/css.
import type { ReactNode, RefObject, MouseEvent, ButtonHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

type StatusTone = 'success' | 'warning' | 'danger' | 'neutral';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** 22.11: состояние действия после подписи (Badge S), напр. «Авто» — включена автовыгрузка. */
  badge?: ReactNode;
  /** Иконка бейджа, по умолчанию history. */
  badgeIcon?: string;
  /** Матрица Figma 30.11: primary — одно главное действие (тон только default); secondary — второе по важности, серая подложка, тон текстом (default · accent · danger);
   *  tertiary — с обводкой, на L2–L3 и пёстрой подложке (тон только default); link — действие в строке или тексте, без подложки и полей (default · danger). */
  type?: 'primary' | 'secondary' | 'tertiary' | 'link';
  /** danger — разрушающее действие (только secondary и link); accent — только secondary. Тон вне матрицы не применяется. */
  tone?: 'default' | 'accent' | 'danger';
  /** xs 24 — мелкие действия в шапке сайдбара и плотных панелях (только Web, без min-width); s 32 — таблицы, тулбары, фильтры; m 40 — по умолчанию (Web);
   *  l 48 — App и мобильный веб, главный CTA внизу экрана, футер Modal.
   *  xl 56 — @deprecated 03.12 (в Figma снят): рисуется как раньше, в разработке — предупреждение; удаление в следующем major → l (docs/migration/next-major.md). */
  size?: 'xs' | 's' | 'm' | 'l' | 'xl';
  label?: ReactNode;
  /** Иконка слева — цвета подписи (currentColor); зазор до подписи 4 (XS — 2). */
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  /** Спиннер вместо иконки, aria-busy. */
  loading?: boolean;
  htmlType?: 'button' | 'submit' | 'reset';
  /** 05.12 (E-083): на всю ширину контейнера — иконка и подпись одной группой по центру. По умолчанию false. */
  fullWidth?: boolean;
}

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** По умолчанию tertiary; в следующем major — primary (как Figma) (docs/migration/next-major.md). link — самый частый (закрыть, «…», копировать): без подложки, нейтральная иконка; primary — главное действие иконкой; secondary — серая подложка; tertiary — обводка. */
  type?: 'primary' | 'secondary' | 'tertiary' | 'link';
  /** danger — только secondary и link; accent — только secondary. */
  tone?: 'default' | 'accent' | 'danger';
  /** Квадрат xs 24 (только Web) · s 32 · m 40 · l 48; иконка xs / s 16 · m 20 · l 24. XL снят 2026-11-17. */
  size?: 'xs' | 's' | 'm' | 'l';
  /** Обязательно: доступное имя и тултип на Web. */
  label: string;
  icon?: ReactNode;
  loading?: boolean;
  htmlType?: 'button' | 'submit' | 'reset';
}

export interface BadgeProps {
  /** s 20 — таблицы; m 24 — карточки; l 32 — крупные заголовки; xs 16 — только content='number'. */
  size?: 'xs' | 's' | 'm' | 'l';
  /** 22.11: number — только число (бывший Counter): tone neutral | accent | danger, size xs | s. */
  content?: 'text' | 'number';
  value?: ReactNode;
  /** Тона Info нет: Info = цвет бренда → accent. Subtle · Neutral — обводка border-subtle, текст text-secondary. */
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
  /** subtle — по умолчанию; solid — одна главная метка на карточке. */
  style?: 'subtle' | 'solid';
  label?: ReactNode;
  /** Только смысловая иконка 16. */
  icon?: ReactNode;
  skeleton?: boolean;
}

export interface ChipProps {
  /** По умолчанию s; в следующем major — m (docs/migration/next-major.md). */
  size?: 's' | 'm';
  /** Инверсная белая плашка (action-inverse-default), подпись text-inverse, metaText — text-inverse-secondary. */
  selected?: boolean;
  label?: ReactNode;
  /** Счётчик или значение справа от подписи. */
  metaText?: ReactNode;
  icon?: ReactNode;
  /** Точка статуса перед подписью — фильтр по статусу. */
  statusDot?: boolean;
  /** Тон точки: success — по умолчанию. */
  statusTone?: StatusTone;
  trailingIcon?: ReactNode;
  /** Есть — показывается крестик удаления. */
  onRemove?: () => void;
  removeLabel?: string;
  disabled?: boolean;
  /** Загрузка (State=Skeleton): плашка skeleton/base того же размера, не нажимается, aria-hidden. */
  skeleton?: boolean;
  onClick?: () => void;
}

interface CheckBase {
  label?: ReactNode;
  description?: ReactNode;
  /** Бейдж после подписи (Badge S Accent Subtle, 21.11): выгода или новизна опции — «8% APR». */
  badge?: ReactNode;
  /** false — контрол без видимой подписи (строка таблицы, слот List item); label уходит в aria-label (26.11). */
  showLabel?: boolean;
  size?: 's' | 'm';
  disabled?: boolean;
  onChange?: (checked: boolean, event: Event) => void;
}
export interface CheckboxProps extends CheckBase {
  status?: 'off' | 'on' | 'indeterminate';
  tone?: 'default' | 'danger';
  controlPosition?: 'start' | 'end';
}
export interface RadioProps extends CheckBase {
  status?: boolean;
  name?: string;
  value?: string;
  tone?: 'default' | 'danger';
  controlPosition?: 'start' | 'end';
}
export interface RadioGroupProps { legend?: ReactNode; children?: ReactNode; }
export interface ToggleProps extends CheckBase {
  status?: boolean;
  /** end — по умолчанию (настройки); start — в списках с текстом справа. */
  controlPosition?: 'end' | 'start';
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** s 40 — поиск в Menu / Dropdown panel, компактные фильтры (заливка без рамки); m 48 — Web по умолчанию; l 56 — формы, App (01.12, ближе к legacy). */
  size?: 's' | 'm' | 'l';
  /** on-border — по умолчанию: в разрыве рамки (короткая подпись, формы вывода и сумм); above — над полем (длинные формы, длинная подпись). */
  labelPosition?: 'above' | 'on-border';
  state?: 'default' | 'error' | 'disabled' | 'readonly' | 'loading' | 'skeleton';
  label?: ReactNode;
  hint?: ReactNode;
  /** Текст ошибки — включает state error. */
  error?: ReactNode;
  counter?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  /** Единица или тикер (USDT, %). */
  suffix?: ReactNode;
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** = размер соседних полей формы; меняет шрифт и отступы, высота одинакова. Подпись — только над полем. */
  size?: 'm' | 'l';
  state?: 'default' | 'error' | 'disabled' | 'readonly';
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** По умолчанию «N/maxLength», если задан maxLength. */
  counter?: ReactNode;
}

export interface ModalProps {
  /** 08.12 (E-490): доступное имя окна без заголовка (header="empty"). Без title и label — предупреждение разработки. */
  label?: string;
  open?: boolean;
  /** title — заголовок-действие; coin — монета + название + описание; empty — только крестик; illustration — иллюстрация, заголовок и описание (до 3 строк) по центру. */
  header?: 'title' | 'coin' | 'empty' | 'illustration';
  /** single — одна кнопка; stacked — две, главная сверху; horizontal — две в ряд, отмена слева; none — без кнопок. */
  footer?: 'single' | 'stacked' | 'horizontal' | 'none';
  title?: ReactNode;
  description?: ReactNode;
  coin?: ReactNode;
  /** Полный заголовок и описание с переносом. Высокое окно прокручивается целиком. */
  wrapText?: boolean;
  /** Слот иллюстрации — только header="illustration". */
  illustration?: ReactNode;
  divider?: boolean;
  showClose?: boolean;
  /** Закрытие Escape и кликом по затемнению (05.12). По умолчанию true; false — необратимый шаг (крестик — отдельно, showClose). Действует только у верхнего слоя. */
  dismissible?: boolean;
  onClose?: () => void;
  closeLabel?: string;
  /** Figma Size: sm 400 · md 560 (по умолчанию) · lg 720 — две колонки. */
  width?: 'sm' | 'md' | 'lg';
  /** Кнопки футера: Button size="l" на всю ширину (до 2026-11-17 — xl). */
  actions?: ReactNode;
  children?: ReactNode;
  scrim?: boolean;
}

export declare function Button(props: ButtonProps): JSX.Element;
export declare function IconButton(props: IconButtonProps): JSX.Element;
export declare function Badge(props: BadgeProps): JSX.Element;
export declare function Chip(props: ChipProps): JSX.Element;
export declare function Checkbox(props: CheckboxProps): JSX.Element;
export declare function Radio(props: RadioProps): JSX.Element;
export declare function RadioGroup(props: RadioGroupProps): JSX.Element;
export declare function Toggle(props: ToggleProps): JSX.Element;
export declare function Input(props: InputProps): JSX.Element;
export declare function Textarea(props: TextareaProps): JSX.Element;
export declare function Modal(props: ModalProps): JSX.Element | null;

// ───────────── Пачка 2 ─────────────
/** Без value — неуправляемый (прототип кликается); с value + onChange — управляемый. */
type Controlled<T> = { value?: T; defaultValue?: T; onChange?: (value: T, event?: unknown) => void };

export interface CounterProps {
  /** s 16 — в табах M и на иконках; m 20 — в табах L и пунктах меню. */
  size?: 's' | 'm';
  /** neutral — количество (квадрат с обводкой, цифра text-secondary); accent — новое, требует внимания; danger — ошибки и проблемы. */
  tone?: 'neutral' | 'accent' | 'danger';
  value?: ReactNode;
}

export interface StatusProps {
  /** s — таблицы (12); m — карточки и шапки (14). Точка 6 у обоих. По умолчанию s; в следующем major — m (docs/migration/next-major.md). */
  size?: 's' | 'm';
  /** success — работает; warning — нестабилен; danger — не работает; info — в процессе; neutral — выключен, нет данных. */
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  label?: ReactNode;
  /** false — только точка (ячейка под заголовком «Статус», легенда); подпись уходит в aria-label. */
  showLabel?: boolean;
}

export interface AvatarProps {
  /** 2xs 16 — в тексте и чипах; xs 20 — таблицы; s 24 — списки App, поля; m 32 — списки, шапка; l 40 — карточки; xl 56 — профиль (шкала 22.11). По умолчанию xs; в следующем major — m (docs/migration/next-major.md). */
  size?: '2xs' | 'xs' | 's' | 'm' | 'l' | 'xl';
  /** image — есть фото; text — инициалы; icon — нет ни фото, ни имени. По умолчанию — по данным. */
  type?: 'text' | 'icon' | 'image';
  /** 1–2 заглавные буквы (имя и фамилия); длиннее — обрезается до 2; у 2xs и xs — 1. */
  initials?: string;
  /** Доступное имя; без initials — первые буквы имени и фамилии (до 2). */
  name?: string;
  src?: string;
  alt?: string;
  icon?: ReactNode;
  /** Точка «в сети» — только где присутствие имеет смысл. */
  status?: boolean;
  skeleton?: boolean;
}

export interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  /** Подпись «или» между равноправными способами; только horizontal. */
  label?: boolean;
  labelText?: ReactNode;
  /** solid — по умолчанию. Во Vue — `variant`. */
  style?: 'solid' | 'dotted';
}

export interface SpinnerProps {
  /** s 16 (по умолчанию) · m 20 (как иконка в контроле) · l 24 — по соседней иконке или тексту; xs — синоним s (16, имя Figma).
   *  Следующий major: имена = Figma Progress circle — xs 16 · s 20 · m 24, по умолчанию m 24 (s → xs, m → s, l → m) (docs/migration/next-major.md). */
  size?: 'xs' | 's' | 'm' | 'l';
  /** aria-label; дольше 10 с — добавить видимый текст. */
  label?: string;
}

export interface SkeletonProps {
  /** По форме будущего контента: text — строка (12), title — заголовок (20), circle — аватар / монета, rect — картинка, блок. */
  shape?: 'text' | 'title' | 'circle' | 'rect';
  /** Ширина ожидаемого контента (число — px). */
  width?: number | string;
  height?: number | string;
  className?: string;
  style?: Record<string, unknown>;
}

export interface StatusBarSegment {
  tone: 'danger' | 'warning' | 'success' | 'neutral';
  label: ReactNode;
  /** Текст числа в легенде («1 000»); по умолчанию count. */
  value?: ReactNode;
  /** Количество — доля ширины сегмента; 0 — сегмента нет, пункт легенды остаётся. */
  count?: number;
}
export interface StatusBarProps {
  /** 08.12 (GOAL-7 Q2): no-data — пустая дорожка и «Нет данных», без легенды; stale — дорожка приглушена, у подписи часы и давность. Ноль: count 0 — «0», count не задан — «—» (E-499). */
  state?: 'default' | 'no-data' | 'stale';
  /** Давность данных для state="stale": «5 мин назад» (рядом — часы). Один раз на источник данных. */
  updated?: ReactNode;
  noDataText?: ReactNode;
  /** Подпись над дорожкой: «Статусы активных устройств». */
  caption?: ReactNode;
  showCaption?: boolean;
  showLegend?: boolean;
  /** Порядок выводится сам: Danger → Warning → Success → Neutral. */
  segments: StatusBarSegment[];
}
export interface BulkAction { label: string; icon?: string; onClick?: (e: any) => void; disabled?: boolean; }
export interface BulkActionBarProps {
  /** Сколько выбрано. */
  count?: number;
  /** Всего строк — «Выбрано 2 из 120». */
  total?: number;
  /** Свой текст вместо «Выбрано N из M». */
  label?: string;
  /** До двух действий (Button Tertiary M); остальные — в Menu по onMore. */
  actions?: BulkAction[];
  onMore?: (e: any) => void;
  moreLabel?: string;
  /** «Снять выбор» (и Esc). */
  onClear?: (e: any) => void;
  clearLabel?: string;
  toolbarLabel?: string;
  className?: string;
}
export interface ProgressProps {
  /** s — дорожка 4 (строки, карточки); m — 8 (отдельный блок). По умолчанию s; в следующем major — m (docs/migration/next-major.md). */
  size?: 's' | 'm';
  /** accent — нейтральный; success — цель достигнута; warning — ≥ 80 % лимита; danger — лимит превышен. */
  tone?: 'accent' | 'success' | 'warning' | 'danger';
  /** indeterminate — доля неизвестна; только accent. */
  mode?: 'determinate' | 'indeterminate';
  label?: ReactNode;
  /** Текст справа: «6 000 / 10 000 USDT». */
  value?: ReactNode;
  /** Доля 0–100 — ширина заполнения. */
  percent?: number;
  showLabel?: boolean;
}

export interface AmountProps {
  /** s 12 — строки списков и таблиц на Compact; m 14 — карточки и таблицы Web; l 24 Bold (тикер 24 Medium) — заголовок блока, итоги; xl — главный баланс (один на экран). S / M — шрифт текста с табличными цифрами. */
  size?: 's' | 'm' | 'l' | 'xl';
  /** positive — поступление «+», цвет успеха; negative — списание «−» (U+2212), не красный; none — остаток, цена. */
  sign?: 'none' | 'positive' | 'negative';
  /** Цвет суммы и тикера без знака (только sign none, 19.11): success — итог дохода (Калькулятор); danger — расход. Знак и цвет вместе — sign. */
  tone?: 'default' | 'success' | 'danger';
  /** Число без знака — знак ставит sign. */
  value?: ReactNode;
  ticker?: ReactNode;
  /** «≈ 2 731,40 $». */
  fiat?: ReactNode;
  showFiat?: boolean;
  /** end — в Trailing строки (выравнивание по правому краю). */
  align?: 'start' | 'end';
  /** Загрузка (State=Skeleton): строка значения — плашка высотой строки размера, фиат — короче (если showFiat); sign не применяется. */
  skeleton?: boolean;
}

export interface CardProps {
  /** По вложенности: 1 — на странице; 2 — внутри карточки; 3 — во вложенном блоке; 0 — белая на L1, только с border. */
  level?: 0 | 1 | 2 | 3;
  /** container — карточки в сетке; surface — крупные блоки; inner — вложенные плашки. */
  radius?: 'container' | 'surface' | 'inner';
  /** s 12 · m 16 · l 24 × 32 (сверху-снизу × по бокам) — один на группу карточек. */
  padding?: 's' | 'm' | 'l';
  /** Обводка border-subtle вне раскладки. */
  border?: boolean;
  /** Ambient light (19.11): пятно light/ambient справа сверху, обрезано радиусом; в Base прозрачное (видно в Expressive). Одна герой-карточка на экран; содержимое не выходит за карточку. */
  ambientLight?: boolean;
  /** Кликабельная карточка: ссылка на всю площадь. */
  href?: string;
  /** Кликабельная карточка: кнопка на всю площадь. */
  onClick?: () => void;
  as?: string;
  children?: ReactNode;
}

export interface SectionHeaderProps {
  /** l — heading/lg, раздел страницы на фоне («Площадки», h2); m — label/lg 16 Medium (секция карточки: «Переводить на Coinhold»); s — label/md 14 Medium (подсекция: «Сколько переводить?»). */
  size?: 's' | 'm' | 'l';
  /** Уровень заголовка: h2–h4 (по умолчанию h3 — секция внутри страницы с h1 / h2). */
  level?: 2 | 3 | 4;
  title: ReactNode;
  /** Строка под заголовком — body/sm text/secondary. */
  caption?: ReactNode;
  /** Показывает заголовок и подпись целиком с переносом, в том числе при emcd-fit. */
  wrapText?: boolean;
  /** По умолчанию — есть ли caption. */
  showCaption?: boolean;
  /** Слот справа: Toggle, Button Text, Badge, Select compact (или children). */
  trailing?: ReactNode;
  /** По умолчанию — есть ли trailing / children. */
  showTrailing?: boolean;
  children?: ReactNode;
  className?: string;
}

export interface SparklineProps {
  /** Любой вид Chart plot. */
  type?: 'bars' | 'line' | 'area' | 'line-bars' | 'multi-line' | 'dual-area' | 'stacked-bars';
  /** Одна серия с необязательными пропусками. */
  data?: ChartDatum[];
  /** Несколько серий (Multi-line, Dual area, Line + Bars, Stacked bars). */
  series?: Pick<ChartSeries, 'data' | 'name'>[];
  /** 80 по умолчанию; 'fill' — на ширину контейнера. */
  width?: number | 'fill';
  height?: number;
  /** Смысл для читалки (role=img); без него график скрыт от читалки. */
  label?: string;
  className?: string;
  style?: Record<string, string | number>;
}
export interface SliderProps {
  /** single — значение из шкалы шагов; range — диапазон [от, до] на непрерывной шкале (фильтры). */
  type?: 'single' | 'range';
  /** m — трек 18 с точками шагов (Web); s — трек 4, ползунок 12, без точек (App, суммы). 01.12. */
  size?: 's' | 'm';
  label?: ReactNode;
  showLabel?: boolean;
  /** Иконка-подсказка рядом с подписью (Icon button / Tooltip). */
  info?: ReactNode;
  value?: number | [number, number];
  defaultValue?: number | [number, number];
  onChange?: (next: number | [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Число шагов 3 / 5 / 10 — точки на треке (single). */
  steps?: 3 | 5 | 10;
  /** Подписи шагов под треком (видны при steps). По умолчанию false; в следующем major — true (Figma Labels = On) (docs/migration/next-major.md). */
  labels?: boolean;
  /** Подпись значения (и aria-valuetext). */
  format?: (v: number) => string;
  valueText?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  /** Доступные имена ползунков Range («От» / «До»). */
  startLabel?: string;
  endLabel?: string;
  className?: string;
}
export interface BreadcrumbItem {
  label: ReactNode;
  href?: string;
  onClick?: (e: unknown) => void;
  disabled?: boolean;
}
export interface BreadcrumbsProps {
  /** Пункты пути; последний — текущая страница (не ссылка, aria-current="page"). */
  items: BreadcrumbItem[];
  /** Свернуть: первый · «…» (Menu со скрытыми) · два последних. По умолчанию — при больше 4 пунктов. */
  collapsed?: boolean;
  /** aria-label навигации (по умолчанию «Хлебные крошки»). */
  label?: string;
  /** Доступное имя кнопки «…». */
  moreLabel?: string;
  className?: string;
}
export interface PageHeaderProps {
  /** large — Web (Large+): Heading/XL, действия справа; compact — под Top bar на корневых экранах App / мобильного веба: Heading/LG, действия рядом под заголовком (переносятся). */
  size?: 'large' | 'compact';
  /** Уровень заголовка: h1–h3 (по умолчанию h1 — заголовок страницы). */
  level?: 1 | 2 | 3;
  title: ReactNode;
  /** Сводка одной строкой (body/md text/secondary), не описание раздела. */
  subtitle?: ReactNode;
  /** Показывает заголовок и подзаголовок с переносом в режиме content="title", включая emcd-fit. */
  wrapText?: boolean;
  /** По умолчанию — есть ли subtitle. */
  showSubtitle?: boolean;
  /** 06.12 (E-132) = Figma Content. title — по умолчанию (заголовок, подзаголовок, табы под ним); tabs-only — Tabs раздела вместо заголовка: одна строка (tabs слева, actions справа),
   *  линия border/subtle под шапкой, Large — высота 80; крошки и подзаголовок не выводятся, showTabs не действует; заголовок — только для скринридера. */
  content?: 'title' | 'tabs-only';
  /** Breadcrumbs — только на вложенных страницах Web (2+ уровня): массив пунктов → компонент Breadcrumbs; узел — оборачивается в nav с aria-label. Нет — крошек нет (Figma Breadcrumbs = Off). */
  breadcrumbs?: BreadcrumbItem[] | ReactNode;
  /** aria-label навигации крошек (по умолчанию «Хлебные крошки»). */
  breadcrumbsLabel?: string;
  /** Слот Actions — до двух Button M (Secondary + Primary). Large — справа от текста; Compact — ряд под заголовком с переносом. */
  actions?: ReactNode;
  /** По умолчанию — есть ли actions (на корневых экранах App действия — в Top bar: false). */
  showActions?: boolean;
  /** Слот Tabs — Tabs того же размера, что шапка; всегда последним, контент сразу под ним. */
  tabs?: ReactNode;
  /** По умолчанию — есть ли tabs. */
  showTabs?: boolean;
  className?: string;
}

export interface StatCardProps {
  /** 08.12 (GOAL-7 Q2): no-data — «—» + «Нет данных», без дельты; stale — значение text/secondary + часы и давность; error — «Ошибка загрузки» + «Повторить» (onRetry). В них тон — neutral. Ноль — обычное значение «0». */
  state?: 'default' | 'skeleton' | 'no-data' | 'stale' | 'error';
  /** Давность данных для state="stale": «5 мин назад» (рядом — часы). Один раз на источник данных. */
  updated?: ReactNode;
  noDataText?: ReactNode;
  errorText?: ReactNode;
  retryLabel?: string;
  onRetry?: (event: MouseEvent) => void;
  /** neutral — по умолчанию; danger / warning / success — плитки статусной сводки (Отключённые / Нестабильные / Активные): подложка status-*-subtle, значение text-*. */
  tone?: 'neutral' | 'danger' | 'warning' | 'success';
  /** start — по умолчанию; center — плитки-счётчики статусов воркеров: всё по центру, поля 4 по бокам и 32 снизу. */
  align?: 'start' | 'center';
  /** m — по умолчанию; s — плитки в ряд из 3 на Compact: подпись 12, значение 20, min size-field-multi-min 96 (04.12). */
  size?: 's' | 'm';
  /** Что и за какой период: «Хешрейт · 24 ч». */
  label?: ReactNode;
  value?: ReactNode;
  unit?: ReactNode;
  info?: boolean;
  /** Определение метрики — тултип у «i». */
  infoText?: ReactNode;
  delta?: boolean;
  /** «+4,2 %» — Badge S. */
  deltaValue?: ReactNode;
  /** success — рост; danger — падение; neutral — без изменений. */
  deltaTone?: 'success' | 'danger' | 'neutral';
  /** «к вчера». */
  deltaCaption?: ReactNode;
  showFooter?: boolean;
  /** Спарклайн, мини-график или ссылка. */
  footer?: ReactNode;
  /** Icon button XS с шевроном `chevron-right` в правом нижнем углу — плитка ведёт в список (Danger — Secondary Danger, иначе Tertiary). */
  link?: boolean;
  /** aria-label и тултип кнопки-ссылки. */
  linkLabel?: string;
  onLink?: () => void;
  /** Только одна герой-карточка на экран (Expressive). */
  ambientLight?: boolean;
  /** Загрузка дольше 1 с — полосы подписи, числа и дельты (дельта — при delta), высота как у Default; тон в загрузке — neutral. */
  skeleton?: boolean;
}

export interface TooltipProps {
  /** top — по умолчанию; bottom — не помещается сверху; start / end — у бокового края, в вертикальной навигации. */
  placement?: 'top' | 'bottom' | 'start' | 'end';
  tone?: 'neutral' | 'accent';
  /** center — по умолчанию; start / end — элемент у края или широкий. */
  arrow?: 'center' | 'start' | 'end';
  text?: ReactNode;
  /** Триггер. Без него рендерится сам пузырь (макет). */
  children?: ReactNode;
  /** true — показан всегда; false — не показывать. */
  open?: boolean;
}

export interface ToastProps {
  /** card — Web (справа сверху); informer — App (полоса под статус-баром). */
  layout?: 'card' | 'informer' | 'snack';
  /** info — фоновая операция (цвет бренда); success; warning — с оговоркой; danger — не выполнено; neutral — без оценки, без иконки. */
  tone?: 'info' | 'success' | 'warning' | 'danger' | 'neutral';
  title?: ReactNode;
  /** Показывает полный текст в раскладке Snack с переносом. */
  wrapText?: boolean;
  showTitle?: boolean;
  description?: ReactNode;
  showDescription?: boolean;
  /** true — одна Button (actionLabel / onAction); или свои кнопки Button size="s". Только card. */
  actions?: boolean | ReactNode;
  actionLabel?: ReactNode;
  onAction?: () => void;
  close?: boolean;
  onClose?: () => void;
  closeLabel?: string;
  /** Иконка тона (card); у neutral иконки нет. */
  icon?: boolean;
  /** Circle timer у крестика — оставшееся время (нужен duration). */
  timer?: boolean;
  /** Автоскрытие, мс; пауза при наведении. */
  duration?: number;
  /** informer: отступ под статус-бар. */
  safeArea?: boolean;
  /** Управляемый показ. */
  open?: boolean;
}

export interface SuggestProps {
  /** card — в колонке или карточке; strip — вверху страницы на всю ширину: плашка radius-inner, заголовок label-md цвета тона, без иконки. */
  layout?: 'card' | 'strip';
  /** neutral — по умолчанию; accent — предложение, объявление (Info = accent); success / warning / danger — системное объявление. */
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
  title?: ReactNode;
  showTitle?: boolean;
  description?: ReactNode;
  /** Показывает заголовок и описание целиком с переносом, включая emcd-fit. */
  wrapText?: boolean;
  showDescription?: boolean;
  /** По умолчанию: card — вкл; strip — выкл (полоса без иконки, 17.11), если не передан leading. */
  showLeading?: boolean;
  /** Слот Leading: по умолчанию иконка тона; логотип продукта или Coin. */
  leading?: ReactNode;
  /** Действие — Button Secondary S у всех тонов (26.11; Primary внутри Suggest не используем). Декор Expressive (обводка тона + свечение) — только при data-style="expressive". */
  /** 04.12 (вариант A): подложка status-*-subtle (accent — accent-subtle) и обводка status-*-border, иконка тона, кнопка Tertiary S. Сейчас false; для strip в следующем major — true (NM-18). */
  toned?: boolean;
  /** Тип кнопки действия: secondary — по умолчанию; при toned — tertiary. */
  actionType?: 'secondary' | 'tertiary';
  primaryAction?: boolean;
  primaryLabel?: ReactNode;
  onPrimary?: () => void;
  /** Только вместе с primaryAction. */
  secondaryAction?: boolean;
  secondaryLabel?: ReactNode;
  onSecondary?: () => void;
  close?: boolean;
  onClose?: () => void;
  closeLabel?: string;
  /** По умолчанию true. Передайте false, если сообщение уже объявляет приложение. */
  announce?: boolean;
  children?: ReactNode;
}

export interface TabProps {
  /** s 32 — в виджете; m 48 — App, мобильный веб; l 56 — Web; page 64 — табы-заголовок страницы (было xl до 2026-11-17). По умолчанию — от Tabs. */
  size?: 's' | 'm' | 'l' | 'page';
  /** Внутри Tabs выбор — по value. */
  selected?: boolean;
  value?: string | number;
  label?: ReactNode;
  /** Число в Counter (в Figma — булево Counter). */
  counter?: ReactNode;
  counterTone?: 'neutral' | 'accent' | 'danger';
  /** Только если иконка у всех табов. */
  icon?: ReactNode;
  /** Точка статуса перед подписью — табы-фильтры по статусу («Активные» success, «Нестабильные» warning, «Отключённые» danger). */
  statusDot?: boolean;
  statusTone?: StatusTone;
  disabled?: boolean;
  skeleton?: boolean;
}
export interface TabsProps extends Controlled<string | number> {
  size?: 's' | 'm' | 'l' | 'page';
  /** Compact (мобильный веб, App, 20.11): вкладки делят ширину поровну, если все помещаются без прокрутки. На Web (Large+) — false, по содержимому. */
  fill?: boolean;
  /** 2–6 вкладок (в Figma — Tab 3 … Tab 6). Или дети Tab с value. */
  items?: Array<TabProps & { value?: string | number }>;
  /** aria-label бара. */
  label?: string;
  children?: ReactNode;
}

export interface SegmentProps {
  selected?: boolean;
  value?: string | number;
  /** neutral — по умолчанию; accent — режим с промо или главным действием (редко). По умолчанию — от Segmented. */
  tone?: 'neutral' | 'accent';
  label?: ReactNode;
  /** false — только иконка; label уходит в aria-label. */
  showLabel?: boolean;
  icon?: ReactNode;
  disabled?: boolean;
}
export interface SegmentedProps extends Controlled<string | number> {
  /** = размер соседнего поля или кнопки: s 32 · m 48 · l 56 (01.12, ближе к legacy; Web — m, App — l). Сегмент не уже s 64 · m 80 · l 96. По умолчанию s; в следующем major — m (docs/migration/next-major.md). */
  size?: 's' | 'm' | 'l';
  /** 2–4 значения (в Figma — Items 2 · 3 · 4). Больше 4 — Select. Или дети Segment. */
  items?: Array<SegmentProps & { value?: string | number }>;
  tone?: 'neutral' | 'accent';
  /** aria-label группы. */
  label?: string;
  /** На всю ширину контейнера. */
  block?: boolean;
  children?: ReactNode;
}

export interface ListItemProps {
  /** l — Web (16 / 14); m — Compact (14 / 12). Один размер в списке. По умолчанию l; в следующем major — m (docs/migration/next-major.md). */
  size?: 'm' | 'l';
  /** text-first — название, под ним описание; description-first — наоборот; big-value — описание над крупным значением; description-only — одна строка. */
  content?: 'text-first' | 'description-first' | 'big-value' | 'description-only';
  label?: ReactNode;
  /** Full text for a clipped plain label on static rows. */
  textDetails?: 'tooltip' | 'inline';
  description?: ReactNode;
  /** false — строка из одного названия (19.11; во всех content, кроме description-only). По умолчанию true. */
  showDescription?: boolean;
  /** big-value: крупное значение. */
  value?: ReactNode;
  /** big-value: единица. */
  subvalue?: ReactNode;
  /** Иконка, монета, аватар. */
  leading?: ReactNode;
  /** Сумма (Amount), Badge, шеврон, Toggle — справа. */
  trailing?: ReactNode;
  divider?: boolean;
  /** false (19.11) — без боковых полей и мин. высоты: список внутри Card (край текста = край заголовка карточки; M в одну строку — 48). Отдельный список на экране — true. По умолчанию true. */
  inset?: boolean;
  disabled?: boolean;
  /** Строка открывает детали (Hover / Pressed). */
  href?: string;
  onClick?: () => void;
  children?: ReactNode;
  /** 08.12 (ит. 2): 'div' | 'li' — строка-контейнер: внутри допустимы свои кнопки и ссылки (вложенные действия строку не открывают); с onClick — Tab и Enter открывают строку. */
  as?: string;
}

export interface NotificationProps {
  as?: 'article' | 'div' | 'li';
  label: string;
  description?: string;
  /** Время, отформатированное вызывающим кодом. */
  time?: string;
  dateTime?: string;
  /** Декоративная иконка или монета. */
  leading?: ReactNode;
  status?: 'unread' | 'read';
  actions?: 'none' | 'action' | 'close' | 'both';
  href?: string;
  onOpen?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  onRead?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  onAction?: ButtonHTMLAttributes<HTMLButtonElement>['onClick'];
  onDismiss?: ButtonHTMLAttributes<HTMLButtonElement>['onClick'];
  actionLabel?: string;
  dismissLabel?: string;
  unreadLabel?: string;
  className?: string;
}

export interface TransactionProps {
  /** 03.12: строка основного майнинга (Figma Content). accrual — тип / дата · «+сумма» / «≈ фиат»; payout — получатель / дата · сумма / Link «В Explorer»; wallet — прежняя строка (Type × Status). Без content — прежний вид (wallet); умолчание accrual — в следующем major (NM-12). */
  content?: 'accrual' | 'payout' | 'wallet';
  /** payout: адрес транзакции в обозревателе — Link «В Explorer» (новая вкладка). */
  explorerHref?: string;
  /** payout: подпись ссылки. По умолчанию «В Explorer». */
  explorerLabel?: ReactNode;
  /** payout: нажатие на «В Explorer» (не открывает детали строки). */
  onExplorer?: (e: unknown) => void;
  /** row — строка списка (Web, история; по умолчанию); card — карточка App (01.12, legacy txn-card-history): дата + Badge статуса, монета + asset + сумма, label снизу. */
  layout?: 'row' | 'card';
  /** card: дата и время сверху («03.07.2025 15:01:38»); без date — description. */
  date?: ReactNode;
  /** card: название монеты («Bitcoin»); без asset — ticker. */
  asset?: ReactNode;
  /** card: монета (тикер для Coin M 24). По умолчанию btc. */
  coin?: string;
  /** withdrawal — вывод; deposit — пополнение; reward — начисление за майнинг; exchange — обмен (без знака). */
  type?: 'withdrawal' | 'deposit' | 'reward' | 'exchange';
  /** completed — без Status (19.11): справа сумма и фиат; pending «В обработке», failed «Отклонено» (без знака) — с Status. */
  status?: 'completed' | 'pending' | 'failed';
  /** Действие + монета: «Вывод BTC», «Обмен BTC → USDT». */
  label?: ReactNode;
  /** false — без плашки типа (история начислений App, 17.11). По умолчанию true; при content accrual / payout — false (Figma Show leading = Off), иконка — Coin 40. */
  showLeading?: boolean;
  /** Дата. */
  description?: ReactNode;
  /** Сумма без знака — знак по type и status. */
  value?: ReactNode;
  ticker?: ReactNode;
  /** Фиат «≈ $12.40» под суммой — только у completed. */
  fiat?: ReactNode;
  /** Своё слово статуса (pending, failed). */
  statusLabel?: ReactNode;
  href?: string;
  /** Открыть детали (Side panel / Sheet). */
  onClick?: () => void;
}

export interface MenuItemProps {
  /** m 44 — действия и списки; l 56 — монета, кошелёк, сеть. По умолчанию — от Menu. */
  size?: 'm' | 'l';
  /** danger — разрушающее; последним, после разделителя. */
  tone?: 'default' | 'danger';
  label?: ReactNode;
  description?: ReactNode;
  /** Иконка 20 / 24, монета 32 (только l), аватар. */
  leading?: ReactNode;
  /** Badge, Counter, значение, шеврон подменю. */
  trailing?: ReactNode;
  /** Галочка у выбранного (одиночный выбор). С showSelection — состояние глифа Checkbox. */
  selected?: boolean;
  defaultSelected?: boolean;
  /** Множественный выбор — глиф Checkbox слева. */
  showSelection?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}
export type MenuEntry = (MenuItemProps & { value?: string | number }) | { group: ReactNode } | { divider: true };
export interface MenuProps {
  size?: 'm' | 'l';
  /** Поиск — от 10 пунктов. */
  search?: boolean;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  /** Пункты, подписи групп ({ group }) и разделители ({ divider: true }). Или дети MenuItem. */
  items?: MenuEntry[];
  /** menu — действия; listbox — список выбора (Select). */
  role?: 'menu' | 'listbox';
  /** Attach the popup to a trigger outside the Menu. */
  anchorRef?: RefObject<HTMLElement | null>;
  /** Marks a listbox that allows multiple selected options. */
  multiple?: boolean;
  label?: string;
  children?: ReactNode;
}

export interface SelectOption { value: string | number; label: ReactNode; description?: ReactNode; leading?: ReactNode; disabled?: boolean; }
export interface SelectProps extends Controlled<string | number> {
  /** = размер соседних полей формы: s 40 · m 48 · l 56 (01.12). */
  size?: 's' | 'm' | 'l';
  /** above — по умолчанию (формы); on-border — в разрыве рамки: панели фильтров и калькуляторы (patterns.md 0, п. 12; экраны «История» 19.11). */
  labelPosition?: 'above' | 'on-border';
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  state?: 'default' | 'error' | 'disabled' | 'loading' | 'skeleton';
  /** «Выберите …» — что выбрать. */
  placeholder?: ReactNode;
  /** 5+ вариантов; 2–4 — Segmented или Radio. */
  options?: SelectOption[];
  /** Переносит выбранное значение и подписи вариантов списка. */
  wrapText?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Монета / сеть выбранного значения (если у option нет своего leading). */
  leading?: ReactNode;
  menuSize?: 'm' | 'l';
}

export interface PasswordRequirement { label: ReactNode; test: (value: string) => boolean; }
export interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'defaultValue'> {
  label?: ReactNode;
  placeholder?: string;
  /** true — создание и смена пароля; false — вход (поле и «Забыли пароль?»). */
  showRequirements?: boolean;
  /** По умолчанию: 8 символов, цифра, заглавная и строчная, спецсимвол. */
  requirements?: PasswordRequirement[];
  /** error — только после отправки или ухода из поля. */
  state?: 'default' | 'error' | 'disabled';
  error?: ReactNode;
  hint?: ReactNode;
  value?: string;
  defaultValue?: string;
  /** Пароль показан («глаз»). */
  visible?: boolean;
  defaultVisible?: boolean;
  onVisibleChange?: (visible: boolean) => void;
  size?: 'm' | 'l';
  labelPosition?: 'above' | 'on-border';
}

export declare function Counter(props: CounterProps): JSX.Element;
export declare function Status(props: StatusProps): JSX.Element;
export declare function Avatar(props: AvatarProps): JSX.Element;
export declare function Divider(props: DividerProps): JSX.Element;
export declare function Spinner(props: SpinnerProps): JSX.Element;
export declare function Skeleton(props: SkeletonProps): JSX.Element;
export declare function Progress(props: ProgressProps): JSX.Element;
/** Status bar — полоса статусов парка: подпись, сегменты по статусам, легенда «Status + число» (draft). */
export declare function StatusBar(props: StatusBarProps): JSX.Element;
/** Bulk action bar — массовые действия над выбранными строками таблицы (draft). */
export declare function BulkActionBar(props: BulkActionBarProps): JSX.Element;
export declare function Amount(props: AmountProps): JSX.Element;
export declare function Card(props: CardProps): JSX.Element;
/** Section header — заголовок секции внутри карточки или формы (draft). */
export declare function SectionHeader(props: SectionHeaderProps): JSX.Element;
/** Page header — шапка страницы: заголовок h1, подзаголовок, крошки, действия, табы (beta). */
export declare function Breadcrumbs(props: BreadcrumbsProps): JSX.Element;
export declare function Slider(props: SliderProps): JSX.Element;
export declare function Sparkline(props: SparklineProps): JSX.Element;
export declare function PageHeader(props: PageHeaderProps): JSX.Element;
export declare function StatCard(props: StatCardProps): JSX.Element;
export declare function Tooltip(props: TooltipProps): JSX.Element;
export declare function Toast(props: ToastProps): JSX.Element | null;
export declare function Suggest(props: SuggestProps): JSX.Element | null;
export declare function Tab(props: TabProps): JSX.Element;
export declare function Tabs(props: TabsProps): JSX.Element;
export declare function Segment(props: SegmentProps): JSX.Element;
export declare function Segmented(props: SegmentedProps): JSX.Element;
export declare function ListItem(props: ListItemProps): JSX.Element;
export declare function Notification(props: NotificationProps): JSX.Element;
export declare function Transaction(props: TransactionProps): JSX.Element;
export declare function MenuItem(props: MenuItemProps): JSX.Element;
export declare function Menu(props: MenuProps): JSX.Element;
export declare function Select(props: SelectProps): JSX.Element;
export declare function PasswordField(props: PasswordFieldProps): JSX.Element;

// ───────────── Пачка 3 — экраны майнинга ─────────────
type IconSlot = string | ReactNode;
type Series = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface IconProps {
  /** Имя иконки DS (`icons/svg/<name>.svg`; реестр — scripts/icons-code.mjs): sort, sort-line-down, chevron-down, chart-bar, file-excel, wallet, mining-coin… */
  name: string;
  /** sm 16 · md 20 · lg 24 · xl 32 (`icon/size/*`); цвет — currentColor. */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Смысловая иконка — role=img + aria-label; без label — декоративная (aria-hidden). */
  label?: string;
  className?: string;
}
export interface CoinProps {
  /** Тикер (btc, kas, ltc, doge) или имя файла Symbols (bitcoin-btc); нет в Symbols — нейтральный круг с первой буквой. */
  coin?: string;
  /** xs 16 · s 20 · m 24 · l 32 · xl 40 — по высоте строки или контрола. */
  size?: 'xs' | 's' | 'm' | 'l' | 'xl';
  /** Монета сети в правом нижнем углу (USDT TRC-20 / ERC-20); у XS нет. */
  network?: boolean;
  networkCoin?: string;
  skeleton?: boolean;
  /** Доступное имя; без него монета декоративна — название текстом рядом. */
  label?: string;
  className?: string;
}
export interface AvatarGroupProps {
  /** Люди по порядку. */
  people?: { name?: string; src?: string; initials?: string }[];
  /** По умолчанию xs; в следующем major — m (docs/migration/next-major.md). */
  size?: 'xs' | 's' | 'm' | 'l';
  /** Сколько показать: 2–4. */
  count?: number;
  showMore?: boolean;
  more?: string;
  /** Имя группы для читалки («Участники, 8»). */
  label?: string;
  className?: string;
}
export interface CoinStackProps {
  /** Тикеры по значимости: первая — главная. */
  coins: string[];
  /** s — монеты 24 · m — 32 · l — 40; нахлёст size/overlap. */
  size?: 's' | 'm' | 'l';
  /** Сколько монет показать: 2 | 3 | 4 (по умолчанию все, не больше 4). */
  count?: 2 | 3 | 4;
  /** Кружок «+N» — по умолчанию, когда монет больше count. */
  showMore?: boolean;
  more?: ReactNode;
  label?: string;
  className?: string;
}
export interface NavItemProps {
  label: ReactNode;
  /** Имя иконки DS или узел; обязательна, одна стилистика. */
  icon?: IconSlot;
  href?: string;
  /** Текущий раздел — ровно один на сайдбар: aria-current="page". */
  selected?: boolean;
  /** Свёрнутый сайдбар: только иконка, подпись — Tooltip и aria-label. */
  collapsed?: boolean;
  /** Counter Danger (число или true) — только то, что требует действия. */
  counter?: boolean | number | string;
  /** Метка справа: true + badgeLabel / badgeTone → Badge S, или свой узел Badge. С counter не показывается. */
  badge?: boolean | ReactNode;
  badgeLabel?: ReactNode;
  badgeTone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
  disabled?: boolean;
  onClick?: (e: unknown) => void;
  className?: string;
}
export interface KeyValueRowProps {
  /** 08.12 (GOAL-7 Q2): no-data — «—» (ноль — «0», это значение); stale — значение text/secondary, часы перед ним (давность — в шапке блока). */
  state?: 'default' | 'skeleton' | 'no-data' | 'stale';
  noDataText?: string;
  staleLabel?: string;
  /** Total — итог: одна на сводку, последней (линия сверху, Medium); Muted — второстепенная. */
  emphasis?: 'default' | 'total' | 'muted';
  /** Точечная линия от названия к значению — широкая строка. */
  leader?: boolean;
  /** Название (Key в Figma): `key` зарезервирован в React и Vue. До двух строк. */
  label: ReactNode;
  /** Полное строковое название при усечении. tooltip — Web, inline — сенсорный экран. */
  textDetails?: 'tooltip' | 'inline';
  /** Значение в формате локали с единицей; до 200 px, перенос без усечения (R-DAT-04). */
  value?: ReactNode;
  /** Загрузка (State=Skeleton): название остаётся, значение — плашка той же высоты. */
  skeleton?: boolean;
  className?: string;
}
export interface SearchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'defaultValue' | 'onChange'> {
  /** s 32 · m 40. */
  size?: 's' | 'm';
  /** Подсказка («Поиск воркеров»); то же, что placeholder. */
  text?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, event: unknown) => void;
  onClear?: (event: unknown) => void;
  clearLabel?: string;
  /** Доступное имя; по умолчанию — подсказка. */
  label?: string;
}
export interface SelectCompactOption { value: string | number; label: string; coin?: string; leading?: ReactNode; description?: ReactNode; disabled?: boolean }
export interface SelectCompactProps {
  /** Подпись значения; по умолчанию — выбранная опция. */
  text?: string;
  /** Что выбирается — доступное имя «Монета: KAS». */
  label?: string;
  /** Список (Menu listbox); без options — только кнопка: свой Menu / Sheet через onOpenChange. */
  options?: SelectCompactOption[];
  /** Переносит выбранное значение и подписи встроенного списка. */
  wrapText?: boolean;
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (value: string | number) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Coin или Coin stack; по умолчанию — монета опции. */
  leading?: ReactNode;
  showLeading?: boolean;
  disabled?: boolean;
  menuSize?: 'm' | 'l';
  className?: string;
}
/** Дата — ISO «ГГГГ-ММ-ДД» (или Date); период — { from, to }. */
export type DateValue = string | Date;
export interface DateRange { from: DateValue | null; to: DateValue | null }
export interface DateRangeFieldProps {
  label?: ReactNode;
  /** Готовые строки дат в формате локали («01.11.26»); между ними — направленная стрелка. Со встроенной панелью — из value. */
  from?: string;
  to?: string;
  placeholder?: string;
  /** Ограничение периода — до выбора; error — после (вместо hint). */
  hint?: ReactNode;
  error?: ReactNode;
  /** readonly / loading — 07.12 (E-147, как Figma State Read-only / Loading): панель не открывается, состояние уходит во вложенный Input. */
  state?: 'default' | 'error' | 'disabled' | 'readonly' | 'loading' | 'skeleton';
  labelPosition?: 'on-border' | 'above';
  /** Размер вложенного Input (07.12, E-138; только добавлено): Figma и legacy `DateRange.Field` — l 56; без size — m 48, как раньше (в следующем major по умолчанию l, NM-21). */
  size?: 's' | 'm' | 'l';
  /** Панель продукта: нажатие, Enter, Space, ↓. Вызывается и со встроенной панелью. */
  onOpen?: (event: unknown) => void;
  /** Встроенный поповер с Date range panel (true или её props). Без него — только onOpen. */
  panel?: boolean | DateRangePanelProps;
  /** Применённый период (ISO); без value — неуправляемый (defaultValue). onChange — по «Применить». */
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: { from: string; to: string }) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Формат даты в поле; по умолчанию — локаль, дд.мм.гг. */
  formatDate?: (iso: string) => string;
  locale?: string;
  className?: string;
}
export type DateCellState = 'default' | 'today' | 'selected' | 'range-start' | 'range-middle' | 'range-end' | 'outside';
export interface DateCellProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Число дня 1–31 (не переводится, не зеркалится). */
  day?: ReactNode;
  /** Одно смысловое состояние на день; Hover / Pressed / Focus — из платформы. */
  state?: DateCellState;
  /** Недоступен: зачёркнут, без click (aria-disabled, фокус остаётся для клавиатуры). */
  disabled?: boolean;
  /** Полная дата для озвучки («14 октября 2026»). */
  label?: string;
}
export interface CalendarProps {
  /** single — одна дата; range — период (первый выбор — начало, второй — конец). */
  mode?: 'single' | 'range';
  /** single — ISO-дата; range — { from, to }. Без value — неуправляемый. */
  value?: DateValue | DateRange | null;
  defaultValue?: DateValue | DateRange | null;
  /** Выбрана дата (single) или обе даты периода (range). */
  onChange?: (value: any) => void;
  /** Показанный месяц (любая дата месяца). */
  month?: DateValue;
  defaultMonth?: DateValue;
  onMonthChange?: (month: string) => void;
  /** «Сегодня» — обводкой (по умолчанию — текущая дата). */
  today?: DateValue;
  min?: DateValue;
  max?: DateValue;
  /** Недоступные даты (будущие для истории) — Date cell Disabled. */
  isDateDisabled?: (iso: string) => boolean;
  /** Локаль: месяц, дни недели, озвучка; неделя — по CLDR (ru — с понедельника). */
  locale?: string;
  /** 0 — воскресенье … 6; по умолчанию — по локали. */
  weekStart?: number;
  prevLabel?: string;
  nextLabel?: string;
  selectedLabel?: string;
  /** Esc в сетке — закрыть контейнер (Dropdown panel, Sheet). */
  onEscape?: (event: unknown) => void;
  /** Без своей подложки, тени и полей — внутри Date range panel. */
  plain?: boolean;
  /** 2 — два месяца рядом, общая навигация («‹» у первого, «›» у второго), дни чужого месяца не показываются (01.12). По умолчанию 1. */
  months?: 1 | 2;
  label?: string;
  className?: string;
}
export interface DatePreset { value: string; label: ReactNode; days?: number; months?: number; range?: (today: string) => DateRange }
export interface DateRangePanelProps {
  /** 08.12 (E-486): предел длины периода, дней (включая оба конца). Пределы min / max / maxDays действуют на пресеты (за пределом — недоступен) и на «Применить». */
  maxDays?: number;
  /** invalid — причина строкой hint (text/danger), «Применить» выключена; ставится и само, когда период вне пределов. */
  state?: 'default' | 'invalid';
  /** Ограничение периода строкой над кнопками; без текста при нарушении — причина по проверке. */
  hint?: ReactNode;
  /** true — пресеты слева (Web); false — без них (мобильный, в Sheet). */
  presets?: boolean;
  /** По умолчанию: Сегодня · 7 дней · 30 дней · Квартал · Год · Свой период. */
  presetItems?: DatePreset[];
  preset?: string;
  defaultPreset?: string;
  onPresetChange?: (value: string | undefined) => void;
  /** Период в календаре (черновик до «Применить»). */
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: { from: string; to: string }) => void;
  /** «Применить»; Web — только по кнопке, applyOnSelect — сразу по второй дате (по умолчанию при presets=false). */
  onApply?: (range: { from: string; to: string }) => void;
  applyOnSelect?: boolean;
  onReset?: () => void;
  /** Esc — закрыть без применения. */
  onClose?: (event: unknown) => void;
  showReset?: boolean;
  /** 1 — один месяц (Compact, узкие места; по умолчанию); 2 — два месяца рядом (Web, как legacy DateRange.Panel, 01.12). */
  months?: 1 | 2;
  /** «Сегодня» — Tertiary S слева в футере: показать текущий месяц (выбор не меняет). По умолчанию true. */
  showToday?: boolean;
  todayLabel?: string;
  onToday?: (e: unknown) => void;
  resetLabel?: string;
  applyLabel?: string;
  /** aria-label диалога. */
  label?: string;
  presetsLabel?: string;
  today?: DateValue;
  min?: DateValue;
  max?: DateValue;
  isDateDisabled?: (iso: string) => boolean;
  locale?: string;
  weekStart?: number;
  id?: string;
  className?: string;
}
export interface PageIndicatorProps {
  /** 2–5 слайдов; больше — счётчик «3 / 12». */
  count?: number;
  /** Номер текущего слайда с 1. */
  selected?: number;
  /** Точки кликабельны (есть свайп или стрелки); без него — декоративны. */
  onSelect?: (n: number, event: unknown) => void;
  label?: string;
  className?: string;
}
export interface LegendSwatchProps {
  /** bar — вертикальная полоска 2 × 12 (по умолчанию, как legacy: легенда и тултип); dot — точка; line — линии (серии 5–8 пунктиром).
   *  Следующий major: по умолчанию dot · tone success · size m (= Figma Marker) (docs/migration/next-major.md). */
  marker?: 'bar' | 'dot' | 'line';
  /** 1 — border/accent (основная серия, по умолчанию), 2–8 — data/2…8. */
  series?: Series;
  /** Статусный цвет status/<tone>/solid (Chart gauge, доли статусов) — вместо series. */
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  /** Figma Size: s 6 · m 8 · l 12 (легенда и тултип графика). Без size — как раньше: поле 12, с tone — 8; в следующем major по умолчанию m. */
  size?: 's' | 'm' | 'l';
  className?: string;
}
export interface LegendItemProps {
  label: ReactNode;
  /** Полная строковая подпись статичной легенды при усечении. */
  textDetails?: 'tooltip' | 'inline';
  /** Перенос полной подписи при сохранении одной кнопки серии. */
  wrapLabel?: boolean;
  value?: ReactNode;
  showValue?: boolean;
  selected?: boolean;
  /** По умолчанию bar (01.12, Marker Shape=Bar). */
  marker?: 'bar' | 'dot' | 'line';
  series?: Series;
  tone?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  skeleton?: boolean;
  /** Кликабельная легенда — скрыть / показать серию (aria-pressed). */
  onClick?: (e: unknown) => void;
  className?: string;
}
export interface ChartMetricProps {
  /** 08.12 (GOAL-7 Q2): no-data — «—», единица остаётся, тон не применяется; stale — значение text/secondary + часы и давность. */
  state?: 'default' | 'skeleton' | 'no-data' | 'stale';
  /** Давность данных для state="stale": «5 мин назад» (рядом — часы). Один раз на источник данных. */
  updated?: ReactNode;
  noDataText?: string;
  /** Смысл значения, не оценка. */
  /** neutral — синоним default (08.12, E-503: одно имя «без оценки» с Stat card; default → neutral — NM-27). */
  tone?: 'default' | 'neutral' | 'danger' | 'warning' | 'success';
  label: ReactNode;
  /** Полная текстовая подпись при усечении. tooltip — Web, inline — сенсорный экран. */
  textDetails?: 'tooltip' | 'inline';
  value?: ReactNode;
  unit?: ReactNode;
  showUnit?: boolean;
  /** true — lightning; имя иконки DS или узел; цвет — как у значения. */
  icon?: boolean | IconSlot;
  /** Загрузка (State=Skeleton): подпись остаётся, строка значения — плашка той же высоты; value не нужен. */
  skeleton?: boolean;
  className?: string;
}
export type SortDir = 'none' | 'ascending' | 'descending';
export interface TableHeaderCellProps {
  /** start — текст, даты; end — числа и суммы. */
  align?: 'start' | 'end';
  /** Без sort — неуправляемый от defaultSort; клик: None → Descending → Ascending. */
  sort?: SortDir;
  defaultSort?: SortDir;
  onSort?: (sort: SortDir) => void;
  sortable?: boolean;
  label: ReactNode;
  showFilter?: boolean;
  showInfo?: boolean;
  infoLabel?: string;
  /** «i» — отдельная кнопка после подписи (своя остановка Tab): открыть Tooltip с пояснением. */
  onInfo?: (e: unknown) => void;
  /** Checkbox «выбрать все» перед подписью — первая колонка таблицы с выбором строк (22.11). */
  selectAll?: boolean;
  /** off | on | indeterminate (выбрана часть строк). */
  selectStatus?: 'off' | 'on' | 'indeterminate';
  onSelectAll?: (checked: boolean, event: any) => void;
  /** Доступное имя чекбокса: «Выбрать все». */
  selectLabel?: string;
  skeleton?: boolean;
  width?: number | string;
  className?: string;
}
export interface TableCellProps {
  /** 08.12 (GOAL-7 Q2): no-data — «—» (пустая ячейка без «—» запрещена); stale — значение text/secondary, вторая строка — часы и давность. */
  state?: 'default' | 'skeleton' | 'disabled' | 'no-data' | 'stale';
  /** Давность данных для state="stale": «5 мин назад» (рядом — часы). Один раз на источник данных. */
  updated?: ReactNode;
  noDataText?: string;
  align?: 'start' | 'end';
  /** Две строки текста по умолчанию; иначе — children (атом DS: Coin, Amount, Status, Icon button…). */
  primary?: ReactNode;
  secondary?: ReactNode;
  /** Full text for clipped string values in start-aligned cells. */
  textDetails?: 'tooltip' | 'inline';
  children?: ReactNode;
  skeleton?: boolean;
  disabled?: boolean;
  className?: string;
}
export interface TableRowProps {
  /** compact 48 — одна строка; regular 64 — две строки и медиа. Одна плотность на таблицу. */
  density?: 'compact' | 'regular';
  selected?: boolean;
  /** Строка открывает детали: Hover / Pressed, Tab + Enter. */
  onClick?: (e: unknown) => void;
  children?: ReactNode;
  className?: string;
}
export interface TableColumn<R = any> { key: string; label: ReactNode; align?: 'start' | 'end'; sortable?: boolean; width?: number | string; render?: (row: R) => ReactNode; textDetails?: TableCellProps['textDetails']; /** Свойства Table header cell колонки: selectAll, selectStatus, onSelectAll. */ th?: Partial<TableHeaderCellProps> }
export interface TableProps<R = any> {
  /** Opt-in client pagination. Sort/filter the full rows before passing them; 0 keeps all rows. */
  pageSize?: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Minimum table width; overflow stays inside a keyboard-focusable scroll region. */
  minWidth?: number | string;
  previousLabel?: string;
  nextLabel?: string;
  paginationLabel?: string;
  columns?: TableColumn<R>[];
  rows?: (R & { id?: string | number; selected?: boolean })[];
  density?: 'compact' | 'regular';
  /** Текущая сортировка; данные сортирует продукт. */
  sort?: { key: string; dir: SortDir } | null;
  defaultSort?: { key: string; dir: SortDir } | null;
  onSort?: (sort: { key: string; dir: SortDir }) => void;
  onRowClick?: (row: R, event: unknown) => void;
  skeletonRows?: number;
  label?: string;
  caption?: ReactNode;
  children?: ReactNode;
  className?: string;
}
export interface PromoCardProps {
  /** s — сайдбар (222); m — мобильный веб и App (335); l — дашборд Web (545). По умолчанию s; в следующем major — m (docs/migration/next-major.md). */
  size?: 's' | 'm' | 'l';
  /** accent — главная акция экрана: градиентная обводка, действие Primary. */
  tone?: 'neutral' | 'accent';
  /** center — анонс без картинки и закрытия: бейдж над заголовком. */
  align?: 'start' | 'center';
  title: ReactNode;
  description?: ReactNode;
  showDescription?: boolean;
  showAction?: boolean;
  actionLabel?: ReactNode;
  onAction?: (e: unknown) => void;
  showMedia?: boolean;
  /** Картинка: src или узел; alt пустой — смысла без текста не несёт. */
  media?: string | ReactNode;
  showClose?: boolean;
  onClose?: (e: unknown) => void;
  closeLabel?: string;
  showBadge?: boolean;
  badgeLabel?: ReactNode;
  children?: ReactNode;
  className?: string;
}
export interface SidebarNavEntry extends Partial<NavItemProps> { divider?: boolean; key?: string | number }
/** Пункт Sidebar layout="full" (служебный `_Sidebar nav item`, 1:1 legacy «Sidebar item»). */
export interface SidebarNavItemProps {
  label: ReactNode;
  /** Имя иконки DS (nav-dashboard, nav-wallet, nav-card, nav-mining, nav-exchange, nav-p2p, nav-loan, nav-soon, nav-referrals, nav-faq…) или узел. */
  icon?: string | ReactNode;
  /** Текущий раздел: полоска и свечение слева, подложка surface/hover, иконка icon/accent; aria-current="page". */
  selected?: boolean;
  /** Замок после подписи (раздел недоступен). */
  lock?: boolean;
  lockLabel?: string;
  /** Текст бейджа («0% Комиссия», «Новое»). */
  badge?: ReactNode;
  badgeTone?: 'neutral' | 'accent';
  href?: string;
  onClick?: (e: unknown) => void;
  className?: string;
}
export interface SidebarProps {
  /** sidebar — плавающая панель L1 (по умолчанию); full (30.11) — 1:1 legacy «sidebar / default»: баланс, круглые кнопки, Sidebar nav item. */
  layout?: 'sidebar' | 'full';
  /** full: чип «платформа» (шеврон) у логотипа; по умолчанию — когда есть onPlatform. */
  showPlatform?: boolean;
  onPlatform?: (e: unknown) => void;
  platformLabel?: string;
  /** full: баланс («Баланс», валюта, сумма 28 Bold, копейки text/tertiary, «Скрыть баланс»). */
  balance?: { label?: ReactNode; currency?: ReactNode; value: ReactNode; cents?: ReactNode; hideLabel?: ReactNode; onHide?: (e: unknown) => void };
  /** full: круглые кнопки 40 (пополнить, обменять, отправить). */
  hotkeys?: { icon: string | ReactNode; label: string; onClick?: (e: unknown) => void }[];
  /** full: вторая группа навигации под разделителем (items — первая; пункты — SidebarNavItemProps). */
  secondaryItems?: SidebarNavItemProps[];
  /** Рейка 72: только иконки, подписи в Tooltip; промо скрыто. */
  collapsed?: boolean;
  /** Кнопка «свернуть / развернуть» (aria-expanded). */
  onCollapsedChange?: (collapsed: boolean) => void;
  header?: ReactNode;
  logo?: ReactNode;
  /** Язык — Button Tertiary XS («RU»). */
  language?: ReactNode;
  onLanguage?: (e: unknown) => void;
  /** Главное действие — Button Primary S на всю ширину. */
  cta?: ReactNode;
  nav?: ReactNode;
  items?: (SidebarNavEntry | SidebarNavItemProps)[];
  /** Promo card S; false — без промо. */
  promo?: boolean | ReactNode;
  footer?: ReactNode;
  account?: { name: string; link?: ReactNode; src?: string; onClick?: (e: unknown) => void };
  label?: string;
  className?: string;
}
/** `null`, `undefined`, пустая строка и неконечные числа обозначают пропуск. Ноль — значение. */
export type ChartDatum = number | null | undefined | '';

export interface ChartSeries {
  name?: string;
  data: ChartDatum[];
  /** Единица в тултипе («TH/s»); format вызывается для числовых значений. */
  unit?: string;
  format?: (value: number) => string;
  /** Маркер в тултипе — как в легенде. */
  marker?: 'dot' | 'line';
}
export interface ChartCrosshairProps {
  /** line — линии и области (линия + точки серий); bar — столбцы (полоса). */
  target?: 'line' | 'bar';
  /** Положение по X, % ширины области графика. */
  x?: number;
  /** Точки серий: y — % высоты сверху, series — цвет 1–8. */
  points?: { y: number; series?: number }[];
  /** Ширина полосы (bar), %. */
  band?: number;
  className?: string;
  style?: Record<string, unknown>;
}
/** unit + fiat — строка под значением («Dollar, $» … «≈ $1 268.22», showFiat). */
export interface ChartTooltipRow { /** 08.12: noData — пропуск графика: «—» и строка noDataText вместо значения. */ noData?: boolean; noDataText?: ReactNode; label: ReactNode; value?: ReactNode; unit?: ReactNode; fiat?: ReactNode; series?: number; marker?: 'bar' | 'dot' | 'line'; tone?: 'default' | 'danger' | 'warning' }
export interface ChartTooltipProps {
  /** 08.12: строка под «—» у rows[].noData (пропуск графика). По умолчанию «Нет данных». */
  noDataText?: ReactNode;
  /** 1–4 строки (Figma Rows); больше — первые 4 и «+N». */
  rows?: ChartTooltipRow[];
  date?: ReactNode;
  time?: ReactNode;
  /** Дата и время внизу под разделителем (01.12, legacy). */
  showDate?: boolean;
  /** Строка фиата под значением (unit, fiat строки). По умолчанию true. */
  showFiat?: boolean;
  /** «+N»; по умолчанию — когда строк больше 4. */
  showMore?: boolean;
  moreLabel?: ReactNode;
  /** role=status + aria-live=polite; false — когда озвучивает график. */
  live?: boolean;
  className?: string;
  style?: Record<string, unknown>;
}
export interface ChartPlotProps {
  /** 08.12 (GOAL-7 Q2): state="error" — сетка остаётся, текст и «Повторить». Данные: отрицательные — шкала со знаком и линия нуля; null / '' / NaN — пропуск (не ноль): линия рвётся, полоса, тултип «—» + noDataText. */
  errorText?: ReactNode;
  retryLabel?: string;
  onRetry?: (event: MouseEvent) => void;
  noDataText?: string;
  /** line-bars — хешрейт + реджекты на второй оси; dual-area — две величины; stacked-bars — доли по статусам. */
  type?: 'bars' | 'line' | 'area' | 'line-bars' | 'multi-line' | 'dual-area' | 'stacked-bars';
  /** Серия 1 — border/accent, далее data/2…8; вторая ось — data/4. */
  series?: ChartSeries[];
  /** Подписи X по точкам; показывается не больше xTicks (Web 6, мобильный 3). */
  labels?: string[];
  xTicks?: number;
  yLeft?: { ticks: number[] };
  yRight?: { ticks: number[] };
  format?: (value: number, axis: 'left' | 'right') => string;
  height?: number;
  state?: 'default' | 'skeleton' | 'empty' | 'disabled' | 'error';
  emptyText?: string;
  /** Что показывает и за какой период (role=img; интерактивный — role=group «график»). */
  label?: string;
  /** Hover: Chart crosshair + Chart tooltip по указателю, касанию и стрелкам (← / →, Home / End, Enter — закрепить, Esc — скрыть); aria-live озвучивает точку. */
  interactive?: boolean;
  /** Выбранная точка (null — нет); без index — неуправляемый. */
  index?: number | null;
  defaultIndex?: number | null;
  onIndexChange?: (index: number | null) => void;
  /** Шапка тултипа: дата и время по точкам; по умолчанию дата — labels. */
  dates?: string[];
  times?: string[];
  /** Форматирует числовое значение в тултипе, если у серии нет format. */
  valueFormat?: (value: number, seriesIndex: number) => string;
  className?: string;
}
export interface ChartCardProps {
  label?: string;
  /** Шапка 01.12 (как legacy .stat card): заголовок Label/LG. */
  title?: ReactNode;
  /** Значение Display/MD (28 Compact · 40 Web). */
  value?: ReactNode;
  /** Подпись Body/MD text-secondary («Всего $1 268.22 · 24H»). */
  caption?: ReactNode;
  /** Показывает заголовок и подпись штатной шапки с переносом, включая emcd-fit. */
  wrapText?: boolean;
  /** Мини-табы Tabs S под значением: [{ value, label, counter }]. */
  tabs?: { value: string | number; label: ReactNode; counter?: number }[];
  tab?: string | number;
  defaultTab?: string | number;
  onTabChange?: (value: string | number) => void;
  tabsLabel?: string;
  /** Несколько показателей (Chart metric × 1–3) — вместо title / value. */
  metrics?: ChartMetricProps[];
  /** Период — ряд Chip (выбранный — белый); не Segmented. */
  periods?: { value: string | number; label: ReactNode }[];
  period?: string | number;
  defaultPeriod?: string | number;
  onPeriodChange?: (value: string | number) => void;
  /** s — Web; m — Compact (на всю ширину равными долями). */
  periodSize?: 's' | 'm';
  periodLabel?: string;
  /** Контрол справа в шапке вместо периода (22.11): Select compact единицы «TH/s» (Мониторинг). */
  trailing?: ReactNode;
  /** Легенда — над графиком, в конце Top (19.11); две серии на двух осях — по краям. */
  legend?: LegendItemProps[];
  /** Bottom — итог за период. */
  sum?: ReactNode;
  showBottom?: boolean;
  top?: ReactNode;
  bottom?: ReactNode;
  /** Content — Chart plot. */
  children?: ReactNode;
  content?: ReactNode;
  className?: string;
}
export interface TopBarProps {
  /** Высота — `size/top-bar/height` по `data-platform` (52 / 64 / 48) и поля space/4 под `emcd-fit` (NM-22); без него — 56.
   *  mobile-web — логотип, аккаунт, баланс, «Меню»; app (19.11) — Select compact аккаунта в начале, Select compact монеты (Coin stack) + Icon button Tertiary M «+» в конце; без логотипа, баланса и меню. */
  platform?: 'mobile-web' | 'app';
  /** root — корневой экран раздела (по умолчанию); inner (20.11) — вложенный: «Назад» · заголовок по центру · одно действие справа. */
  level?: 'root' | 'inner';
  /** inner: заголовок экрана (h1). */
  title?: ReactNode;
  /** Переносит полный заголовок вложенного экрана при level="inner". */
  wrapText?: boolean;
  /** inner: «Назад». */
  onBack?: (e?: unknown) => void;
  /** inner: подпись «Назад» для читалки. По умолчанию «Назад». */
  backLabel?: string;
  /** inner: одно действие справа (Icon button Ghost M). */
  action?: ReactNode;
  /** Только mobile-web. По умолчанию — знак EMCD (logo-emcd, 24). */
  logo?: ReactNode;
  /** Имя аккаунта (app — подпись Select compact без leading). */
  account?: ReactNode;
  /** mobile-web — нажатие на аккаунт; app без accountOptions — открыть свой список (Sheet). */
  onAccount?: (e?: unknown) => void;
  /** app: список аккаунтов (Menu listbox Select compact). */
  accountOptions?: SelectCompactOption[];
  accountValue?: string | number;
  onAccountChange?: (value: string | number) => void;
  /** app: подпись монеты («BTC»). */
  coin?: string;
  /** app: тикеры Coin stack в leading монеты; по умолчанию [coin]. */
  coins?: string[];
  coinOptions?: SelectCompactOption[];
  coinValue?: string | number;
  onCoinChange?: (value: string | number) => void;
  /** app без coinOptions — открыть свой список монет. */
  onCoin?: () => void;
  /** app: Icon button Tertiary M «+». */
  onAdd?: (e: unknown) => void;
  /** Доступное имя «+» — «Подключить». */
  addLabel?: string;
  /** Иконка действия App Root (22.11): по умолчанию «plus»; дашборд майнинга — «settings». */
  addIcon?: string;
  balance?: string;
  /** Копейки — text-tertiary («.78»). */
  cents?: string;
  showBalance?: boolean;
  onBalance?: (e: unknown) => void;
  onMenu?: (e: unknown) => void;
  menuLabel?: string;
  className?: string;
}
export interface StatusSummaryItem { tone: 'danger' | 'warning' | 'neutral' | 'success'; label: string; value?: ReactNode }
export interface StatusSummaryProps {
  /** column — Web (колонка у графика; плитки по содержимому под `emcd-fit`, NM-23); row — Compact (ряд + «Все воркеры»). */
  layout?: 'column' | 'row';
  offline?: ReactNode;
  unstable?: ReactNode;
  active?: ReactNode;
  items?: StatusSummaryItem[];
  onItem?: (item: StatusSummaryItem, e: unknown) => void;
  showAllLink?: boolean;
  allLinkLabel?: ReactNode;
  onAllLink?: (e: unknown) => void;
  /** Загрузка: плитки Stat card Skeleton, Tone=Neutral, та же высота. */
  skeleton?: boolean;
  className?: string;
}
export interface PromoCarouselProps {
  /** 2–5 Promo card M. */
  slides?: ReactNode[];
  children?: ReactNode;
  label?: string;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  className?: string;
}
export interface ActionBarProps {
  /** 1 — Primary; 2 — Tertiary поровну. Размер кнопок — M; во флоу App — `size: 'l'` у действия (patterns §7.0 п. 3, E-279). */
  actions?: (Omit<ButtonProps, 'iconLeft'> & { iconLeft?: IconSlot })[];
  /** Бейдж автодействия (Badge S Neutral Subtle) над последней кнопкой, справа сверху (19.11; только с actions). По умолчанию false. */
  badge?: boolean;
  /** Текст бейджа. По умолчанию «A». */
  badgeText?: string;
  /** Доступное описание кнопки с бейджем (aria-describedby). По умолчанию «Автодействие включено». */
  badgeLabel?: string;
  children?: ReactNode;
  className?: string;
}

// ───────────── Пачка 5 (19.11) — App ─────────────
export interface FloatingButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** По умолчанию icon; в следующем major — extended (как Figma) (docs/migration/next-major.md). icon — круг 56 (только Primary L), однозначная иконка; extended — иконка + подпись до 20 знаков, при прокрутке вниз продукт сворачивает в icon. */
  layout?: 'icon' | 'extended';
  /** Только extended: l 56 — главное действие экрана-списка (поля 20, зазор 8); m 40 — вспомогательное поверх списка или дашборда (поля 16, зазор 6). */
  size?: 'm' | 'l'; // по умолчанию l; в следующем major — m
  /** Только extended: primary — главное; secondary — нейтральное («Выгрузить»): action-secondary-default, подпись text-primary, иконка icon-primary. */
  type?: 'primary' | 'secondary';
  /** Подпись extended; у icon — доступное имя (aria-label). Обязательна. */
  label: string;
  /** Имя иконки DS или узел. По умолчанию plus. */
  icon?: IconSlot;
  /** Spinner L 24 вместо иконки, нажатие блокируется. */
  loading?: boolean;
  htmlType?: 'button' | 'submit' | 'reset';
}
export interface TabBarItemProps {
  /** item — раздел (иконка 24 + подпись); action — центральная мультикнопка App («E» → шит быстрых действий): плашка 56 × 40, только иконка, без selected; одна на Tab bar, по центру. */
  type?: 'item' | 'action';
  /** Текущий раздел: aria-current="page", icon-accent + text-accent. Ровно один в Tab bar. */
  selected?: boolean;
  /** Подпись — одно слово; у action — доступное имя (обязательно). */
  label: string;
  /** Имя иконки DS или узел (логотип у action). По умолчанию: item — dots-grid, action — logo-emcd (знак EMCD). */
  icon?: IconSlot;
  /** Точка без числа: в разделе есть то, что требует действия. */
  badgeDot?: boolean;
  /** Добавка к доступному имени при badgeDot. По умолчанию «есть уведомления». */
  badgeLabel?: string;
  href?: string;
  onClick?: (event: unknown) => void;
  className?: string;
}
/** @deprecated 02.12 — старый Tab bar (Figma 66:371, в архиве); новый — TabBarProps. */
export interface TabBarDeprecatedProps {
  /** 3–5 пунктов, порядок как в Sidebar; action — одна, по центру. value — ключ раздела (по умолчанию label). */
  items?: (TabBarItemProps & { value?: string | number })[];
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (value: string | number) => void;
  /** Нажатие на пункт type="action". */
  onAction?: (item: TabBarItemProps) => void;
  /** Нижнее поле safe area (os-safe-area-bottom / env(safe-area-inset-bottom)). Off — только если safe area отдал родитель. По умолчанию true. */
  safeArea?: boolean;
  /** aria-label nav. По умолчанию «Основная навигация». */
  label?: string;
  children?: ReactNode;
  className?: string;
}
export type TabBarSection = 'home' | 'mining' | 'earn' | 'assets';
/** Tab bar (02.12, Figma «Tab bar» 2681:1078 — 1:1 legacy App): Home · Mining · Earn · Assets + центральная кнопка со знаком EMCD. */
export interface TabBarProps {
  /** Выбранный раздел (Figma Selected). Без selected — неуправляемый (defaultSelected, по умолчанию home). */
  selected?: TabBarSection;
  defaultSelected?: TabBarSection;
  onChange?: (value: TabBarSection, event?: unknown) => void;
  /** Центральная кнопка (знак EMCD). D4: только pool App. По умолчанию true; в следующем major — false (NM-19) — передавайте явно. */
  showAction?: boolean;
  /** Центральная кнопка (знак EMCD) — шит быстрых действий. */
  onAction?: (event: unknown) => void;
  /** Доступное имя центральной кнопки. По умолчанию «Быстрые действия». */
  actionLabel?: string;
  /** Подписи разделов (по умолчанию Home, Mining, Earn, Assets — как legacy). */
  labels?: Partial<Record<TabBarSection, ReactNode>>;
  /** Ссылки разделов — пункт рендерится как <a>. */
  hrefs?: Partial<Record<TabBarSection, string>>;
  /** Нижнее поле env(safe-area-inset-bottom). По умолчанию true. */
  safeArea?: boolean;
  /** Полоса Home indicator iOS (только для макетов: 56 + 34 = 90). */
  homeIndicator?: boolean;
  label?: string;
  className?: string;
}

export declare function Icon(props: IconProps): JSX.Element;
export declare function Coin(props: CoinProps): JSX.Element;
export declare function CoinStack(props: CoinStackProps): JSX.Element;
export declare function AvatarGroup(props: AvatarGroupProps): JSX.Element;
export declare function NavItem(props: NavItemProps): JSX.Element;
export declare function KeyValueRow(props: KeyValueRowProps): JSX.Element;
export declare function Search(props: SearchProps): JSX.Element;
export declare function SelectCompact(props: SelectCompactProps): JSX.Element;
export declare function DateRangeField(props: DateRangeFieldProps): JSX.Element;
export declare function DateCell(props: DateCellProps): JSX.Element;
export declare function Calendar(props: CalendarProps): JSX.Element;
export declare function DateRangePanel(props: DateRangePanelProps): JSX.Element;
export declare function PageIndicator(props: PageIndicatorProps): JSX.Element;
export declare function LegendSwatch(props: LegendSwatchProps): JSX.Element;
export declare function LegendItem(props: LegendItemProps): JSX.Element;
export declare function ChartMetric(props: ChartMetricProps): JSX.Element;
export declare function TableHeaderCell(props: TableHeaderCellProps): JSX.Element;
export declare function TableCell(props: TableCellProps): JSX.Element;
export declare function TableRow(props: TableRowProps): JSX.Element;
export declare function Table<R = any>(props: TableProps<R>): JSX.Element;
export declare function PromoCard(props: PromoCardProps): JSX.Element | null;
export declare function Sidebar(props: SidebarProps): JSX.Element;
export declare function ChartCrosshair(props: ChartCrosshairProps): JSX.Element;
export declare function ChartTooltip(props: ChartTooltipProps): JSX.Element;
export declare function ChartPlot(props: ChartPlotProps): JSX.Element;
export declare function ChartCard(props: ChartCardProps): JSX.Element;
export declare function TopBar(props: TopBarProps): JSX.Element;
export interface SheetProps {
  open?: boolean;
  /** Заголовок шторки (h2, heading/md Bold). */
  title?: ReactNode;
  /** Полный заголовок с переносом. Высокая шторка прокручивается целиком. */
  wrapText?: boolean;
  /** Грабер сверху. По умолчанию true. */
  showGrabber?: boolean;
  showClose?: boolean;
  /** Закрытие Escape, тапом по затемнению и свайпом вниз за грабер / шапку (05.12). По умолчанию true; false — необратимый шаг. */
  dismissible?: boolean;
  onClose?: (e?: unknown) => void;
  closeLabel?: string;
  /** До двух Icon button в шапке. */
  headerActions?: ReactNode;
  /** Кнопки L на всю ширину. */
  footer?: ReactNode;
  /** Во всю высоту (поток формы, кнопка внизу). */
  fullHeight?: boolean;
  /** Подложка surface-overlay; тап по ней — onClose. По умолчанию true. */
  scrim?: boolean;
  children?: ReactNode;
  className?: string;
}
export declare function Sheet(props: SheetProps): JSX.Element | null;
export declare function StatusSummary(props: StatusSummaryProps): JSX.Element;
export declare function PromoCarousel(props: PromoCarouselProps): JSX.Element;
export declare function ActionBar(props: ActionBarProps): JSX.Element;
export declare function FloatingButton(props: FloatingButtonProps): JSX.Element;
export declare function TabBarItem(props: TabBarItemProps): JSX.Element;
export declare function TabBar(props: TabBarProps): JSX.Element;
export declare function SidebarNavItem(props: SidebarNavItemProps): JSX.Element;
/** @deprecated 02.12 — старый Tab bar с произвольными пунктами (WL); новый — TabBar. */
export declare function TabBarDeprecated(props: TabBarDeprecatedProps): JSX.Element;

// ───────────── Пачка 02.12 — структурные пункты синка 01.12 ─────────────
export interface ChartGaugeSegment { tone: 'danger' | 'warning' | 'success' | 'neutral' | 'info'; label?: ReactNode; count: number; value?: ReactNode }
export interface ChartGaugeProps {
  /** 08.12: подпись Badge при перегрузке (percent > 100 или state="overload", оба type): «Перегрузка 112 %». */
  overloadLabel?: string;
  /** segments — распределение по 2–5 статусам с итогом и легендой; value — одно значение на шкале (как legacy bar widget circle). */
  type?: 'segments' | 'value';
  /** empty — серая дуга, «—», «Нет данных», в легенде «—». overload (и само при percent > 100): value — полная дуга danger + Badge «Перегрузка N %»;
   *  segments (08.12 ит. 2) — итог text/danger и Badge Danger под подписью, сегменты и легенда как в Default, высота та же. */
  state?: 'default' | 'empty' | 'overload';
  /** От плохого к хорошему: danger → warning → success → neutral. Сегмент не меньше 8 % дуги. */
  segments?: ChartGaugeSegment[];
  /** Итог в центре (segments, Heading/XL) или значение (value, Display/MD цвета статуса). */
  value?: ReactNode;
  caption?: ReactNode;
  showLegend?: boolean;
  /** value: статус дуги, значения и Badge. */
  tone?: 'success' | 'warning' | 'danger' | 'neutral';
  /** value: заполнение 0–100; больше 100 — перегрузка (и у segments: число в Badge «Перегрузка N %»). */
  percent?: number;
  /** value: подпись Badge S статуса («Низкий риск»); при перегрузке — свой текст Badge вместо «Перегрузка N %» (оба type). */
  badge?: ReactNode;
  /** value: подписи порогов [min, t1, t2, max] (Body/SM, text/tertiary). */
  scale?: ReactNode[];
  emptyCaption?: ReactNode;
  label?: string;
  /** Клик по пункту легенды — фильтр списка ниже. */
  onSegment?: (segment: ChartGaugeSegment) => void;
  className?: string;
}
export interface ChartAxisProps {
  /** left — ось Y основной серии (по правому краю); right — вторая ось Y (по левому краю); bottom — ось X. */
  position?: 'left' | 'right' | 'bottom';
  /** Y — сверху вниз (по линиям сетки Chart plot); X — слева направо. С единицами («20 TH/s»). */
  labels?: ReactNode[];
  /** Высота оси Y — как у Chart plot. По умолчанию 140. */
  height?: number | string;
  className?: string;
  style?: Record<string, unknown>;
}
export interface TooltipTourProps {
  /** top — подсказка над элементом (уголок снизу); bottom — под элементом. */
  placement?: 'top' | 'bottom';
  tone?: 'neutral' | 'accent';
  title: ReactNode;
  description?: ReactNode;
  /** Текущий шаг (с 1) и всего шагов — точки Page indicator и «Шаг N из M». */
  step?: number;
  total?: number;
  stepLabel?: ReactNode;
  /** «Шаг N из M» над заголовком. По умолчанию false (01.12, как legacy). */
  showStep?: boolean;
  /** «Пропустить» (Link S). По умолчанию false. */
  showSkip?: boolean;
  skipLabel?: string;
  onSkip?: (e: unknown) => void;
  showClose?: boolean;
  onClose?: (e: unknown) => void;
  closeLabel?: string;
  /** Картинка 120 (radius/inner); содержимое — продукт. */
  showMedia?: boolean;
  media?: ReactNode;
  showProgress?: boolean;
  nextLabel?: string;
  /** Подпись «Далее» на последнем шаге. */
  doneLabel?: string;
  onNext?: (e: unknown) => void;
  className?: string;
}
export declare function ChartGauge(props: ChartGaugeProps): JSX.Element;
export declare function ChartAxis(props: ChartAxisProps): JSX.Element;
export declare function TooltipTour(props: TooltipTourProps): JSX.Element;
export interface EmptyStateProps {
  /** По умолчанию l; в следующем major — m (docs/migration/next-major.md). l — страница / раздел (иллюстрация 200, до двух кнопок M); m — в карточке / таблице (96, одна Secondary S); s — строка списка / поиска, без иллюстрации (Link S). */
  size?: 's' | 'm' | 'l';
  /** horizontal — иллюстрация слева (только L и M). */
  layout?: 'vertical' | 'horizontal';
  /** Что случилось. */
  title: ReactNode;
  /** Что сделать — одно предложение. */
  text?: ReactNode;
  /** Показывает заголовок и пояснение целиком с переносом, включая emcd-fit. */
  wrapText?: boolean;
  showText?: boolean;
  /** Слот «media (заменить)» (30.11): растр, вектор или видео продукта; без него — заглушка surface/disabled того же размера. */
  illustration?: ReactNode;
  showIllustration?: boolean;
  /** Кнопки (слот Actions): L — Primary M + Secondary M; M — Secondary S; S — Button Link S. */
  actions?: ReactNode;
  showActions?: boolean;
  /** Пунктирная рамка border/default (Dashed background). */
  dashed?: boolean;
  /** Уровень заголовка (h1–h6). По умолчанию 3. */
  titleLevel?: number;
  children?: ReactNode;
  className?: string;
}
export declare function EmptyState(props: EmptyStateProps): JSX.Element;

// ───────────── Пачка 02.12 — новые draft-страницы и виджеты ─────────────
/** Cursor (draft) — только CSS: классы emcd-cursor-pointer | -arrow | -grab | -grabbed (системные курсоры Web). */
export interface TextBlockProps {
  /** m — Label/LG 16 + Body/MD 14; s — Label/MD 14 + Body/SM 12. */
  size?: 's' | 'm';
  /** description-first — бывший invert. */
  order?: 'title-first' | 'description-first';
  title: ReactNode;
  description?: ReactNode;
  showDescription?: boolean;
  className?: string;
}
export type StepState = 'default' | 'active' | 'success';
export type StepType = 'numbered' | 'icon' | 'bullet' | 'checked';
export interface StepTextVerticalProps { type?: StepType; state?: StepState; index?: number; label?: ReactNode; icon?: string | ReactNode; showLabel?: boolean; className?: string }
export interface StepperVerticalProps {
  steps: { label?: ReactNode; state?: StepState; icon?: string | ReactNode }[];
  type?: StepType;
  /** Leading Text — подписи справа от символов. */
  showLabels?: boolean;
  trail?: 'line' | 'dotted';
  /** Зазор 8 между символом и линией (линия 44). */
  spacing?: boolean;
  label?: string;
  className?: string;
}
export interface PeriodGridItem { value: string | number; label?: ReactNode; disabled?: boolean }
export interface PeriodGridProps {
  items: PeriodGridItem[];
  /** range — value { from, to }, подложка диапазона. */
  mode?: 'single' | 'range';
  value?: string | number | { from: string | number | null; to: string | number | null } | null;
  defaultValue?: PeriodGridProps['value'];
  onChange?: (value: PeriodGridProps['value'], e?: unknown) => void;
  /** Обводка border/accent. */
  today?: string | number;
  /** desktop — 36 в 40, Label/MD; mobile — 42 в 48, Label/LG. */
  size?: 'desktop' | 'mobile';
  columns?: number;
  label?: string;
  className?: string;
}
export interface TimePickerWheelProps {
  hours?: string[];
  minutes?: string[];
  value?: { h: string; m: string };
  defaultValue?: { h: string; m: string };
  onChange?: (value: { h: string; m: string }, e?: unknown) => void;
  label?: string;
  className?: string;
}
/** @deprecated 03.12 — рецепт из частей (docs/patterns.md §7.10); удаление — следующий major (NM-14). */
export interface StackedBarWidgetProps {
  title: ReactNode;
  /** Сумма Display/MD. */
  value: ReactNode;
  /** Подпись Body/MD text/tertiary («Total»). */
  caption?: ReactNode;
  /** До 6 сегментов; share — доля (любые положительные числа); series — цвет 1–8 (по умолчанию 4, 5, 8, 6, 7, 3). */
  segments: { label: ReactNode; share: number; series?: Series }[];
  label?: string;
  className?: string;
}
export interface AccountWidgetProps {
  /** main — сумма + счета + три действия; trading — сумма + изменения + «Перевести»; mining — только сумма. */
  type?: 'main' | 'trading' | 'mining';
  /** 03.12: compact — карточка (по умолчанию, прежний вид); web — строка на всю ширину: кнопки справа, подсчета полосой. */
  layout?: 'compact' | 'web';
  label: ReactNode;
  /** Пояснение у «i». */
  info?: ReactNode;
  /** Figma Show info — «i» у заголовка (при заданном info). По умолчанию true. */
  showInfo?: boolean;
  /** Figma Show sub-balances — подсчета (rows). По умолчанию true. */
  showSubBalances?: boolean;
  /** Figma Show pending — «На выводе». По умолчанию true. */
  showPending?: boolean;
  /** Figma Show badge — бейдж строки (только compact). По умолчанию true. */
  showBadge?: boolean;
  amount: ReactNode;
  /** Дробная часть (Heading/MD, text/tertiary). */
  decimals?: ReactNode;
  rows?: { label: ReactNode; value: ReactNode; lock?: boolean; badge?: ReactNode }[];
  /** «На выводе» — под разделителем. */
  pending?: { label: ReactNode; value: ReactNode };
  /** compact — до четырёх в заданном порядке (06.12, E-133; полный набор §3.1: Пополнить · Обменять · Перевести · Вывести, иконки plus · refresh · exchange · send), web — до трёх; первое — основное (action/primary). */
  actions?: { label: ReactNode; icon?: string | ReactNode; onClick?: (e: unknown) => void }[];
  changes?: { caption: ReactNode; value: ReactNode; decimals?: ReactNode; tone?: 'success' | 'danger' }[];
  showChanges?: boolean;
  transferLabel?: string;
  onTransfer?: (e: unknown) => void;
  className?: string;
}
export interface CurrencyItemProps { coin?: string; name?: ReactNode; value: ReactNode; /** 03.12: тикер (по умолчанию coin в верхнем регистре) */ ticker?: ReactNode; /** rate — value + change; balance — value + caption */ trailing?: 'rate' | 'balance'; /** row | inline; без layout — прежний вид до major (NM-10) */ layout?: 'row' | 'inline' | 'account'; showName?: boolean; /** 03.12: баланс в монете (Figma Coin amount; row · balance, account); без него — value */ coinAmount?: ReactNode; /** inline · rate: Badge S периода, по умолчанию «24Ч» */ period?: ReactNode; /** Trailing=Balance: ≈ фиат */ caption?: ReactNode; /** Trailing=Rate: изменение «+1.02%» — Badge S, тон по знаку */ change?: ReactNode; changeTone?: 'neutral' | 'success' | 'danger'; className?: string }
export interface ProfileBlockProps {
  login: ReactNode;
  initials?: string;
  avatarSrc?: string;
  showInfo?: boolean;
  infoLabel?: string;
  loginLabel?: string;
  /** Status M: тон и слово. */
  verification?: { tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral'; label: ReactNode };
  verificationLabel?: string;
  showSecurity?: boolean;
  security?: { tone?: 'success' | 'warning' | 'danger' | 'neutral'; label: ReactNode; onClick?: (e: unknown) => void };
  securityLabel?: string;
  lastLogin?: ReactNode;
  lastLoginLabel?: string;
  onLastLogin?: (e: unknown) => void;
  /** Ссылка наблюдателя — Input L Read-only + «копировать». */
  showAddress?: boolean;
  address?: string;
  addressLabel?: string;
  onCopy?: (e: unknown) => void;
  copyLabel?: string;
  /** 03.12 (Figma Layout): row — Web, ячейки в ряд; stack — App / mobile web, строки через Divider. Без layout — прежний вид (верификация — Status M). С layout верификация и безопасность — Badge S, security по умолчанию { danger, «Низкая» }. */
  layout?: 'row' | 'stack';
  /** UUID в шапке (только с layout): «UUID …» + «копировать». */
  uuid?: string;
  showUuid?: boolean;
  onCopyUuid?: (e: unknown) => void;
  copyUuidLabel?: string;
  /** «Валюта отображения» (только с layout): символ в Avatar XS + название. */
  showCurrency?: boolean;
  currency?: { symbol: string; label: ReactNode };
  currencyLabel?: string;
  onCurrency?: (e: unknown) => void;
  className?: string;
  /** 03.12: ✎ после логина (Row / Stack) — Icon button Link S; без обработчика не показывается */
  onEditLogin?: (e: any) => void;
  editLoginLabel?: string;
}
/** Authorization widget (draft, виджет): вход, регистрация, сброс пароля — карточка Web. */
export type AuthorizationWidgetType = 'sign-in' | 'registration' | 'reset-password';
export interface AuthorizationWidgetProps {
  /** Управляемый вид (+ onTypeChange); без него — defaultType. Переходы: Segmented, «Забыли пароль?» → reset-password, «назад» → sign-in (вызывают onTypeChange). */
  type?: AuthorizationWidgetType;
  defaultType?: AuthorizationWidgetType;
  onTypeChange?: (type: AuthorizationWidgetType, e?: unknown) => void;
  /** Divider «Или» + Button Tertiary L (вход через внешний сервис). Только Sign in и Registration. */
  showExternalLogin?: boolean;
  /** Button Text «Отправить письмо снова». Только Reset password. */
  showResend?: boolean;
  /** Submit формы (preventDefault уже вызван). */
  onSubmit?: (e: unknown, type: AuthorizationWidgetType) => void;
  /** По умолчанию: Войти · Создать аккаунт · Сбросить пароль. */
  submitLabel?: ReactNode;
  signInLabel?: ReactNode;
  registrationLabel?: ReactNode;
  tabsLabel?: string;
  phonePlaceholder?: string;
  passwordPlaceholder?: string;
  confirmPlaceholder?: string;
  emailPlaceholder?: string;
  /** Свои props полей (value, onChange, state, error…). */
  phoneProps?: Partial<InputProps>;
  passwordProps?: Partial<PasswordFieldProps>;
  confirmProps?: Partial<PasswordFieldProps>;
  emailProps?: Partial<InputProps>;
  requirements?: PasswordFieldProps['requirements'];
  dividerLabel?: ReactNode;
  externalLabel?: ReactNode;
  onExternalLogin?: (e: unknown) => void;
  forgotLabel?: ReactNode;
  onForgot?: (e: unknown) => void;
  title?: ReactNode;
  description?: ReactNode;
  backLabel?: string;
  onBack?: (e: unknown) => void;
  resendLabel?: ReactNode;
  onResend?: (e: unknown) => void;
  /** 03.12 (добавлено, L-081): Container — card (по умолчанию) | panel (split 585) | screen (полный экран 375) | bare (тело Modal / Sheet). */
  container?: AuthorizationWidgetContainer;
  /** Шаг (управляемый: step + onStepChange; без него — defaultStep, затем type / defaultType). */
  step?: AuthorizationWidgetStep;
  defaultStep?: AuthorizationWidgetStep;
  onStepChange?: (step: AuthorizationWidgetStep, e?: unknown) => void;
  /** Переход вход ↔ регистрация (только sign-in, registration): tabs (по умолчанию) | link | none. */
  switch?: AuthorizationWidgetSwitch;
  /** default | error — error: общий текст над кнопкой (role=alert). Ошибки полей — через *Props (state, error). */
  state?: 'default' | 'error';
  error?: ReactNode;
  /** Слот Providers: кнопки входа через сервисы и 'divider' («или»); порядок задаёт продукт. Без него — прежняя кнопка externalLabel. */
  providers?: Array<AuthorizationWidgetProvider | 'divider'>;
  providersDivider?: ReactNode;
  /** = showExternalLogin (прежнее имя остаётся). */
  showProviders?: boolean;
  showForgot?: boolean;
  showPromoCode?: boolean;
  promoLabel?: ReactNode;
  onPromoCode?: (e: unknown) => void;
  showLegalNote?: boolean;
  /** Сноска с условиями; в card — только если передана (прежний вид без сноски). */
  legalNote?: ReactNode;
  showSupportLink?: boolean;
  supportNote?: ReactNode;
  showOrgId?: boolean;
  orgIdProps?: Partial<InputProps>;
  nicknameProps?: Partial<InputProps>;
  /** Поле входа: phone (прежний card + tabs) | email (остальные) | email-or-phone. */
  identifier?: 'email' | 'phone' | 'email-or-phone';
  showPaste?: boolean;
  pasteLabel?: ReactNode;
  onPaste?: (e: unknown) => void;
  codeLength?: 4 | 6;
  codeProps?: Record<string, unknown>;
  closeLabel?: string;
  onClose?: (e: unknown) => void;
  switchText?: ReactNode;
  switchLinkLabel?: ReactNode;
  onSwitch?: (e: unknown) => void;
  className?: string;
}
export type AuthorizationWidgetContainer = 'card' | 'panel' | 'screen' | 'bare';
export type AuthorizationWidgetStep = 'welcome' | 'sign-in' | 'registration' | 'activation' | 'reset-request' | 'new-password' | 'code';
export type AuthorizationWidgetSwitch = 'tabs' | 'link' | 'none';
export interface AuthorizationWidgetProvider { id?: string; label: ReactNode; icon?: ReactNode; onClick?: (e: unknown) => void; }
export type FleetStatusTone = 'danger' | 'warning' | 'success' | 'neutral';
/** Table summary bar (draft, виджет) — итог под таблицей: «Всего устройств 120» + статусы со счётчиками (Legend item, маркер Bar статусного цвета). */
export interface TableSummaryBarProps {
  label?: ReactNode;
  total?: ReactNode;
  /** Нет значения — «—». */
  statuses?: { tone: FleetStatusTone; label: ReactNode; value?: ReactNode }[];
  showStatuses?: boolean;
  /** Строка не переносится (03.12): сколько статусов показать, остальные — «+N». По ширине — считает продукт. */
  maxStatuses?: number;
  /** Figma Show more: по умолчанию — когда статусы спрятаны. */
  showMore?: boolean;
  /** Figma More: своя подпись вместо «+N». */
  more?: ReactNode;
  /** title у «+N»; по умолчанию — спрятанные статусы. */
  moreLabel?: string;
  className?: string;
}
/** Stat strip (draft, виджет) — 2–4 показателя в ряд на равной ширине; Divider перед последним (итоговым). */
export interface StatStripProps {
  /** 08.12 (GOAL-7 Q2): no-data — значения «—», подпись «Нет данных»; stale — значения text/secondary, давность (updated) — одна отметка в строке подписи у дальнего края: row — колонкой за показателями, stack — в строке первой подписи, hero — в строке подписи главного значения; равная высота E-544 относится к коротким примерам. E-625 / NM-30: под emcd-fit Row выводит одну строку давности над показателями, сохраняя их ширины; высота растёт на строку и space/8. Больше 4 показателей — предупреждение разработки (E-494). */
  state?: 'default' | 'no-data' | 'stale';
  /** Давность данных для state="stale": «5 мин назад» (рядом — часы). Один раз на источник данных. */
  updated?: ReactNode;
  noDataText?: ReactNode;
  /** info (03.12) — текст тултипа: ⓘ сразу после подписи (Figma Show info). caption в layout="hero" не выводится (App: подписей нет). */
  stats?: { label: ReactNode; value: ReactNode; caption?: ReactNode; info?: string }[];
  showCaptions?: boolean;
  showDivider?: boolean;
  /** 03.12: row — Web (по умолчанию, прежний вид); stack — Compact, мобильный веб (столбиком, итог последним); hero — Compact, App (stats[0] — крупное значение сверху, ниже ячейки). */
  layout?: 'row' | 'stack' | 'hero';
  /** Шапка: title + ровно один элемент в headerTrailing (селектор — Button Tertiary + chevron-down, Button или Segmented). По умолчанию false (Figma Show header = Off). */
  showHeader?: boolean;
  title?: ReactNode;
  headerTrailing?: ReactNode;
  /** aria-label группы. */
  label?: string;
  className?: string;
}
/** Fleet summary (draft, виджет) — три числа + Status bar (statuses, hashrate) или полоса занятости мощности (capacity). */
export interface FleetSummaryProps {
  /** 08.12 (GOAL-7 Q2, E-485): no-data — числа «—»; stale — числа text/secondary + давность. Перегрузка — только по данным (capacity.used > capacity.total; свойства state="overload" нет, E-552): шкала = факт, сверх предела status/danger, Badge «Перегрузка N %», «Превышение» вместо «Остатка». Предел 0 — «Нет данных», не «0 %». */
  state?: 'default' | 'no-data' | 'stale';
  /** Давность данных для state="stale": «5 мин назад» (рядом — часы). Один раз на источник данных. */
  updated?: ReactNode;
  noDataText?: ReactNode;
  /** hashrate (03.12) — WL B2B: заголовок «Хешрейт», средний / текущий хешрейт, реджекты + Status bar «Воркеры» из трёх статусов. */
  type?: 'statuses' | 'capacity' | 'hashrate';
  /** 05.12 (E-029): row — три числа в ряд (по умолчанию); stack — метрики столбиком через 16 (Compact), подпись над числом через 8 (06.12, E-131). */
  layout?: 'row' | 'stack';
  /** Заголовок карточки (Label/LG); без него — прежний вид. */
  title?: ReactNode;
  metrics?: { label: ReactNode; value: ReactNode; unit?: ReactNode }[];
  /** statuses: подпись и сегменты Status bar. */
  caption?: ReactNode;
  segments?: StatusBarProps['segments'];
  /** capacity: used / total — доля полосы (data/5 на control/track). */
  capacity?: { caption?: ReactNode; used?: number; total?: number; usedLabel?: ReactNode; restLabel?: ReactNode; usedInfo?: string; restInfo?: string; overLabel?: string; excessLabel?: string; excessValue?: ReactNode; excessInfo?: string; unit?: string };
  label?: string;
  className?: string;
}
export declare function TextBlock(props: TextBlockProps): JSX.Element;
export declare function StepperVertical(props: StepperVerticalProps): JSX.Element;
export declare function StepTextVertical(props: StepTextVerticalProps): JSX.Element;
export declare function PeriodGrid(props: PeriodGridProps): JSX.Element;
export declare function TimePickerWheel(props: TimePickerWheelProps): JSX.Element;
/** @deprecated 03.12 — Card + SectionHeader + сумма + StatusBar + LegendItem (docs/patterns.md §7.10); удаление — следующий major (NM-14). */
export declare function StackedBarWidget(props: StackedBarWidgetProps): JSX.Element;
export declare function AccountWidget(props: AccountWidgetProps): JSX.Element;
export declare function CurrencyItem(props: CurrencyItemProps): JSX.Element;
export declare function ProfileBlock(props: ProfileBlockProps): JSX.Element;
export declare function AuthorizationWidget(props: AuthorizationWidgetProps): JSX.Element;
export declare function TableSummaryBar(props: TableSummaryBarProps): JSX.Element;
export declare function StatStrip(props: StatStripProps): JSX.Element;
export declare function FleetSummary(props: FleetSummaryProps): JSX.Element;

// ── 08.12 (GOAL-7 Q2): первый код наборов Address и Input amount; помощники семантики данных и проверок (те же функции — в @emcd/vue)
export interface AddressProps {
  /** short — 6 + «•••» + 6 (усечение только серединой; полный адрес — читалке); full — целиком, моноширинным, без предела строк (шаг проверки). */
  format?: 'short' | 'full';
  /** Без state считается сам: copied — 2 с после «Копировать»; warning / error — по network и verify. */
  state?: 'default' | 'copied' | 'warning' | 'error';
  address?: string;
  label?: ReactNode;
  showQR?: boolean;
  /** Своё копирование; без него — буфер обмена. «Скопирован» — только после успеха: вернуть false или отклонённый Promise — «Не удалось скопировать» (E-548). */
  onCopy?: (address: string, event: MouseEvent) => void | boolean | Promise<void | boolean>;
  /** Текст неудачи копирования (нет буфера обмена, запись отклонена). */
  copyFailedText?: string;
  onQR?: (event: MouseEvent) => void;
  copyLabel?: string;
  qrLabel?: string;
  copiedText?: ReactNode;
  /** Свой текст предупреждения или ошибки. */
  message?: ReactNode;
  /** Выбранная сеть (id продукта: «TRC20», «ERC20»…): адрес другой сети — Warning, текст называет обе. */
  network?: string;
  networkLabel?: string;
  /** Контрольную сумму считает продукт: false — Error «контрольная сумма не сошлась». */
  verify?: (address: string, family: string | null) => boolean | undefined;
  /** Словарь текстов проверки от продукта (E-570): format, network, checksum. Без него — нейтральные тексты ядра. */
  texts?: DataTexts;
  className?: string;
}
/** Пределы (min, max, balance, fee, feeBalance, reserve) — строка «1250.5» или число ≥ 0. Не разобралось (текст, минус, NaN, ≥ 1e21) — amountCheck отвечает ok: false, code 'rules' (проверка не снимается молча, E-547). */
export interface AmountRules {
  /** Точность монеты (знаков после запятой), по умолчанию 8. */
  decimals?: number;
  min?: string | number;
  max?: string | number;
  balance?: string | number;
  fee?: string | number;
  /** false — комиссия в другом активе: из суммы не вычитается, проверяется feeBalance. */
  feeSameAsset?: boolean;
  feeBalance?: string | number;
  /** on-top (по умолчанию) — комиссия сверх суммы; inside — комиссия из суммы. */
  feeMode?: 'on-top' | 'inside';
  /** Резерв сети, который нельзя вывести. */
  reserve?: string | number;
  ticker?: string;
  feeTicker?: string;
  /** false — числа в текстах без обрезки нулей («1 251.00»). */
  trim?: boolean;
  /** Словарь текстов продукта (E-570): ключи DATA_TEXTS.amount; строка с {value} / {digits} или функция. Без него — нейтральные тексты ядра. */
  texts?: DataTexts;
}
/** Тексты ядра нейтральные (без «ты» / «вы»); обращение задаёт словарь продукта. Значение — строка с подстановками {value}, {digits}, {from}, {to}, {date}, {days} или функция. */
export type DataTexts = Record<string, string | ((vars: Record<string, string | number | undefined>) => string)>;
export interface AmountCheck { ok: boolean; code: null | 'empty' | 'format' | 'precision' | 'zero' | 'min' | 'max' | 'fee' | 'balance' | 'fee-balance' | 'rules'; message: string; value: string | null; total: string | null; receive: string | null }
export interface InputAmountProps {
  state?: 'default' | 'focus' | 'hover' | 'filled' | 'error' | 'disabled' | 'skeleton';
  label?: ReactNode;
  /** Строка, как введена. Без value — неуправляемое (defaultValue). */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, event?: unknown) => void;
  placeholder?: string;
  /** Лимиты под суммой: «От 1000 USDT». В Error — text/danger. */
  description?: ReactNode;
  balance?: ReactNode;
  showBalance?: boolean;
  /** Своя логика «Макс»; без неё и с rules.balance — баланс − комиссия − резерв, вниз по точности. */
  onMax?: (event: MouseEvent) => void;
  maxLabel?: string;
  infoIcon?: boolean;
  infoText?: string;
  infoLabel?: string;
  /** Текст ошибки; без него при rules — текст проверки (называет число). */
  message?: ReactNode;
  showCurrency?: boolean;
  /** Тикер на кнопке монеты. */
  currency?: string;
  coin?: string;
  onCurrency?: (event: MouseEvent) => void;
  /** Строка комиссии — видна до подтверждения. */
  showFee?: boolean;
  fee?: ReactNode;
  receive?: ReactNode;
  receiveLabel?: string;
  /** Проверка на месте: лишние знаки не вводятся, вставка длиннее точности — ошибка. */
  rules?: AmountRules;
  className?: string;
}
export declare function Address(props: AddressProps): JSX.Element;
export declare const InputAmount: React.ForwardRefExoticComponent<InputAmountProps & React.RefAttributes<HTMLInputElement>>;
/** null / undefined / '' / NaN / ±Infinity — «нет данных» (null); 0 — значение. */
export declare function dataNum(value: unknown): number | null;
/** Занятость шкалы: pct — фактический процент (может быть больше 100), over — превышение, предел 0 или неизвестен — known=false. */
export declare function capacityState(used: unknown, total: unknown): { known: boolean; pct: number | null; over: boolean; share: number; limit: number; excess: number };
export declare function amountParse(text: unknown, decimals?: number): { ok: boolean; code: null | 'empty' | 'format' | 'precision'; value: string | null };
export declare function amountUnits(value: unknown, decimals?: number): bigint | null;
export declare function amountFromUnits(units: bigint, decimals?: number, trim?: boolean): string;
export declare function amountFormat(value: string | number): string;
/** «Макс»: баланс − комиссия − резерв; feeMode 'inside' — баланс − резерв (E-556); предел не разобрался — null. */
export declare function amountMax(options: AmountRules & { balance: string | number }): string | null;
export declare function amountCheck(value: unknown, rules?: AmountRules): AmountCheck;
export declare function addressShort(address: string, head?: number, tail?: number): string;
export declare function addressFamily(address: string): 'evm' | 'tron' | 'bitcoin' | 'litecoin' | 'ton' | null;
export declare function addressCheck(address: string, options?: { network?: string; networkLabel?: string; addressLabel?: string; families?: Record<string, string>; verify?: (address: string, family: string | null) => boolean | undefined }): { state: 'default' | 'warning' | 'error'; code: null | 'empty' | 'format' | 'network' | 'checksum'; message: string; family: string | null; checksum: 'ok' | 'failed' | 'unverified'; blocking: boolean };
/** Даты — «ГГГГ-ММ-ДД» или Date. Несуществующая или нечитаемая дата — code 'invalid'; нечитаемые min / max — 'rules' (E-555). */
export declare function dateRangeCheck(range: { from?: string | Date | null; to?: string | Date | null } | null | undefined, limits?: { min?: string | Date | null; max?: string | Date | null; maxDays?: number }): { ok: boolean; code: null | 'incomplete' | 'invalid' | 'rules' | 'inverted' | 'before-min' | 'after-max' | 'too-long'; days: number | null };
export declare function dateRangeMessage(code: string | null, options?: { min?: string | null; max?: string | null; maxDays?: number; format?: (iso: string) => string }): string;
/** Вложенное действие в нажимаемой строке: true — цель внутри интерактивного элемента строки (строку не открывать). */
export declare function nestedAction(target: EventTarget | null, row: Element | null): boolean;

// ── 08.12 (GOAL-7 Q2, итерация 2): тексты ядра, вложенные действия строк, повтор и офлайн, безопасность операции. Те же функции — в @emcd/vue (packages/vue/src/data.js).
/** Нейтральные тексты ядра по группам: amount, address, dateRange. */
export declare const DATA_TEXTS: { amount: Record<string, string>; address: Record<string, string>; dateRange: Record<string, string> };
export declare function dataText(group: 'amount' | 'address' | 'dateRange', key: string, vars?: Record<string, string | number | undefined>, texts?: DataTexts): string;
/** Обработчик клика строки (List item, Transaction, Card): true — событие принадлежит вложенному действию, строку не открывать; у строки-ссылки переход от вложенной кнопки отменяется. */
export declare function nestedActionGuard(event: { target: EventTarget | null; currentTarget: EventTarget | null; preventDefault?: () => void }, name?: string): boolean;
/** Пауза перед повтором: base × factor^(attempt − 1), не больше max (1 с, 2 с, 4 с … 30 с). */
export declare function retryDelay(attempt: number, options?: { base?: number; factor?: number; max?: number; jitter?: number; random?: () => number }): number;
export declare function isOnline(): boolean;
export declare function watchOnline(listener: (online: boolean) => void, target?: EventTarget): () => void;
export interface RetrySnapshot<T> { state: 'idle' | 'loading' | 'ready' | 'error' | 'offline'; data: T | undefined; error: unknown; /** время последнего успеха */ updated: number | null; /** data — последние известные, не свежие */ stale: boolean; attempt: number }
export interface RetryController<T> { readonly state: RetrySnapshot<T>['state']; snapshot(): RetrySnapshot<T>; subscribe(listener: (s: RetrySnapshot<T>) => void): () => void; run(): Promise<RetrySnapshot<T>>; retry(): Promise<RetrySnapshot<T>>; /** false при офлайне: действия записи — Disabled */ canWrite(): boolean; stop(): void }
/** Загрузка блока с повтором и офлайном (docs/patterns.md §6.1): последние данные не теряются; один запрос за раз; сеть вернулась — повтор сам. */
export declare function createRetry<T>(options: { load: (ctx: { attempt: number }) => Promise<T> | T; autoRetry?: number; delay?: Parameters<typeof retryDelay>[1]; online?: () => boolean; watch?: (listener: (online: boolean) => void) => () => void; now?: () => number }): RetryController<T>;
/** Защита от повторной отправки: пока вызов идёт, повторные вызовы получают тот же Promise. */
export declare function submitGuard<A extends unknown[], R>(fn: (...args: A) => Promise<R> | R): ((...args: A) => Promise<R>) & { busy(): boolean };
export declare function operationKey(): string;
export type OperationState = 'idle' | 'submitting' | 'pending' | 'success' | 'failed' | 'unknown';
export declare function operationNext(state: OperationState, event: 'submit' | 'success' | 'pending' | 'failed' | 'lost' | 'retry' | 'reset'): OperationState;
/** Ответ сервера → событие: успех — только явный success / completed; failed / rejected — отказ; остальное — pending. */
export declare function operationResult(response: unknown): 'success' | 'pending' | 'failed';
export interface OperationSnapshot<R> { state: OperationState; key: string | null; attempt: number; result: R | null; error: unknown }
export interface OperationController<P, R> { readonly state: OperationState; readonly key: string | null; snapshot(): OperationSnapshot<R>; subscribe(listener: (s: OperationSnapshot<R>) => void): () => void; busy(): boolean; done(): boolean;
  submit(payload?: P): Promise<OperationSnapshot<R>>; retry(): Promise<OperationSnapshot<R>>; check(): Promise<OperationSnapshot<R>>; settle(status: unknown, result?: R): OperationSnapshot<R>; reset(): OperationSnapshot<R> }
/** Финансовая операция (контракт financial-operations, R-FIN-13): один ключ идемпотентности на намерение, pending ≠ success, ответ не пришёл — unknown (проверка статуса или повтор с тем же ключом). */
export declare function createOperation<P = unknown, R = unknown>(options: { submit: (payload: P, meta: { idempotencyKey: string; attempt: number }) => Promise<R> | R; check?: (idempotencyKey: string) => Promise<unknown>; key?: string | (() => string); classify?: (error: unknown) => 'failed' | 'unknown' }): OperationController<P, R>;
