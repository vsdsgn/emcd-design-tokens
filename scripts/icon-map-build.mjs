// Карта legacy-иконок → компоненты DS 2.0 Icons (25.11, миграция экранов).
// Источники: docs/icons-audit.csv (new_name ← legacy_names) и docs/migration/icon-keys.tsv (ключи компонентов Icons).
// Монеты: legacy ic_bitcoin_btc / smbl-kaspa-kas / ic_ canxium_cau → symbol/coin/* по тикеру (последнее слово имени).
// Выход: docs/migration/icon-map.json — { "<legacy name>": "<key>" }, плюс { "_coin:<ticker>": key }.
import fs from 'node:fs';
const keys = Object.fromEntries(fs.readFileSync('docs/migration/icon-keys.tsv', 'utf8').trim().split('\n').slice(1).map((l) => l.split('\t')));
const rows = fs.readFileSync('docs/icons-audit.csv', 'utf8').trim().split('\n').slice(1);
const parse = (l) => { const out = []; let cur = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };
const map = {}; let miss = [];
for (const l of rows) { const [name, , , legacy] = parse(l); if (!keys[name]) { miss.push(name); continue; }
  for (const part of (legacy || '').split(/,\s*(?![^()]*\))/)) { const n = part.replace(/\s*\(\d+\)\s*$/, '').trim(); if (n && !/^\d+$/.test(n)) map[n] = keys[name]; } }
