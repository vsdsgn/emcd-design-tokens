// Build-time only: convert the licensed brand font (fetched from the EMCD Presentations artifact,
// NOT committed) into a three.js typeface JSON with a limited glyph set for extruded 3D numerals.
// Output is gitignored; the engine falls back to helvetiker when it is absent.
import { readFileSync, writeFileSync } from 'node:fs';
import wawoff2 from 'wawoff2';
import opentype from 'opentype.js';
const [src, out] = process.argv.slice(2);
const ttf = await wawoff2.decompress(readFileSync(src));
const font = opentype.parse(ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength));
const chars = '0123456789%+-.,:/ ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const r = n => Math.round(n);
const glyphs = {};
for (const ch of chars) {
  const g = font.charToGlyph(ch); const o = [];
  for (const c of g.path.commands) {
    if (c.type === 'M') o.push('m', r(c.x), r(c.y));
    else if (c.type === 'L') o.push('l', r(c.x), r(c.y));
    else if (c.type === 'Q') o.push('q', r(c.x), r(c.y), r(c.x1), r(c.y1));
    else if (c.type === 'C') o.push('b', r(c.x), r(c.y), r(c.x1), r(c.y1), r(c.x2), r(c.y2));
  }
  const bb = g.getBoundingBox();
  glyphs[ch] = { ha: r(g.advanceWidth), x_min: r(bb.x1), x_max: r(bb.x2), o: o.join(' ') };
}
writeFileSync(out, JSON.stringify({ glyphs, familyName: 'Roobert PRO', ascender: font.ascender, descender: font.descender, underlinePosition: -100, underlineThickness: 50,
  boundingBox: { yMin: font.tables.head.yMin, xMin: font.tables.head.xMin, yMax: font.tables.head.yMax, xMax: font.tables.head.xMax }, resolution: font.unitsPerEm, original_font_information: { format: 0, fontFamily: 'Roobert PRO' }, cssFontWeight: 'normal', cssFontStyle: 'normal' }));
console.log('typeface →', out, Object.keys(glyphs).length, 'glyphs');
