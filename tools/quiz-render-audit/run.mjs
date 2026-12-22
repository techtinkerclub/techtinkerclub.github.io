import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright';
import ts from 'typescript';
const origin='https://makecode.microbit.org', iframe=origin+'/--docs?render=1&lang=en';
const dir=path.resolve(process.env.QUIZ_RENDER_AUDIT_OUTPUT||'quiz-render-audit-results');
const git=args=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
const requested=process.env.QUIZ_AUDIT_REF||git(['rev-parse','HEAD']).trim();
if(!/^[0-9a-f]{40}$/i.test(requested))throw Error('Expected full audit commit SHA');
const ref=git(['rev-parse',requested+'^{commit}']).trim();
const files=['assets/quiz/questions.json','assets/quiz/topic-questions.json'];
const contents=files.map(p=>git(['show',ref+':'+p]));
const bankHashes=files.map((p,i)=>({path:p,sha256:crypto.createHash('sha256').update(contents[i]).digest('hex')}));
const weekly=JSON.parse(contents[0]),topics=JSON.parse(contents[1]);
const questions=[...Object.entries(weekly.weeks).flatMap(([week,w])=>w.questions.map(q=>({q,bank:'week:'+week}))),...topics.questions.map(q=>({q,bank:'topic'}))];
const map=new Map();
function add(entry,code,snippet,field,pseudo){
 if(typeof code!=='string'||!code.trim())return;
 const key=JSON.stringify([snippet,code]);
 if(!map.has(key))map.set(key,{id:crypto.createHash('sha256').update(key).digest('hex').slice(0,16),code,snippet,occurrences:[]});
 map.get(key).occurrences.push({id:entry.q.id,bank:entry.bank,field,pseudo:typeof pseudo==='string'?pseudo:''});
}
for(const entry of questions){
 const q=entry.q;add(entry,q.makecode,false,'program',q.code);
 for(const [i,p] of (q.pieces||[]).entries())add(entry,p.makecode,true,'piece:'+(p.id??i),p.label);
 for(const [i,code] of (q.blockOptions||[]).entries())add(entry,code,true,'option:'+i,q.options?.[i]);
}
const primarySources=[...map.values()],occurrences=primarySources.reduce((s,x)=>s+x.occurrences.length,0);
const probes=[];
const probe=(id,code,pseudo,field,reason,snippet=false)=>{
 if(typeof code!=='string'||!code.trim())return;
 probes.push({id:'p-'+crypto.createHash('sha256').update(id+field+code+snippet).digest('hex').slice(0,14),code,snippet,probe:true,reason,occurrences:[{id,bank:'probe',field,pseudo:pseudo||''}]});
};
for(const id of ['cs-q19','cs-q26','cs-q105','cs-q108','cs-q111']){
 const q=topics.questions.find(x=>x.id===id);
 for(const [i,code] of (q?.blockOptions||[]).entries())probe(id,code,q.options?.[i],'full-mode option:'+i,'Compare whole-program option using full rather than snippet mode');
}
const q25=topics.questions.find(q=>q.id==='cs-q25');
probe('cs-q25',q25?.blockOptions?.[2],q25?.options?.[2],'full-mode option:2','Compare bare-startup option with visible startup wrapper');
try{const legacy=JSON.parse(git(['show','1030c0a7b578138b45897fa3f6dab228e2c37525:assets/quiz/topic-questions.json'])).questions.find(x=>x.id==='cs-q110');probe('cs-q110',legacy?.makecode,legacy?.code,'historical negative control','Known omitted zero and false initializers from old pre-fix source');}catch(e){console.warn('Historical negative control unavailable: '+e);}
const prospective=JSON.parse(fs.readFileSync(new URL('./prospective-defaults.json',import.meta.url),'utf8'));
for(const p of prospective){const q=questions.find(e=>e.q.id===p.id)?.q;const pseudo=p.kind==='main'?q?.code:q?.options?.[p.index];probe(p.id,p.source,pseudo,'prospective '+p.kind+(p.index===undefined?'':':'+p.index),'Explicit-default candidate (NOT deployed)',p.snippetMode);}
const sources=[...primarySources,...probes];
fs.mkdirSync(path.join(dir,'images'),{recursive:true});
fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify({ref,bankHashes,iframe,questions:questions.length,unique:primarySources.length,occurrences,probeRequests:probes.length,sources},null,2));
const pageHtml='<!doctype html><html lang="en"><title>Official PXT renderer QA host</title><body><p>Official PXT audit</p><script>'+
'const origin='+JSON.stringify(origin)+';let active=null,readyResolve;let ready=new Promise(r=>readyResolve=r);const frame=document.createElement("iframe");frame.title="Official PXT renderer";frame.style.cssText="position:absolute;width:1px;height:1px;border:0;left:-10000px;top:0;";'+
'window.addEventListener("message",e=>{if(e.origin!==origin||e.source!==frame.contentWindow)return;let m=e.data;if(!m||m.source!=="makecode")return;if(m.type==="renderready"){readyResolve(true);return;}if(m.type!=="renderblocks"||!active||m.id!==active.id)return;const w=active;active=null;clearTimeout(w.timer);'+
'if(m.error||typeof m.uri!=="string"||!/^data:image\\/(?:svg\\+xml|png)(?:;[^,]*)?,/i.test(m.uri)||m.uri.length>2000000){w.resolve({ok:false,error:String(m.error||"invalid image URI")});return;}w.resolve({ok:true,uri:m.uri,width:Number.isFinite(m.width)&&m.width>0?m.width:null,height:Number.isFinite(m.height)&&m.height>0?m.height:null});});'+
'frame.src='+JSON.stringify(iframe)+';document.body.append(frame);window.auditReady=()=>ready;window.auditRender=r=>new Promise(resolve=>{if(active){resolve({ok:false,error:"active request collision"});return;}const timer=setTimeout(()=>{active=null;resolve({ok:false,error:"render timed out"});},30000);active={id:r.id,resolve,timer};frame.contentWindow.postMessage({type:"renderblocks",id:r.id,code:r.code,...(r.snippet?{options:{snippetMode:true}}:{})},origin);});</script></body></html>';
const server=http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(pageHtml);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport:{width:1280,height:720}});
const errors=[],results=[];let serial=0;
function timeout(p,ms,msg){return Promise.race([p,new Promise((_,reject)=>{const t=setTimeout(()=>reject(Error(msg)),ms);t.unref();})]);}
const clean=s=>String(s??'').toLowerCase().replace(/[_\u00a0▾▼]/g,' ').replace(/\s+/g,' ').trim();
const escRE=s=>s.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');
const pattern=name=>escRE(clean(name)).replace(/\s+/g,'\\s+');
const count=(txt,re)=>(txt.match(new RegExp(re,'gi'))||[]).length;
function expectations(code){
 const file=ts.createSourceFile('quiz.ts',code,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);
 const nodes=[],loops=[],syntax=file.parseDiagnostics.map(d=>ts.flattenDiagnosticMessageText(d.messageText,' '));
 const loopDecl=n=>ts.isVariableDeclarationList(n.parent)&&[ts.SyntaxKind.ForStatement,ts.SyntaxKind.ForOfStatement,ts.SyntaxKind.ForInStatement].includes(n.parent.parent.kind);
 function scope(n){let p=n.parent;while(p&&!ts.isSourceFile(p)){if(ts.isFunctionLike(p))return 'function';p=p.parent;}return 'startup';}
 function visit(n){
  if(ts.isVariableDeclaration(n)&&ts.isIdentifier(n.name)&&n.initializer&&!loopDecl(n)){
   const v=n.initializer.getText(file);nodes.push({kind:'set',variable:n.name.text,value:v,literal:/^(?:-?\d+(?:\.\d+)?|true|false|""|'')$/.test(v)?v:null,scope:scope(n),declaration:true,line:file.getLineAndCharacterOfPosition(n.getStart(file)).line+1});
  }
  if(ts.isBinaryExpression(n)&&ts.isIdentifier(n.left)&&[ts.SyntaxKind.EqualsToken,ts.SyntaxKind.PlusEqualsToken,ts.SyntaxKind.MinusEqualsToken,ts.SyntaxKind.AsteriskEqualsToken,ts.SyntaxKind.SlashEqualsToken].includes(n.operatorToken.kind)){
   nodes.push({kind:[ts.SyntaxKind.PlusEqualsToken,ts.SyntaxKind.MinusEqualsToken].includes(n.operatorToken.kind)?'change':'set',variable:n.left.text,value:n.right.getText(file),literal:null,scope:scope(n),declaration:false,line:file.getLineAndCharacterOfPosition(n.getStart(file)).line+1});
  }
  if((ts.isPrefixUnaryExpression(n)||ts.isPostfixUnaryExpression(n))&&ts.isIdentifier(n.operand)&&[ts.SyntaxKind.PlusPlusToken,ts.SyntaxKind.MinusMinusToken].includes(n.operator)&&(!n.parent||!ts.isForStatement(n.parent)))nodes.push({kind:'change',variable:n.operand.text,value:n.operator===ts.SyntaxKind.PlusPlusToken?'1':'-1',scope:scope(n),declaration:false,line:file.getLineAndCharacterOfPosition(n.getStart(file)).line+1});
  if(ts.isWhileStatement(n))loops.push('while');
  if(ts.isForOfStatement(n))loops.push('for each');
  ts.forEachChild(n,visit);
 }
 visit(file);return {nodes,loops,syntax};
}
function decode(uri){const comma=uri.indexOf(',');if(comma<0)throw Error('invalid data URI');const meta=uri.slice(0,comma),body=uri.slice(comma+1);return{mime:meta.match(/^data:(image\/[^;]+)/i)?.[1],bytes:/;base64/i.test(meta)?Buffer.from(body,'base64'):Buffer.from(decodeURIComponent(body),'utf8')};}
async function parseSvg(page,svg){return await page.evaluate(s=>{
 const doc=new DOMParser().parseFromString(s,'image/svg+xml');if(doc.querySelector('parsererror'))return {parseError:doc.querySelector('parsererror').textContent};
 const root=doc.documentElement;if(!root||root.localName!=='svg')return {parseError:'not SVG'};
 const labels=[...doc.querySelectorAll('text')].map(n=>(n.textContent||'').replace(/\s+/g,' ').trim()).filter(Boolean);
 const groups=[...doc.querySelectorAll('g[data-id],g.blocklyDraggable')].map(g=>({id:g.getAttribute('data-id'),class:g.getAttribute('class'),labels:[...g.querySelectorAll('text')].map(n=>(n.textContent||'').replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,40)}));
 return {labels,groups,width:root.getAttribute('width'),height:root.getAttribute('height'),viewBox:root.getAttribute('viewBox')};
},svg);}
function diagnostics(source,parsed){
 const expected=expectations(source.code),flags=[];
 if(expected.syntax.length)flags.push({kind:'source-parse',details:expected.syntax});
 if(parsed.parseError)return {expected,flags:[...flags,{kind:'svg-parse',details:parsed.parseError}]};
 if(!parsed.labels?.length)return {expected,flags:[...flags,{kind:'no-svg-text',details:'No SVG text found; compare image visually'}]};
 const flat=clean(parsed.labels.join(' ')),vars=new Map();
 for(const n of expected.nodes){if(!vars.has(n.variable))vars.set(n.variable,[]);vars.get(n.variable).push(n);}
 for(const [variable,nodes] of vars){
  const p=pattern(variable),rawSets=nodes.filter(n=>n.kind==='set'),changes=nodes.filter(n=>n.kind==='change');
  // Blockly may suppress a redundant JS declaration when a same-valued explicit SET
  // follows; that is intentional on prospective fixes. Avoid reporting it twice.
  // Pseudocode is authoritative for intended startup declarations in paired programs.
  const pseudoCounts=source.occurrences.filter(o=>o.field==='program'&&o.pseudo).map(o=>count(clean(o.pseudo),'\\bset\\s+'+p+'\\s+to\\b'));
  const sets=rawSets.filter((n,i)=>{
    if(!n.declaration||!/^(0|false)$/.test(n.literal??''))return true;
    const next=rawSets[i+1];
    if(next&&!next.declaration&&next.value===n.value&&(next.scope===n.scope&&(n.scope==='startup'||next.line===n.line+1)))return false;
    if(n.scope==='startup'&&pseudoCounts.length&&Math.max(...pseudoCounts)<rawSets.length&&rawSets.some(x=>!x.declaration&&x.value===n.value))return false;
    return true;
  });
  const actualSets=count(flat,'\\bset\\s+'+p+'\\s+to\\b'),actualChanges=count(flat,'\\bchange\\s+'+p+'\\s+by\\b');
  if(sets.length>actualSets)flags.push({kind:'set-count-shortfall',variable,expected:sets.length,observed:actualSets,details:sets});
  if(changes.length>actualChanges)flags.push({kind:'change-count-shortfall',variable,expected:changes.length,observed:actualChanges,details:changes});
  for(const n of sets.filter(x=>x.declaration&&x.literal!==null)){
   const lit=clean(n.literal.replace(/^["']|["']$/g,''));
   if(lit===''||!new RegExp('\\bset\\s+'+p+'\\s+to\\s+'+escRE(lit)+'(?:\\s|$)','i').test(flat))flags.push({kind:'initializer-not-visible',variable,scope:n.scope,line:n.line,value:n.literal,details:'Review whether declaration is elided in rendered blocks; not proof of runtime failure'});
  }
  if(!new RegExp('\\b'+p+'\\b','i').test(flat))flags.push({kind:'variable-label-not-visible',variable});
 }
 if(source.snippet&&/\bon start\b/.test(flat))flags.push({kind:'snippet-start-wrapper',details:'Snippet output contains startup wrapper; compare context'});
 if(!source.snippet&&expected.nodes.some(n=>n.scope==='startup')&&!/\bon start\b/.test(flat))flags.push({kind:'startup-wrapper-not-visible'});
 if(/\bjavascript\b|\btypescript\b|\blet\s+\w+\s*=/.test(flat))flags.push({kind:'possible-raw-code'});
 for(const loop of new Set(expected.loops))if(!flat.includes(loop))flags.push({kind:'loop-label-not-visible',loop});
 for(const o of source.occurrences.filter(o=>o.field==='program'&&o.pseudo)){
  const vars=[...o.pseudo.matchAll(/\bSET\s+([a-z_][a-z0-9_]*)\s+TO\b/gi)].map(m=>m[1]);
  for(const variable of new Set(vars))if(!new RegExp('\\b'+pattern(variable)+'\\b','i').test(flat))flags.push({kind:'pseudo-variable-not-visible',question:o.id,variable});
 }
 return {expected,flags};
}
function progress(){fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify({ref,bankHashes,questions:questions.length,unique:primarySources.length,occurrences,probeRequests:probes.length,done:results.length,results},null,2));}
async function makePage(worker){
 const page=await context.newPage();
 page.on('console',m=>{if(['error','warning'].includes(m.type())&&errors.length<150)errors.push({worker,type:m.type(),text:m.text().slice(0,600)});});
 page.on('requestfailed',r=>{if(errors.length<150)errors.push({worker,type:'requestfailed',url:r.url().slice(0,300),error:r.failure()?.errorText});});
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
 await timeout(page.evaluate(()=>window.auditReady()),90000,'renderer startup timed out');return page;
}
async function worker(index,queue){
 let page;
 try{page=await makePage(index);}catch(e){
  errors.push({worker:index,type:'startup',text:String(e)});
  try{page=await makePage(index);}catch(err){errors.push({worker:index,type:'startup-retry',text:String(err)});for(const s of queue)results.push({id:s.id,snippet:s.snippet,probe:!!s.probe,reason:s.reason,occurrences:s.occurrences,status:'failed',error:'renderer startup failed: '+String(err),flags:[]});progress();return;}
 }
 for(const source of queue){
  let returned=null,attempts=0;
  while(attempts<2){
   attempts++;
   try{returned=await timeout(page.evaluate(r=>window.auditRender(r),{id:'ttc-qa-'+index+'-'+(++serial),code:source.code,snippet:source.snippet}),40000,'page request timed out');}
   catch(e){returned={ok:false,error:String(e)};}
   if(returned?.ok||!String(returned?.error).toLowerCase().includes('timed out'))break;
  }
  let r={id:source.id,snippet:source.snippet,probe:!!source.probe,reason:source.reason,occurrences:source.occurrences,status:returned?.ok?'rendered':'failed',attempts,error:returned?.ok?null:returned?.error||'unknown error',flags:[]};
  if(returned?.ok){
   try{
    const {mime,bytes}=decode(returned.uri);if(!['image/svg+xml','image/png'].includes(mime))throw Error('unexpected mime '+mime);
    const extension=mime==='image/svg+xml'?'svg':'png',relative='images/'+source.id+'.'+extension;
    fs.writeFileSync(path.join(dir,relative),bytes);Object.assign(r,{image:relative,mime,bytes:bytes.length,width:returned.width,height:returned.height});
    if(extension==='svg'){const parsed=await parseSvg(page,bytes.toString('utf8'));r.svg=parsed;const check=diagnostics(source,parsed);r.expected=check.expected;r.flags=check.flags;}
    else{r.expected=expectations(source.code);r.flags=[{kind:'png-visual-review',details:'PNG contains no SVG text; inspect visually'}];}
   }catch(e){r.status='failed';r.error='image decode/parse error '+String(e);}
  }
  results.push(r);progress();
  console.log(JSON.stringify({progress:results.length+'/'+sources.length,id:source.id,status:r.status,occurrences:source.occurrences.map(o=>o.id+':'+o.field),flags:r.flags.map(f=>f.kind),error:r.error}));
 }
}
try{await Promise.all([worker(0,sources.filter((_,i)=>i%2===0)),worker(1,sources.filter((_,i)=>i%2===1))]);}
finally{await browser.close();server.close();fs.writeFileSync(path.join(dir,'browser-errors.json'),JSON.stringify(errors,null,2));progress();}
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const lookup=new Map(sources.map(s=>[s.id,s]));
const sorted=results.slice().sort((a,b)=>sources.findIndex(s=>s.id===a.id)-sources.findIndex(s=>s.id===b.id));
const current=sorted.filter(r=>!r.probe),probeResults=sorted.filter(r=>r.probe),failed=current.filter(r=>r.status!=='rendered'),flagged=current.filter(r=>r.flags.length);
const stats={ref,bankQuestions:questions.length,unique:primarySources.length,occurrences,rendered:current.filter(r=>r.status==='rendered').length,failed:failed.length,flagged:flagged.length,flaggedOccurrences:flagged.reduce((s,r)=>s+r.occurrences.length,0),probeRequests:probes.length,probeRendered:probeResults.filter(r=>r.status==='rendered').length,probeFailed:probeResults.filter(r=>r.status!=='rendered').length,probeFlagged:probeResults.filter(r=>r.flags.length).length,completed:results.length===sources.length,scope:'unique exact (snippetMode, source) pairs; flags are candidates for visual review'};
fs.writeFileSync(path.join(dir,'summary.json'),JSON.stringify(stats,null,2));
const md=['# MakeCode render QA','',JSON.stringify(stats,null,2),'','Flags are heuristic candidates, not proof of an error. Inspect images, pseudo and source.','',...sorted.filter(r=>r.status!=='rendered'||r.flags.length).map(r=>'- '+r.id+' '+r.occurrences.map(o=>o.id+':'+o.field).join(', ')+' — '+(r.error||r.flags.map(f=>f.kind+(f.variable?' '+f.variable:'')).join('; ')))].join('\n');
fs.writeFileSync(path.join(dir,'summary.md'),md);if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,md+'\n');
const rows=sorted.map(r=>{const s=lookup.get(r.id);return '<section class="'+(r.status!=='rendered'?'failed':r.flags.length?'flagged':'')+'"><h2>'+escape(r.occurrences.map(o=>o.id+' · '+o.field).join(', '))+'</h2><p>'+escape(r.id+' · '+(r.probe?'PROBE · '+r.reason+' · ':'')+(r.snippet?'snippetMode':'program')+' · '+r.status+' · '+(r.width??'?')+' × '+(r.height??'?'))+'</p><p class="flags">'+escape(r.error||r.flags.map(f=>f.kind+(f.variable?' '+f.variable:'')).join('; ')||'No heuristic flags; visual confirmation still needed')+'</p><div class="grid"><div><h3>Exact MakeCode source</h3><pre>'+escape(s.code)+'</pre><h3>Paired pseudocode / option labels</h3><pre>'+escape(r.occurrences.map(o=>o.id+': '+o.pseudo).join('\n\n'))+'</pre><details><summary>Diagnostic details</summary><pre>'+escape(JSON.stringify(r.flags,null,2))+'</pre><pre>'+escape(r.svg?.labels?.join(' | ')||'')+'</pre></details></div><div><h3>Official renderer output</h3>'+(r.image?'<img loading="lazy" src="'+escape(r.image)+'" alt="MakeCode render '+escape(r.id)+'">':'<p>No image</p>')+'</div></div></section>';}).join('');
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>TTC MakeCode renderer audit</title><style>body{font:16px/1.45 system-ui,sans-serif;margin:2rem;background:#f5f7fa;color:#222}section{background:#fff;border:1px solid #bbb;padding:1rem;margin:1rem 0}.flagged{border-left:6px solid #d39227}.failed{border-left:6px solid #bd2b2b}.grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:1rem}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#eee;padding:.7rem}img{max-width:100%;height:auto}.flags{font-weight:bold}@media(max-width:750px){.grid{display:block}}</style></head><body><h1>Official MakeCode renderer audit</h1><pre>'+escape(JSON.stringify(stats,null,2))+'</pre><p>Rendered SVG/PNG images compare to exact source and paired pseudocode. Highlighted diagnostics are candidates requiring visual review; absence of flags is not proof of semantic fidelity.</p><label><input type="checkbox" id="flagged"> Show flagged or failed only</label>'+rows+'<script>document.querySelector("#flagged").addEventListener("change",e=>{document.querySelectorAll("section").forEach(s=>s.hidden=e.target.checked&&!s.matches(".flagged,.failed"));});</script></body></html>';
fs.writeFileSync(path.join(dir,'index.html'),html);
console.log('AUDIT_SUMMARY '+JSON.stringify(stats));
if(!stats.completed||failed.length)process.exitCode=1;
