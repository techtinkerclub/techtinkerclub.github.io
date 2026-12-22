import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const read=p=>fs.readFileSync(p,'utf8');
const catalog=JSON.parse(read('assets/quiz/module-index.json'));
const weekly=JSON.parse(read('assets/quiz/questions.json')).weeks;
const extra=JSON.parse(read('assets/quiz/topic-questions.json')).questions;
const items=[...Object.values(weekly).filter(w=>!w.locked).flatMap(w=>w.questions),...extra].map(q=>({q}));
await import('../assets/quiz/module-assignment.js');
const api=globalThis.TTCModuleAssignments,index=api.validate(catalog,items);
assert.equal(items.length,194);
// Ordinary-tap counter regression: the source and key must agree with the child-friendly A, B, A stem.
const clickCounter=weekly['2'].questions.find(q=>q.id==='w2-q1');
assert.equal(clickCounter.correct,1);
assert.equal(clickCounter.options[clickCounter.correct],'2');
assert.match(clickCounter.question,/tap A, B and A, one at a time/);
assert.match(clickCounter.code,/SET count TO 0[\s\S]*WHEN BUTTON A PRESSED DO\s+CHANGE count BY 1/);
assert.match(clickCounter.makecode,/count = 0[\s\S]*input\.onButtonPressed\(Button\.A,[\s\S]*count \+= 1/);
assert.doesNotMatch(clickCounter.question+' '+clickCounter.hint+' '+clickCounter.explanation,/hold|second|duration/i);

// Curriculum regression guard: titles, conceptual prerequisites and distinct objective mappings.
assert.equal(catalog.modules[0].title,'Introduction to micro:bit hardware, inputs/outputs and first programs');
assert.equal(catalog.modules[1].title,'Events, inputs and randomness');
assert.match(catalog.modules[1].summary,/not physical sensor inputs/);
assert.match(catalog.modules[8].summary,/position at -1/);
const expect=(id,module,objective,level)=>{
 const q=catalog.questions[id];assert.equal(q.module,module,id);assert.equal(q.objective,objective,id);assert.equal(q.level,level,id);
};
expect('w1-q3','m01','m01.startup','core');
expect('w2-q2','m02','m02.random','core');
expect('w2-q5','m02','m02.probability','extension');
expect('w2-q4','m03','m03.events','core');
expect('w2-q9','m04','m04.branch','core');
expect('w10-q7','m05','m05.advanced','extension');
expect('cs-q29','m06','m06.grid','core');
expect('cs-q26','m07','m07.returns','extension');
expect('w11-q8','m08','m08.calibrate','core');
expect('w11-q12','m09','m09.iterate','core');
expect('cs-q105','m09','m09.search','core');
expect('cs-q106','m09','m09.sort','extension');
expect('w9-q5','m10','m10.debug','core');
expect('cs-q111','m11','m11.state','core');
assert.ok(!catalog.questions['w9-q4'].prerequisites.includes('m10'));
assert.ok(Object.values(catalog.questions).every(q=>new Set(q.prerequisites).size===q.prerequisites.length&&q.prerequisites.every(id=>id<q.module)));
assert.ok(!Object.values(catalog.questions).some(q=>q.module==='m12'));
for(const m of catalog.modules)for(const link of m.lessonLinks){
 const file='_curriculum'+link.url.replace('/curriculum','').replace(/\/$/,'')+'.md';
 assert.ok(fs.existsSync(file),link.url);
 assert.ok(read(file).includes('permalink: '+link.url),link.url);
}

let tests=0;
for(const m of catalog.modules)for(const activity of Object.keys(api.activities))for(const level of ['core','extension'])for(const seed of ['ttc-course-v1','class-A','x'])for(const count of [3,6,8,12]){
 const settings={module:m.id,activity,level,seed,count};
 const a=api.assignment(index,settings),b=api.assignment(index,settings),ids=a.chosen.map(e=>e.q.id);
 assert.deepEqual(ids,b.chosen.map(e=>e.q.id));
 assert.equal(ids.length,new Set(ids).size);
 assert.equal(a.shortfall,count-ids.length);
 assert.ok(a.chosen.every(e=>e.course.module<=m.id&&e.course.level===level));
 if(activity==='practice'&&m.id!=='m12')assert.ok(a.chosen.every(e=>e.course.module===m.id));
 tests++;
}
const markup=read('_pages/quiz.md').replace(/^---[\s\S]*?---\s*/,'');
const shell='<!doctype html><html><body><div class="masthead">Site navigation</div><div class="page__hero--overlay">Banner</div><main id="main"><article class="page__content">'+markup+'</article></main><footer class="page__footer">Footer</footer></body></html>';
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname;
 if(p==='/quiz/'||p==='/quiz'){res.setHeader('Content-Type','text/html');res.end(shell);return;}
 if(!p.startsWith('/assets/quiz/')||p.includes('..')){res.statusCode=404;res.end('Not found');return;}
 try{res.setHeader('Content-Type',p.endsWith('.js')?'application/javascript':p.endsWith('.json')?'application/json':p.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync('.'+p));}catch{res.statusCode=404;res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:780}});
