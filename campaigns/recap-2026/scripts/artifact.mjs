// Turn the single-file Vite build into Artifact page content (the host adds doctype/html/head/body).
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('dist/index.html', 'utf8');
const pick = (re) => [...html.matchAll(re)].map(m => m[0]);
const styles = pick(/<style[\s\S]*?<\/style>/g).join('\n');
const scripts = pick(/<script type="module"[\s\S]*?<\/script>/g).map(s => s.replace(' crossorigin', '')).join('\n');
const fonts = pick(/<link[^>]+fonts\.googleapis[^>]*>/g).join('\n');
const root = html.match(/<div id="root">[\s\S]*?<\/div><\/div>/)[0];
const out = `<title>EMCD Recap Studio</title>
<meta name="claude:viewport-fit-sides" content="cover">
${fonts}
${styles}
${root}
${scripts}
`;
writeFileSync('dist/artifact.html', out);
console.log('dist/artifact.html', (out.length / 1024).toFixed(0), 'KB');
