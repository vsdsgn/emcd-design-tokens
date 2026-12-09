#!/usr/bin/env node
// E-575: actual Vue SSR fixtures for browser geometry, not hydration acceptance.
// node tests/q6/sparkline-vue-fixture.mjs [--out=tests/q6/out/sparkline-vue-fixtures.json]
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
const outputArg = process.argv.find(a => a.startsWith('--out='));
const destination = path.resolve(ROOT, outputArg ? outputArg.slice(6) : 'tests/q6/out/sparkline-vue-fixtures.json');
const OUT = fs.mkdtempSync(path.join(CODE, '.out-sparkline-'));
const compiled = new Set();
const hash = source => createHash('sha256').update(source).digest('hex');
const sourceHashes = { 'tests/q6/sparkline-vue-fixture.mjs': hash(fs.readFileSync(fileURLToPath(import.meta.url))) };
const captured = [];
const originalWarn = console.warn;
console.warn = (...args) => captured.push(args.map(String).join(' '));

async function compile(relative) {
  if (compiled.has(relative)) return;
  const sourcePath = path.resolve(SRC, relative);
  if (!sourcePath.startsWith(SRC + path.sep) || !/\.(vue|js)$/.test(relative)) throw new Error(`Invalid fixture import: ${relative}`);
  compiled.add(relative);
  const source = fs.readFileSync(sourcePath, 'utf8');
  sourceHashes[`packages/vue/src/${relative}`] = hash(source);
  let code = source;
  if (relative.endsWith('.vue')) {
    const { descriptor, errors } = parse(source, { filename: relative });
    if (errors.length) throw new Error(`Vue parse ${relative}: ${errors.map(String).join('; ')}`);
    code = compileScript(descriptor, { id: relative, inlineTemplate: true, isProd: false }).content;
  }
  for (const match of code.matchAll(/\b(?:from\s*|import\s*)['"](\.[^'"]+)['"]/g)) {
    await compile(path.normalize(path.join(path.dirname(relative), match[1])));
  }
  code = code.replace(/(['"])(\.[^'"]+\.vue)\1/g, (_, quote, specifier) => `${quote}${specifier.replace(/\.vue$/, '.mjs')}${quote}`);
  const target = path.join(OUT, relative.replace(/\.vue$/, '.mjs'));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, code);
}

try {
  await compile('DsSparkline.vue');
  const Sparkline = (await import(pathToFileURL(path.join(OUT, 'DsSparkline.mjs')).href)).default;
  const fixtures = {};
  const types = ['line', 'area', 'bars', 'line-bars', 'multi-line', 'dual-area', 'stacked-bars'];
  const rows = {
    empty: [],
    missing: [{ data: [null, '', null] }, { data: [null, null, ''] }],
    zero: [{ data: [0, 0, 0] }, { data: [0, 0, 0] }],
    partial: [{ data: [2, null, -1] }, { data: [1, null, 3] }],
  };
  for (const type of types) for (const [mode, series] of Object.entries(rows)) for (const width of [80, 'fill']) {
    const key = `${type}/${mode}/${width}`;
    const props = { type, series, width, height: 24, ...(mode === 'missing' ? {} : { label: `Trend ${mode}` }) };
    captured.length = 0;
    const app = createSSRApp({ render: () => h(Sparkline, props) });
    app.config.warnHandler = message => captured.push(message);
    const html = await renderToString(app);
    if (captured.length) throw new Error(`${key}: Vue warnings: ${captured.join('; ')}`);
    fixtures[key] = { type, mode, width, props, html };
  }
  const result = { schemaVersion: 1, framework: 'vue-ssr', scope: 'Static browser geometry only; event handling and hydration are not exercised.', sourceHashes, fixtures };
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, JSON.stringify(result, null, 2) + '\n');
  console.log(`Vue SSR Sparkline fixtures: ${Object.keys(fixtures).length}; dependencies: ${compiled.size}; ${destination}`);
} finally {
  console.warn = originalWarn;
  fs.rmSync(OUT, { recursive: true, force: true });
}