// Ручные пары (25.11, экраны майнинга App): имени нет в аудите или оно не сводится к DS по правилу.
const ALIAS = { ic_arrow_list: 'icon/chevron-right', ic_arrow_list_down: 'icon/chevron-down', 'ic-corner-small-down-x1': 'icon/chevron-down', 'ic-corner-small-down': 'icon/chevron-down', 'ic-info-tooltip': 'icon/info', 'ic-time': 'icon/history', ic_ethereum_classic: 'symbol/coin/ethereum-classic-etc', ic_Gram: 'symbol/coin/toncoin-ton', calculator: 'icon/calculator', 'ic-kebab-horizontal-menu': 'icon/more-horizontal', 'ic-info-tooltip-small': 'icon/info', ic_group: 'icon/folder', 'ic-corner-small-down': 'icon/chevron-down',
  // 26.11 — остаток после первого прохода по всем продуктам
  'ic-corner-small-down-x2': 'icon/chevron-down', 'ic-corner-small-up': 'icon/chevron-up', 'ic-corner-small-right': 'icon/chevron-right', 'ic-corner-small-right-x1': 'icon/chevron-right', 'ic-corner-small-left': 'icon/chevron-left', 'arrow select_list_down': 'icon/chevron-down', 'ic-profile': 'icon/user', 'ic-pen-edit': 'icon/edit', 'ic-lines-menu-3-x3': 'icon/menu', 'ic-kebab-horizontal-menu-x3': 'icon/more-horizontal', 'ic-close-small': 'icon/close', 'ic-close-small-circle-x1': 'icon/close-circle', 'ic-erase-input-close': 'icon/close-circle', 'ic-eye-open': 'icon/eye', 'ic-check-small-x3': 'icon/check', 'ic_check_tick': 'icon/check', 'ic-arrow-new-tab-alt-x3': 'icon/arrow-new-tab', 'ic-qr-scan-process': 'icon/qr-scan', 'qr_small': 'icon/qr', 'ic-wallet-index': 'icon/wallet', 'ic-group-folder': 'icon/folder', 'ic-arrow-repeat': 'icon/repeat', 'ic-calc': 'icon/calculator', 'ic-info-small': 'icon/info', 'smbl-status-success-x1,5': 'icon/check-circle', 'smbl-status-success-x3': 'icon/check-circle', 'smbl-status-error-x3': 'icon/alert-circle', 'smbl-status-danger': 'icon/alert-circle', 'smbl-status-alert-x3': 'icon/alert-triangle', // Сервисы и соцсети — набор logo/Logo (Style=Mono), не icon/social/* (E-367, icons.md «Сервисы»)
  'ic-youtube': 'logo/Logo/Network=YouTube, Style=Mono', 'ic-instagram': 'logo/Logo/Network=Instagram, Style=Mono', 'ic-linkedin': 'logo/Logo/Network=LinkedIn, Style=Mono', 'ic-brandsx': 'logo/Logo/Network=X, Style=Mono', 'ic-telegram': 'logo/Logo/Network=Telegram, Style=Mono', ic_telegram: 'logo/Logo/Network=Telegram, Style=Mono', ic_brands_Telegram: 'logo/Logo/Network=Telegram, Style=Mono', 'ic_bonkcoin': 'symbol/coin/bonk-bonk', 'smbl-bitcoin-btc-x2': 'symbol/coin/bitcoin-btc', 'ic_cosmos_atom': 'symbol/coin/cosmos-atom' ,
  // 26.11 — скан остатка по всем продуктам (Стефан: «icons и тд заменяем на нашу новую либу»)
  'ic-kebab-vertical-menu': 'icon/more-vertical', 'ic-kebab-vertical-menu-x1': 'icon/more-vertical', 'ic-kebab-horizontal-menu-x1,5': 'icon/more-horizontal',
  'ic-arrow-switch': 'icon/exchange', 'ic-arrow-switch-p2p': 'icon/exchange', ic_swap_transfer: 'icon/swap-vertical',
  ic_excel: 'icon/file-excel', 'ic-excel-csv': 'icon/file-csv', 'ic-group-add': 'icon/user-add', 'ic-profile-add': 'icon/user-add',
  'ic-rename-text': 'icon/edit', ic_rename_text: 'icon/edit', 'ic-iphone': 'icon/device-mobile', ic_check_tick_round: 'icon/check-circle', 'ic-check-small': 'icon/check',
  'ic-close-small-x3': 'icon/close', ic_close_erase_input: 'icon/close-circle', 'ic-chevron-down-sm': 'icon/chevron-down', 'ic-chevron-right-md': 'icon/chevron-right',
  ic_arrow_list_up: 'icon/chevron-up', ic_arrow: 'icon/chevron-right', 'ic-add-email': 'icon/mail-add', 'ic-at-mail-mention': 'icon/mention',
  ic_bankcard: 'icon/card', 'ic-bank-card': 'icon/card', 'ic-chat-support': 'icon/chat', ic_message_chat: 'icon/chat', 'ic_eye-': 'icon/eye', ic_filters: 'icon/filter',
  'ic-arrow-new-tab-alt': 'icon/arrow-new-tab', 'ic-alarm': 'icon/bell-notifications', 'ic-dot-menu-square': 'icon/dots-grid', 'ic-widgets': 'icon/dots-grid',
  'ic-arrows-up': 'icon/sort-up', 'ic-house': 'icon/home', 'ic-time': 'icon/history', 'ic-document': 'icon/document', 'ic-trading-exchange': 'icon/candlestick-chart', 'ic-candle-chart': 'icon/candlestick-chart',
};
// ALIAS без ключа — ошибка, а не молчаливый пропуск (E-365, E-367; отсутствие данных ≠ успех)
const aliasMiss = Object.entries(ALIAS).filter(([, n]) => !keys[n]).map(([l, n]) => `${l} → ${n}`);
if (aliasMiss.length) { console.error('ALIAS без ключа в icon-keys.tsv:\n  ' + aliasMiss.join('\n  ')); process.exit(1); }
for (const [l, n] of Object.entries(ALIAS)) map[l] = keys[n];
for (const [n, k] of Object.entries(keys)) if (n.startsWith('symbol/coin/')) map['_coin:' + n.split('/').pop().split('-').pop()] = k;
fs.writeFileSync('docs/migration/icon-map.json', JSON.stringify(map, null, 0));
console.log('legacy→DS:', Object.keys(map).filter((k) => !k.startsWith('_')).length, '· монет:', Object.keys(map).filter((k) => k.startsWith('_coin')).length, '· new_name без ключа (нет в Icons или не опубликован):', miss.length);
