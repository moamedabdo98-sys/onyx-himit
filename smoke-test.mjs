// MANDATORY before every push: node smoke-test.mjs  (exit 1 = DO NOT PUSH)
// 1) syntax-checks every inline + data script  2) if jsdom available, renders and asserts login form appears
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import {fileURLToPath} from 'url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
let fail=0;
for(const f of ['data.js','code-data.js','extra-data.js','big-update.js','gen-questions.js','is-questions.js','is-week2-questions.js','edits-29.js']){try{new vm.Script(fs.readFileSync(path.join(dir,f),'utf8'),{filename:f})}catch(e){console.error('SYNTAX FAIL',f,e.message);fail=1}}
const inline=[...html.matchAll(/<script(?![^>]*src)(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
inline.forEach((s,i)=>{try{new vm.Script(s,{filename:'inline'+i})}catch(e){console.error('SYNTAX FAIL inline',i,e.message);fail=1}});
if(!html.includes('Error boundary')){console.error('FAIL: error boundary missing');fail=1}
try{
  const {JSDOM}=await import('jsdom');
  let page=html;
  for(const f of ['data.js','code-data.js','extra-data.js','big-update.js','gen-questions.js','is-questions.js','is-week2-questions.js','edits-29.js'])
    page=page.replace(new RegExp('<script src="'+f.replace('.','\\.')+'[^"]*"></script>'),()=>'<script>'+fs.readFileSync(path.join(dir,f),'utf8').replace(/<\/script>/g,'<\\/script>')+'</script>');
  const dom=new JSDOM(page,{runScripts:'dangerously',url:'https://example.github.io/onyx-himit/',pretendToBeVisual:true,
    beforeParse(w){try{w.localStorage.setItem('onyx_user','طالب تجريبي')}catch(e){} w.scrollTo=()=>{};w.fetch=()=>Promise.reject(new Error('offline'));
      w.HTMLCanvasElement.prototype.getContext=()=>({clearRect(){},beginPath(){},arc(){},fill(){},moveTo(){},lineTo(){},stroke(){}})}});
  await new Promise(r=>setTimeout(r,1500));
  const app=dom.window.document.getElementById('app');
  const subj=(app.innerHTML.match(/subj/g)||[]).length;
  if(!app||app.innerHTML.length<500||subj<7){console.error('RENDER FAIL: subjects missing',subj,'app',app&&app.innerHTML.length);fail=1}
  else console.log('RENDER OK: subjects screen,',subj,'subject cards, app',app.innerHTML.length,'chars');
}catch(e){if(e.code==='ERR_MODULE_NOT_FOUND')console.log('jsdom not installed: syntax-only check (install jsdom for full render test)');else{console.error('RENDER ERROR',e.message);fail=1}}
console.log(fail?'SMOKE TEST FAILED — DO NOT PUSH':'SMOKE TEST PASSED');
process.exit(fail);
