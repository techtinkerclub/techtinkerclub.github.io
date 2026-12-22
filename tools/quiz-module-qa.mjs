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
assert.equal(items.length,198);
const hw=Object.fromEntries(extra.filter(q=>/^hw-q[1-4]$/.test(q.id)).map(q=>[q.id,q]));assert.equal(Object.keys(hw).length,4);const hwTopic=JSON.parse(read('assets/quiz/topic-index.json'));for(const id of Object.keys(hw)){assert.ok(hwTopic.questions[id]&&catalog.questions[id],id+' should appear in standalone topic and module catalogues');}assert.equal(hw['hw-q1'].options[hw['hw-q1'].correct],'Voltage regulator');assert.equal(hw['hw-q2'].options[hw['hw-q2'].correct],'SWDIO and SWCLK');assert.deepEqual(hw['hw-q3'].correctOrder,['init','change','show']);assert.deepEqual(hw['hw-q4'].lit,[12]);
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
const mineGen=(await import('../assets/quiz/mine-generator.js')).default||globalThis.TTCMine;
assert.deepEqual([...mineGen.QUESTION_IDS].sort(),Object.entries(catalog.questions).filter(([,q])=>q.module==='m11'&&q.level==='core').map(([id])=>id).sort());
for(let i=0;i<1000;i++){
 const seed='mine-test-'+i,b=mineGen.generate(seed),c=mineGen.generate(seed);
 assert.equal(mineGen.serial(b),mineGen.serial(c));assert.equal(mineGen.reachable(b).size,b.floors.size);
 assert.equal(b.resources.length,3);assert.equal(new Set(b.resources.map(r=>r.id)).size,3);
 assert.equal(new Set([b.start,b.exit,...b.resources].map(p=>mineGen.key(p.x,p.y))).size,5);
 assert.ok([b.exit,...b.resources].every(p=>mineGen.path(b,b.start,p).length>0));assert.equal(b.connections.length,6);
 const visible=mineGen.visibility(b,b.start);assert.ok(visible.has(mineGen.key(b.start.x,b.start.y)));assert.ok(visible.size<b.floors.size);assert.ok([...visible].every(k=>b.floors.has(k)));
}
// Orthogonal corridor can be seen; solid tile and diagonal corner block sight.
const sightFixture={floors:new Set(['0,0','0,1','0,2','1,1','2,2'])};
assert.equal(mineGen.lineOfSight(sightFixture,{x:0,y:0},{x:0,y:2}),true);
assert.equal(mineGen.lineOfSight(sightFixture,{x:0,y:0},{x:1,y:1}),false);
assert.equal(mineGen.lineOfSight(sightFixture,{x:0,y:0},{x:2,y:2}),false);
const markup=read('_pages/quiz.md').replace(/^---[\s\S]*?---\s*/,'');
const shell='<!doctype html><html><body><div class="masthead">Site navigation</div><div class="page__hero--overlay">Banner</div><main id="main"><article class="page__content">'+markup+'</article></main><footer class="page__footer">Footer</footer></body></html>';
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname;
 if(p==='/quiz/adventure/'||p==='/quiz/adventure'){res.setHeader('Content-Type','text/html');res.end(read('quiz/adventure/index.html'));return;}
 if(p==='/quiz/'||p==='/quiz'){res.setHeader('Content-Type','text/html');res.end(shell);return;}
 if(!p.startsWith('/assets/quiz/')||p.includes('..')){res.statusCode=404;res.end('Not found');return;}
 try{res.setHeader('Content-Type',p.endsWith('.js')?'application/javascript':p.endsWith('.json')?'application/json':p.endsWith('.css')?'text/css':p.endsWith('.webp')?'image/webp':'text/html');res.end(fs.readFileSync('.'+p));}catch{res.statusCode=404;res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:390,height:780}});
