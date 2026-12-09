#!/usr/bin/env node
// E-626: actual Vue SSR fixtures for browser geometry, not hydration acceptance.
// node tests/q6/kv-total-vue-fixture.mjs [--out=tests/q6/out/kv-total-vue-fixtures.json]
import fs from 'node:fs';
import { fixtures as cases } from './kv-total-cases.mjs';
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
const destination = path.resolve(ROOT, outputArg ? outputArg.slice(6) : 'tests/q6/out/kv-total-vue-fixtures.json');
const OUT = fs.mkdtempSync(path.join(CODE, '.out-kv-total-'));
const compiled = new Set();
const hash = source => createHash('sha256').update(source).digest('hex');
const sourceHashes = { 'tests/q6/kv-total-vue-fixture.mjs': hash(fs.readFileSync(fileURLToPath(import.meta.url))) };
sourceHashes['tests/q6/kv-total-cases.mjs'] = hash(fs.readFileSync(path.join(ROOT,'tests/q6/kv-total-cases.mjs')));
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
  await compile('DsKeyValueRow.vue');
  const Component = (await import(pathToFileURL(path.join(OUT, 'DsKeyValueRow.mjs')).href)).default;
  const fixtures = {};
  for (const {key, props} of cases) {
    captured.length = 0;
    const app = createSSRApp({ render: () => h('dl', {class:'emcd-kv-list'}, [h(Component, props)]) });
    app.config.warnHandler = message => captured.push(message);
    const html = await renderToString(app);
    if (captured.length) throw new Error(`${key}: Vue warnings: ${captured.join('; ')}`);
    fixtures[key] = { props, html };
  }
  const result = { schemaVersion: 1, framework: 'vue-ssr', scope: 'Static browser geometry only; event handling and hydration are not exercised.', sourceHashes, fixtures };
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, JSON.stringify(result, null, 2) + '\n');
  console.log(`Vue SSR KeyValueRow fixtures: ${Object.keys(fixtures).length}; dependencies: ${compiled.size}; ${destination}`);
} finally {
  console.warn = originalWarn;
  fs.rmSync(OUT, { recursive: true, force: true });
}
