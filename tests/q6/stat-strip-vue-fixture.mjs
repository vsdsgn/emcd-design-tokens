// Compile actual SFCs for both immutable baseline and current SSR geometry.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {fixtures} from './stat-strip-cases.mjs';
const ROOT=fileURLToPath(new URL('../../',import.meta.url));
const baseline=process.argv.includes('--baseline');
const sourceRoot=baseline?path.join(ROOT,'tests/q6/out/stat-strip-baseline'):ROOT;
const SRC=path.join(sourceRoot,'packages/vue/src');
const require=createRequire(path.join(ROOT,'tests/code/package.json'));
const {parse,compileScript}=require('@vue/compiler-sfc');
const {createSSRApp,h}=require('vue');
const {renderToString}=require('@vue/server-renderer');
const OUT=fs.mkdtempSync(path.join(ROOT,'tests/code/.out-stat-strip-'));
const hash=s=>createHash('sha256').update(s).digest('hex');
const sourceHashes={};const compiled=new Set();
for(const p of ['tests/q6/stat-strip-cases.mjs','tests/q6/stat-strip-vue-fixture.mjs'])sourceHashes[p]=hash(fs.readFileSync(path.join(ROOT,p)));
async function compile(relative){
 if(compiled.has(relative))return;compiled.add(relative);
 const file=path.resolve(SRC,relative);if(!file.startsWith(SRC+path.sep)||! /\.(js|vue)$/.test(file))throw Error('Invalid dependency '+relative);
 let code=fs.readFileSync(file,'utf8');sourceHashes[path.relative(ROOT,file)]=hash(code);
 if(relative.endsWith('.vue')){const {descriptor,errors}=parse(code,{filename:relative});if(errors.length)throw Error(String(errors));code=compileScript(descriptor,{id:relative,inlineTemplate:true,isProd:false}).content;}
 for(const m of code.matchAll(/\b(?:from\s*|import\s*)['"](\.[^'"]+)['"]/g))await compile(path.normalize(path.join(path.dirname(relative),m[1])));
 code=code.replace(/(['"])(\.[^'"]+\.vue)\1/g,(_,q,s)=>q+s.replace(/\.vue$/,'.mjs')+q);
 const target=path.join(OUT,relative.replace(/\.vue$/,'.mjs'));fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,code);
}
const warnings=[];const warn=console.warn;console.warn=(...args)=>warnings.push(args.map(String).join(' '));
try{
 await compile('DsStatStrip.vue');const Component=(await import(pathToFileURL(path.join(OUT,'DsStatStrip.mjs')).href)).default;
 const html={},frameworkAdjustments=[];for(const [key,props]of Object.entries(fixtures)){
  // Vue's public updated prop is String; React also accepts Number. Exercise
  // the equivalent visible zero in Vue without suppressing its prop warning.
  const frameworkProps={...props};
  if(typeof frameworkProps.updated==='number'){
   frameworkAdjustments.push({fixture:key,prop:'updated',input:frameworkProps.updated,rendered:String(frameworkProps.updated),reason:'DsStatStrip.updated accepts String; numeric zero remains a React-only input-type check.'});
   frameworkProps.updated=String(frameworkProps.updated);
  }
  warnings.length=0;const app=createSSRApp({render:()=>h(Component,frameworkProps)});app.config.warnHandler=m=>warnings.push(m);
  html[key]=await renderToString(app);if(warnings.length)throw Error('SSR warnings: '+warnings.join('; '));
 }
 const destination=path.join(ROOT,`tests/q6/out/stat-strip-vue-${baseline?'baseline':'current'}.json`);fs.mkdirSync(path.dirname(destination),{recursive:true});
 fs.writeFileSync(destination,JSON.stringify({framework:'vue-ssr',baseline,sourceHashes,frameworkAdjustments,fixtures:html},null,2)+'\n');
 console.log(JSON.stringify({baseline,fixtures:Object.keys(html).length,dependencies:compiled.size,frameworkAdjustments,destination}));
}finally{console.warn=warn;fs.rmSync(OUT,{recursive:true,force:true});}