try {
 const open=async query=>{await page.goto(base+'/quiz/'+query,{waitUntil:'domcontentloaded'});};
 const check=async(sel,text)=>{await page.locator(sel).waitFor();await page.waitForFunction(({sel,text})=>document.querySelector(sel)?.innerText.includes(text),{sel,text});assert.ok((await page.locator(sel).innerText()).includes(text),sel+' expected '+text);};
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
 await open('?module=m04&activity=practice&level=extension&embed=1');await check('#tqc-root','0 of 6 requested');assert.equal(await page.locator('.tqc-qcard').count(),0);
 await open('?module=m01&activity=practice&level=extension&embed=1');await check('#qtot','2');for(let i=0;i<2;i++){await page.locator('.tqc-qtext').waitFor();let stem=await page.locator('.tqc-qtext').innerText(),q=Object.values(hw).find(q=>q.question===stem);assert.ok(q&&['hw-q1','hw-q2'].includes(q.id));await page.locator('.tqc-option').nth(q.correct).click();await page.locator('.tqc-submit').click();await check('#tqc-fb','Correct');await page.locator('.tqc-next').click();}
 // New hardware questions are normal standalone topic records, not hidden game content.
 for(const [id,topic,skill] of [['hw-q3','sequence','arrange'],['hw-q4','display','output-drawing']]){let q=hw[id],available=Object.values(hwTopic.questions).filter(m=>(m.topic===topic||(m.secondary||[]).includes(topic))&&m.skill===skill).length;await open('?topic='+topic+'&skill='+encodeURIComponent(skill)+'&length=all');let found=false;for(let i=0;i<available;i++){await page.locator('.tqc-qtext').waitFor();let current=await page.locator('.tqc-qtext').innerText();if(current===q.question){found=true;if(id==='hw-q3'){assert.deepEqual(await page.locator('.tqc-order-slot').allTextContents(),q.orderSlots);for(let j=0;j<q.correctOrder.length;j++){let row=page.locator('.tqc-order-row[data-piece-id="'+q.correctOrder[j]+'"]');let pos=Number(await row.locator('.tqc-order-position').innerText());while(pos>j+1){await row.locator('.tqc-move-up').click();pos=Number(await row.locator('.tqc-order-position').innerText());}}}else{for(let led of q.lit)await page.locator('.tqc-led-cell[data-led="'+led+'"]').click();}await page.locator('.tqc-submit').click();await check('#tqc-fb','Correct');break;}await page.locator('.tqc-submit').click();await page.locator('.tqc-next').click();}assert.ok(found,id+' absent from standalone topic practice');}
 await open('?module=m03&activity=checkpoint&embed=1');await check('.tqc-info','Checkpoint');assert.equal(await page.locator('.tqc-hint').count(),0);
 await open('?week=2');await check('.tqc-qtext',clickCounter.question);await page.locator('.tqc-option').filter({hasText:/^2$/}).click();await page.locator('.tqc-submit').click();await check('#qscore','1');await check('#tqc-fb','Correct!');
 await open('?week=1');await check('.tqc-info',weekly['1'].title);await page.getByRole('button',{name:'By topic',exact:true}).click();await check('.tqc-topic-panel','Computing learning pathway');
 assert.equal(await page.getByRole('button',{name:'By module',exact:true}).count(),1);
 // Real Mine Adventure fixture, same-origin quiz iframe and actual inputs.
 await page.setViewportSize({width:1366,height:850});
 const mineSeed='qa-mine-20261222',mineBoard=mineGen.generate(mineSeed);
 await page.goto(base+'/quiz/adventure/?place=mine&seed='+mineSeed,{waitUntil:'domcontentloaded'});
 await check('#seed-label',mineSeed);await check('#collected','0 / 3');
 const local=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('ttc-mine-adventure-v1')));
 const initial=await local();assert.equal(initial.x,mineBoard.start.x);assert.equal(initial.y,mineBoard.start.y);assert.equal(initial.version,2);assert.ok(initial.explored.length>0&&initial.explored.length<mineBoard.floors.size);assert.ok(initial.explored.every(k=>mineBoard.floors.has(k)));await check('#explored',Math.round(100*initial.explored.length/mineBoard.floors.size)+'%');
 assert.equal(await page.locator('#cave').isVisible(),true);
 if(await page.locator('#full').isVisible()){await page.locator('#full').click();await page.waitForFunction(()=>document.fullscreenElement?.id==='mine');}
 assert.ok(await page.locator('#cave').evaluate(c=>c.width>=Math.round(c.clientWidth*devicePixelRatio)-1&&c.height>=Math.round(c.clientHeight*devicePixelRatio)-1));await page.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('mine-materials.webp')&&e.decodedBodySize>0));await page.screenshot({path:'mine-fog.png'});
 await page.locator('#guide').click();assert.equal(await page.locator('#guide').getAttribute('aria-pressed'),'true');assert.equal((await local()).explored.length,initial.explored.length);
 await page.screenshot({path:'mine-desktop.png'});
 const walk=async target=>{
   let state=await local(),route=mineGen.path(mineBoard,state,target);
   for(let i=1;i<route.length;i++){let a=route[i-1],b=route[i];const d=mineGen.DIRS.findIndex(([dx,dy])=>b.x-a.x===dx&&b.y-a.y===dy);
     await page.keyboard.press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][d]);
     await page.waitForFunction(({x,y})=>{const p=JSON.parse(localStorage.getItem('ttc-mine-adventure-v1'));return p.x===x&&p.y===y},b,{timeout:3000});
     if(await page.locator('#challenge').isVisible())break;
   }
 };
 const challenge=page.frameLocator('#challenge-frame');
 const solve=async (id,wrong=false)=>{
   const q=items.find(e=>e.q.id===id).q;
   await challenge.locator('.tqc-qtext').waitFor({timeout:12000});
   assert.equal(await challenge.locator('.tqc-qtext').innerText(),q.question);
   assert.equal(await challenge.locator('#qtot').innerText(),'1');
   await challenge.locator('.tqc-option').nth(wrong?(q.correct+1)%q.options.length:q.correct).click();
   await challenge.locator('.tqc-submit').click();
   await challenge.locator('#tqc-fb').waitFor();
   assert.ok((await challenge.locator('#tqc-fb').innerText()).includes(wrong?'Not quite':'Correct'));
 };
 const resourceOrder=[];
 for(let i=0;i<3;i++){
   let current=await local();
   let target=mineBoard.resources.filter(r=>!resourceOrder.includes(r.id)).map(r=>({r,path:mineGen.path(mineBoard,current,r)})).sort((a,b)=>a.path.length-b.path.length)[0].r;
   await walk(target);await page.locator('#challenge').waitFor();
   let state=await local(),actual=mineBoard.resources.find(r=>r.x===state.x&&r.y===state.y);
   assert.ok(actual&&!resourceOrder.includes(actual.id));
   if(i===0){await solve(actual.id,true);await check('#collected','0 / 3');await check('#first-score','0 / 1');
     await challenge.locator('.tqc-next').click();
     await challenge.locator('.tqc-qcard').waitFor();await challenge.locator('.tqc-submit').waitFor();
   }
   await solve(actual.id);await check('#collected',(i+1)+' / 3');
   if(i===0){await page.screenshot({path:'mine-crystal.png'});assert.equal((await local()).first[actual.id],false);}
   await challenge.locator('.tqc-next').click();await page.locator('#challenge').waitFor({state:'hidden'});
   resourceOrder.push(actual.id);
   if(i===0){assert.ok((await local()).explored.length>initial.explored.length);await page.screenshot({path:'mine-cavern.png'});}
   if(await page.locator('#full').isVisible())assert.equal(await page.evaluate(()=>document.fullscreenElement?.id),'mine');
 }
 await check('#first-score','2 / 3');await walk(mineBoard.exit);await page.locator('#finish').waitFor();await check('#finish-title','Mine completed!');
 assert.equal((await local()).completed,true);
 await page.locator('#finish-close').click();if(await page.evaluate(()=>!!document.fullscreenElement))await page.locator('#full').click();
 const finishedSave=await local();assert.ok(finishedSave.explored.length>initial.explored.length);
 await page.reload({waitUntil:'domcontentloaded'});await check('#collected','3 / 3');await check('#first-score','2 / 3');assert.equal((await local()).explored.length,finishedSave.explored.length);
 // Version-one saved expeditions preserve answers, position and completion; fog starts at current sight.
 await page.evaluate(()=>{const old=JSON.parse(localStorage.getItem('ttc-mine-adventure-v1'));old.version=1;delete old.explored;localStorage.setItem('ttc-mine-adventure-v1',JSON.stringify(old));});await page.reload({waitUntil:'domcontentloaded'});await check('#collected','3 / 3');let migrated=await local();assert.equal(migrated.version,2);assert.equal(migrated.completed,true);assert.deepEqual(migrated.first,finishedSave.first);assert.equal(migrated.x,finishedSave.x);assert.ok(migrated.explored.length>0);
 // Narrow-screen actual browser layout and touch movement controls.
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:390,height:760});await page.goto(base+'/quiz/adventure/?seed=qa-mobile',{waitUntil:'domcontentloaded'});
 await page.locator('#seed-label').waitFor({state:'attached'});assert.equal(await page.locator('#seed-label').textContent(),'qa-mobile');assert.equal(await page.locator('#cave').isVisible(),true);
 assert.ok(await page.locator('.dpad button').count()===4);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.ok(await page.locator('#cave').evaluate(c=>c.width>=c.clientWidth));assert.ok(await page.locator('#explored').isVisible());
 const mobileBoard=mineGen.generate('qa-mobile'),mp=mobileBoard.start;
 const md=mineGen.DIRS.findIndex(([dx,dy])=>mobileBoard.floors.has(mineGen.key(mp.x+dx,mp.y+dy)));
 assert.ok(md>=0);await page.locator('.dpad button[data-dir="'+md+'"]').click();
 await page.waitForFunction(({x,y})=>{const s=JSON.parse(localStorage.getItem('ttc-mine-adventure-v1'));return s.x===x&&s.y===y},{x:mp.x+mineGen.DIRS[md][0],y:mp.y+mineGen.DIRS[md][1]});
 await page.screenshot({path:'mine-mobile.png'});

 // Tablet portrait and landscape touch contexts: a tap on the isometric floor,
 // then held-direction equivalent touch taps and the embedded question controls.
 for(const [width,height] of [[768,1024],[1024,768]]){
   const tablet=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,hasTouch:true});
   try{
     await tablet.emulateMedia({reducedMotion:'reduce'});
     const tabletSeed='mine2-live-29',tb=mineGen.generate(tabletSeed),p=tb.start,target=tb.resources.find(r=>r.id==='cs-q111');
     await tablet.goto(base+'/quiz/adventure/?seed='+tabletSeed,{waitUntil:'domcontentloaded'});
     const saveTablet=()=>tablet.evaluate(()=>JSON.parse(localStorage.getItem('ttc-mine-adventure-v1')));
     await tablet.locator('#explored').waitFor();await tablet.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('mine-materials.webp')&&e.decodedBodySize>0));
     assert.ok(await tablet.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));for(const selector of ['#full','#guide','#interact','.dpad button'])for(const el of await tablet.locator(selector).all()){const b=await el.boundingBox();assert.ok(b&&b.x>=0&&b.y>=0&&b.x+b.width<=width+1&&b.y+b.height<=height+1,selector+' outside tablet '+width);}
     const canvas=tablet.locator('#cave');assert.ok(await canvas.evaluate(c=>c.width>=c.clientWidth*2-1&&c.height>=c.clientHeight*2-1));
     const r=await canvas.boundingBox(),route=mineGen.path(tb,p,target);assert.ok(route.length>3);
     const a=route[1],dx=a.x-p.x,dy=a.y-p.y;const logicalWidth=Math.round(r.width/2),logicalHeight=Math.round(r.height/2);
     // Actual pointer projection (46×24 tile); reduced motion makes camera fixed
     // at player centre before the first move.
     await tablet.touchscreen.tap(r.x+r.width/2+(dx-dy)*23*r.width/logicalWidth,r.y+r.height*.49+(dx+dy)*12*r.height/logicalHeight);
     await tablet.waitForFunction(({x,y})=>{const s=JSON.parse(localStorage.getItem('ttc-mine-adventure-v1'));return s?.x===x&&s?.y===y},a,{timeout:4000});
     await tablet.screenshot({path:'mine-tablet-'+width+'.png'});
     for(let i=2;i<route.length;i++){const a=route[i-1],b=route[i],d=mineGen.DIRS.findIndex(([dx,dy])=>b.x-a.x===dx&&b.y-a.y===dy);await tablet.locator('.dpad button[data-dir="'+d+'"]').tap();await tablet.waitForFunction(({x,y})=>{const s=JSON.parse(localStorage.getItem('ttc-mine-adventure-v1'));return s.x===x&&s.y===y},b,{timeout:4000});}
     await tablet.locator('#challenge').waitFor();const frame=tablet.frameLocator('#challenge-frame');await frame.locator('.tqc-qtext').waitFor({timeout:12000});assert.equal(await frame.locator('.tqc-qtext').innerText(),items.find(e=>e.q.id===target.id).q.question);
     assert.ok(await tablet.evaluate(()=>{let f=document.querySelector('#challenge-frame'),d=f.contentDocument,win=f.contentWindow;return d.documentElement.scrollWidth<=win.innerWidth+1&&d.documentElement.scrollHeight>=win.innerHeight-1}));
     await frame.locator('.tqc-option').nth(0).tap();
     await frame.locator('.tqc-submit').scrollIntoViewIfNeeded();
     await tablet.screenshot({path:'mine-tablet-question-'+width+'.png'});
     await frame.locator('.tqc-submit').tap();await frame.locator('#tqc-fb').waitFor();assert.ok((await frame.locator('#tqc-fb').innerText()).includes('Correct'));
     await frame.locator('.tqc-next').tap();await tablet.locator('#challenge').waitFor({state:'hidden'});assert.ok((await saveTablet()).collected.includes(target.id));
   }finally{await tablet.close();}
 }
 console.log('MINE_TABLET_QA: 768×1024 and 1024×768 DPR2 touchscreen, actual canvas tap and dpad touch movement, no horizontal overflow, all controls in viewport, embedded question scroll and correct collection.');
 await open('?module=m11&activity=practice&level=core&count=3&embed=1&adventure=1&qid=w8-q1&attempt=bad-token-12345');await check('#tqc-root','must be opened from the Mine Adventure');
 console.log('MINE_QA: 1000 connected deterministic seeds and wall-blocked fog; genuine native-resolution rendering, exploration save/reload/v1 migration, guide and reduced-motion narrow display; real keyboard routes, incorrect/retry and three actual module question submissions, fullscreen return, exit and local persistence, narrow layout, direct-embed rejection.');
 console.log('MODULE_QA: '+tests+' deterministic cases; live Chromium quiz navigation, 12 modules, assignment completion, thin pool, empty extension, checkpoint, legacy week/topic and revised ordinary-tap counter verified.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
