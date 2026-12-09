#!/usr/bin/env node
// Build actual Vue SSR markup for Q6 geometry checks. No browser or hydration here.
// Run on a host with tests/code dependencies installed:
//   node tests/q6/table-bulk-vue-fixture.mjs [--out=tests/q6/out/vue-fixtures.json]
// The browser harness injects fixture.html, then applies its own dir / width / text scale.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CODE = path.join(ROOT, 'tests/code');
const SRC = path.join(ROOT, 'packages/vue/src');
const require = createRequire(path.join(CODE, 'package.json'));
const { parse, compileScript } = require('@vue/compiler-sfc');
const { createSSRApp, h } = require('vue');
const { renderToString } = require('@vue/server-renderer');
const outputArg = process.argv.slice(2).find(a => a.startsWith('--out='));
const destination = path.resolve(ROOT, outputArg ? outputArg.slice(6) : 'tests/q6/out/vue-fixtures.json');
const OUT = fs.mkdtempSync(path.join(CODE, '.out-table-bulk-'));
const compiled = new Set();
const sourceHashes = {};
const captured = [];
const originalWarn = console.warn;
console.warn = (...args) => captured.push(args.map(String).join(' '));

// Same inline-template compilation as tests/code/ssr.mjs, limited to this fixture's
// transitive imports. The temp location reuses tests/code/node_modules resolution.
async function compile(relative) {
  if (compiled.has(relative)) return;
  const sourcePath = path.resolve(SRC, relative);
  if (!sourcePath.startsWith(SRC + path.sep)) throw new Error(`Import outside Vue source: ${relative}`);
  if (!/\.(vue|js)$/.test(relative)) throw new Error(`Unsupported fixture dependency: ${relative}`);
  compiled.add(relative);
  const source = fs.readFileSync(sourcePath, 'utf8');
  sourceHashes[`packages/vue/src/${relative}`] = createHash('sha256').update(source).digest('hex');
  let code = source;
  if (relative.endsWith('.vue')) {
    const { descriptor, errors } = parse(source, { filename: relative });
    if (errors.length) throw new Error(`Vue parse ${relative}: ${errors.map(String).join('; ')}`);
    code = compileScript(descriptor, { id: relative, inlineTemplate: true, isProd: false }).content;
  }
  const imports = [...code.matchAll(/\b(?:from\s*|import\s*)['"](\.[^'"]+)['"]/g)].map(m => m[1]);
  for (const specifier of imports) {
    await compile(path.normalize(path.join(path.dirname(relative), specifier)));
  }
  code = code.replace(/(['"])(\.[^'"]+\.vue)\1/g, (_, quote, specifier) => `${quote}${specifier.replace(/\.vue$/, '.mjs')}${quote}`);
  const target = path.join(OUT, relative.replace(/\.vue$/, '.mjs'));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, code);
}

try {
  const components = {};
  for (const name of ['Table', 'TableRow', 'TableCell', 'BulkActionBar']) {
    await compile(`Ds${name}.vue`);
    components[name] = (await import(pathToFileURL(path.join(OUT, `Ds${name}.mjs`)).href)).default;
  }
  const values = {
    primary: '12345678901234567890.12345678 BTC',
    secondary: '98765432109876543210.00 USD',
    text: 'A very long textual label remains truncated',
  };
  const fixtures = {};
  async function fixture(key, metadata, render) {
    captured.length = 0;
    const app = createSSRApp({ render });
    app.config.warnHandler = message => captured.push(message);
    const html = await renderToString(app);
    if (captured.length) throw new Error(`${key}: Vue warnings: ${captured.join('; ')}`);
    fixtures[key] = { ...metadata, html };
  }

  for (const density of ['compact', 'regular']) {
    for (const mode of ['primary', 'slot']) {
      await fixture(`table/${mode}/${density}`, { kind: 'table', mode, density }, () =>
        h(components.Table, { label: 'Amounts', style: { width: '280px' } }, {
          default: () => h(components.TableRow, { density }, {
            default: () => [
              h(components.TableCell, { primary: values.text }),
              mode === 'primary'
                ? h(components.TableCell, { align: 'end', primary: values.primary, secondary: values.secondary })
                : h(components.TableCell, { align: 'end' }, { default: () => values.primary }),
            ],
          }),
        }));
    }
    // DsTable's default cell slot is a separate path from an explicitly authored
    // DsTableCell; include it to catch Fragment/Text-node isolation differences.
    await fixture(`table/columns/${density}`, { kind: 'table', mode: 'columns', density }, () =>
      h(components.Table, {
        label: 'Amounts', density, style: { width: '280px' },
        columns: [{ key: 'text', label: 'Name' }, { key: 'amount', label: 'Amount', align: 'end' }],
        rows: [{ id: 'amount-1', text: values.text, amount: values.primary }],
      }));
  }

  const count = 12345678;
  const total = 23456789;
  const actionSets = {
    short: [{ label: 'Изменить' }, { label: 'Экспорт' }],
    long: [{ label: 'Überwachungsbenachrichtigungen deaktivieren' }, { label: 'Export selected mining devices' }],
  };
  for (const [mode, actions] of Object.entries(actionSets)) {
    await fixture(`bulk/${mode}`, {
      kind: 'bulk', mode, count, total, actions, expectedCount: `Выбрано ${count} из ${total}`,
    }, () => h(components.BulkActionBar, { count, total, actions, showMore: true }));
  }
  const filteredLabel = `Выбраны все ${count} по фильтру`;
  await fixture('bulk/filtered', {
    kind: 'bulk', mode: 'filtered', count, total, actions: actionSets.short, expectedCount: filteredLabel,
  }, () => h(components.BulkActionBar, { count, total, label: filteredLabel, actions: actionSets.short, showMore: true }));

  const result = {
    schemaVersion: 1,
    framework: 'vue-ssr',
    scope: 'Static browser geometry only; event handling and hydration are not exercised.',
    values,
    sourceHashes,
    fixtures,
  };
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, JSON.stringify(result, null, 2) + '\n');
  console.log(`Vue SSR fixtures: ${Object.keys(fixtures).length}; dependencies: ${compiled.size}; ${destination}`);
} finally {
  console.warn = originalWarn;
  fs.rmSync(OUT, { recursive: true, force: true });
}