try {
 const open=async query=>{await page.goto(base+'/quiz/'+query,{waitUntil:'domcontentloaded'});};
 const check=async(sel,text)=>{await page.locator(sel).waitFor();assert.ok((await page.locator(sel).innerText()).includes(text),sel+' expected '+text);};
 await open('?view=modules');await check('.tqc-module-catalogue','Teaching modules');assert.equal(await page.locator('#tqc-module-select option').count(),12);
 await page.selectOption('#tqc-module-select','m10');assert.ok((await page.locator('.tqc-module-detail').innerText()).includes('Radio and communicating systems'));
 const href=await page.locator('.tqc-module-activity a').nth(1).getAttribute('href');assert.ok(href.includes('module=m10')&&href.includes('activity=practice'));
 await open('?module=m01&activity=practice&count=6&seed=class-A&embed=1');await check('.tqc-info','M01');await check('#qtot','6');assert.equal(await page.locator('.tqc-mode-bar').count(),0);assert.equal(await page.locator('.masthead').isVisible(),false);assert.equal(await page.locator('.tqc-map-link').isVisible(),false);
 const expected=api.assignment(index,{module:'m01',activity:'practice',count:6,seed:'class-A',level:'core'}).chosen.map(e=>e.q.question);
 const first=await page.locator('.tqc-qtext').innerText();assert.equal(first,expected[0]);await page.reload({waitUntil:'domcontentloaded'});await check('.tqc-qtext',first);
 for(let i=0;i<expected.length;i++){
  assert.equal(await page.locator('.tqc-qtext').innerText(),expected[i]);
  const options=page.locator('.tqc-option');if(await options.count())await options.first().click();
  await page.locator('.tqc-submit').click();await page.locator('.tqc-next').click();
 }
 await check('.tqc-final','Complete!');await check('.tqc-module-results','/');
 await open('?module=m11&activity=practice&embed=1');await check('#qtot','3');await check('.tqc-info','Shortfall: 3');
 await open('?module=m01&activity=practice&level=extension&embed=1');await check('#tqc-root','0 of 6 requested');assert.equal(await page.locator('.tqc-qcard').count(),0);
 await open('?module=m03&activity=checkpoint&embed=1');await check('.tqc-info','Checkpoint');assert.equal(await page.locator('.tqc-hint').count(),0);
 await open('?week=2');await check('.tqc-qtext',clickCounter.question);await page.locator('.tqc-option').filter({hasText:/^2$/}).click();await page.locator('.tqc-submit').click();await check('#qscore','1');await check('#tqc-fb','Correct!');
 await open('?week=1');await check('.tqc-info',weekly['1'].title);await page.getByRole('button',{name:'By topic',exact:true}).click();await check('.tqc-topic-panel','Computing learning pathway');
 assert.equal(await page.getByRole('button',{name:'By module',exact:true}).count(),1);
 console.log('MODULE_QA: '+tests+' deterministic cases; live Chromium quiz navigation, 12 modules, assignment completion, thin pool, empty extension, checkpoint, legacy week/topic and revised ordinary-tap counter verified.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
