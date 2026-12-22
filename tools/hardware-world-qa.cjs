const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),root=path.resolve(__dirname,'..');
const M=require('../assets/quiz/hardware-world/model.js'),manifest=JSON.parse(fs.readFileSync(path.join(root,'assets/quiz/hardware-world/architecture-v2.21.json'),'utf8')),data=M.validate(manifest),B=require('../assets/quiz/hardware-world/question-bank.js'),bank=B.create(JSON.parse(fs.readFileSync(path.join(root,'assets/quiz/questions.json'),'utf8')),JSON.parse(fs.readFileSync(path.join(root,'assets/quiz/topic-questions.json'),'utf8'))),pixelQuestion=bank.get(B.IDS.pixel,'led-grid');
// Every assessed question uses one canonical record and the shared grader.
const canonicalWeekly=JSON.parse(fs.readFileSync(path.join(root,'assets/quiz/questions.json'),'utf8')),canonicalExtra=JSON.parse(fs.readFileSync(path.join(root,'assets/quiz/topic-questions.json'),'utf8')),topicIndex=JSON.parse(fs.readFileSync(path.join(root,'assets/quiz/topic-index.json'),'utf8')),moduleIndex=JSON.parse(fs.readFileSync(path.join(root,'assets/quiz/module-index.json'),'utf8'));
const sourceFiles=['assets/quiz/hardware-world/play-model.js','assets/quiz/hardware-world/play.js','assets/quiz/hardware-world/processor-model.js','assets/quiz/hardware-world/processor.js','assets/quiz/hardware-world/model.js','assets/quiz/hardware-world/world.js','quiz/hardware-world/play/index.html','quiz/hardware-world/processor/index.html','quiz/hardware-world/index.html'].map(p=>fs.readFileSync(path.join(root,p),'utf8'));
let original=new Map([...Object.values(canonicalWeekly.weeks).flatMap(w=>w.questions),...canonicalExtra.questions].map(q=>[q.id,q]));
for(const [key,id] of Object.entries(B.IDS)){let type=key==='assembly'?'order':key==='pixel'?'led-grid':'multiple-choice',q=bank.get(id,type);assert.deepEqual(q,original.get(id));assert.ok(topicIndex.questions[id]&&moduleIndex.questions[id]);for(const f of sourceFiles){assert.ok(!f.includes(q.question),id+' question copied outside canonical bank');assert.ok(!f.includes(q.explanation),id+' explanation copied outside canonical bank');}if(type==='multiple-choice')q.options.forEach((_,i)=>assert.equal(B.grade(q,i),i===q.correct));}
assert.ok(sourceFiles.every(s=>!(/\bcorrect\s*:\s*\d|\bcorrectOrder\s*:/.test(s))),'inline quiz answer key found');
console.log('HARDWARE_CANONICAL_QUIZ: seven bank IDs, exact original records and metadata, no copied stems/explanations or inline answer keys.');
assert.equal(data.components.length,143);assert.equal(data.pins.length,19);
const expectedSequence=source=>[
 {type:'source',id:source},{type:'edge',id:source==='board.usb'?'p.usb':'p.bat'},{type:'edge',id:'p.reg'},{type:'edge',id:'p.target'},{type:'edge',id:'p.if'},
 {type:'edge',id:'d.usb'},{type:'edge',id:'d.swd'},{type:'enter'},{type:'edge',id:'d.bus_flash'},
 {type:'edge',id:'d.bus_ram'},{type:'reboot'},{type:'button',id:'board.button_a'},
 {type:'edge',id:'c.a'},{type:'edge',id:'functional.gpio'},{type:'edge',id:'d.cpu_bus'},{type:'pixel',id:pixelQuestion.lit[0]},
 {type:'edge',id:'d.cpu_bus'},{type:'edge',id:'functional.gpio'},{type:'edge',id:'d.display'}];
let checked=0;
for(let source of ['board.usb','board.battery'])for(let reversed of [false,true]){
 let seq=expectedSequence(source);if(reversed){[seq[3],seq[4]]=[seq[4],seq[3]]}let state=M.initial();
 for(let action of seq){const m=M.mission(state),options=M.options(data,state);
 if(m.pixel){for(let i=0;i<25;i++){let changed=M.step(data,state,{type:'pixel',id:i},pixelQuestion);assert.equal(changed.bad,!B.grade(pixelQuestion,[i]));checked++}}
 else{assert.ok(options.some(o=>o.type===action.type&&o.id===action.id),JSON.stringify({m,action,options}));if(m.from)for(let alt of options){let result=M.step(data,state,alt,pixelQuestion);assert.equal(result.bad,!m.expected.includes(alt.id));if(result.bad){assert.equal(result.stage,state.stage);assert.equal(result.phase,state.phase);assert.deepEqual(result.activeEdges,state.activeEdges)}checked++;}}
 state=M.step(data,state,action,pixelQuestion);assert.equal(state.bad,false,JSON.stringify({action,state}));checked++;
 }
 assert.ok(state.completed&&state.power&&state.programmed&&state.ramChecked&&state.button);assert.equal(state.lit,pixelQuestion.lit[0]);assert.equal(state.powerBranches.length,2);assert.ok(state.activeEdges.includes('d.usb')&&state.activeEdges.includes('d.swd')&&state.activeEdges.includes('d.display'));assert.equal(M.step(data,state,{type:'restart'},pixelQuestion).completed,false);
}
console.log('HARDWARE_MODEL_QA:',checked,'assertions across both sources, both branch orders, every available distractor and every LED prediction.');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))throw Error('Invalid path');if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f));}catch{res.statusCode=404;res.end('Not found')}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{browser=await chromium.launch({headless:true});const origin='http://127.0.0.1:'+server.address().port;
 for(const [width,height,touch] of [[1440,900,false],[390,844,true],[360,640,true],[768,1024,true],[1024,768,true]]){
 let page=await browser.newPage({viewport:{width,height},hasTouch:touch,deviceScaleFactor:touch?2:1});let faults=[];page.on('pageerror',e=>faults.push(e.message));await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(origin+'/quiz/hardware-world/',{waitUntil:'domcontentloaded'});await page.locator('#objective').filter({hasText:'Bring the micro:bit to life'}).waitFor();
 assert.equal(await page.locator('#scene [data-node]').count()>5,true);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'horizontal overflow '+width);
 const activate=async loc=>{await loc.scrollIntoViewIfNeeded();touch?await loc.tap():await loc.click()};
 const screenshots=width===1440||width===390||width===768||width===1024;const startUsb=page.locator('[data-action-id="board.usb"]'),startBattery=page.locator('[data-action-id="board.battery"]');for(const b of [startUsb,startBattery]){const r=await b.boundingBox();assert.ok(r&&r.y>=0&&r.y+r.height<=height&&r.height>=44,'first action below fold '+width);}const mapBox=await page.locator('#map').boundingBox();assert.ok(mapBox&&mapBox.y<height,'map not visible on initial viewport '+width);assert.equal(await page.locator('#map-options').isVisible(),false);assert.equal(await page.locator('#legend').isVisible(),false);if(screenshots||width===360)await page.screenshot({path:'hardware-first-screen-'+width+'.png'});
 await page.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('material-pcb.webp')&&e.decodedBodySize>0));if(screenshots)await page.screenshot({path:'hardware-board-'+width+'.png',fullPage:true});
 // Free inspection preserves mission and all independent views.
 await activate(page.locator('#inspect-tab'));assert.equal(await page.locator('#node-list option').count(),data.nodes.length);await activate(page.locator('#inspect details summary'));await page.getByRole('searchbox',{name:'Filter component register'}).fill('U2');assert.ok((await page.locator('#register').innerText()).includes('U2'));await activate(page.locator('#inspect details summary'));
 await page.locator('#node-filter').fill('ram');assert.ok(await page.locator('#node-list option').count()>0);await activate(page.locator('#mission-tab'));await activate(page.locator('#map-tools'));assert.equal(await page.locator('#map-options').isVisible(),true);
 await activate(page.locator('[data-view="front"]'));assert.equal(await page.locator('#scene [data-node="board.button_a"]').count(),1);
 await activate(page.locator('#plus'));assert.equal(await page.locator('#pan-controls').isVisible(),true);await activate(page.locator('[data-pan="left"]'));await activate(page.locator('#reset-view'));
 await activate(page.locator('[data-view="rear"]'));assert.equal(await page.locator('#scene [data-node="board.target"]').count(),1);await activate(page.locator('#map-tools'));assert.equal(await page.locator('#map-options').isVisible(),false);await activate(page.locator('#scene [data-node="board.reset"]'));assert.ok((await page.locator('#objective').innerText()).includes('Bring the micro:bit'));assert.equal(await page.locator('#inspect').isVisible(),false);assert.ok((await page.locator('#map-hint').innerText()).includes('not needed'));
 const seq=expectedSequence(width===390?'board.battery':'board.usb');
 for(let i=0;i<seq.length;i++){let a=seq[i];
 if(i===5&&seq[0].id==='board.usb'){
  await activate(page.locator('[data-action-id="p.usb"]'));assert.ok((await page.locator('#feedback').innerText()).includes('power'));assert.equal(await page.locator('#feedback').getAttribute('class'),'feedback bad');
 }
 if(i===0){const hotspot=page.locator('#scene [data-node="'+a.id+'"]');assert.ok(await hotspot.count()===1);if(width===1440){const first=page.locator('[data-action-id="'+a.id+'"]');await first.focus();await page.keyboard.press('Enter');}else await activate(hotspot);}
 else if(i===1&&width===1440){await page.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('material-deck.webp')&&e.decodedBodySize>0));await activate(page.locator('#scene [data-node="board.powerpath"]'));}
 else if(a.type==='pixel'){assert.equal(await page.locator('#mission-actions').getAttribute('data-question-id'),pixelQuestion.id);assert.equal(await page.locator('#instruction').innerText(),pixelQuestion.question);assert.equal(await page.locator('#mission-actions pre').innerText(),pixelQuestion.code);await activate(page.locator('[data-pixel="'+[...Array(25).keys()].find(i=>!pixelQuestion.lit.includes(i))+'"]'));assert.ok((await page.locator('#feedback').innerText()).includes(pixelQuestion.hint));await activate(page.locator('[data-pixel="'+pixelQuestion.lit[0]+'"]'));assert.ok((await page.locator('#feedback').innerText()).includes(pixelQuestion.explanation));}
 else{const id=a.id||a.type,loc=page.locator('[data-action-id="'+id+'"]');await loc.waitFor();let box=await loc.boundingBox();assert.ok(box.height>=44,'touch target '+id);if(width===1440){await loc.focus();await page.keyboard.press('Enter');}else await activate(loc);}
 if(i===2){await page.locator('.signal-receipt').filter({hasText:'POWER LINK VERIFIED'}).waitFor();assert.ok((await page.locator('.signal-receipt').innerText()).includes('REGULATOR'));}if(screenshots&&i===5)await page.screenshot({path:'hardware-network-'+width+'.png',fullPage:true});if(screenshots&&i===11)await page.screenshot({path:'hardware-input-'+width+'.png',fullPage:true});
 if(screenshots&&i===8)await page.screenshot({path:'hardware-chip-'+width+'.png',fullPage:true});
 if(i===8&&width===390){await page.setViewportSize({width:844,height:390});await page.waitForTimeout(150);assert.ok((await page.locator('#objective').innerText()).includes('changing score'));await page.setViewportSize({width,height});}
 if(i===9){await page.reload({waitUntil:'domcontentloaded'});await page.locator('#objective').filter({hasText:'Test a power cycle'}).waitFor();}
 }
 await page.locator('#objective').filter({hasText:'Expedition complete'}).waitFor();assert.ok((await page.locator('#telemetry').innerText()).includes('1 LIT'));assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 if(screenshots)await page.screenshot({path:'hardware-complete-'+width+'.png',fullPage:true});
 // Keyboard-activatable map stations are present; all interactive route choices are visible or scroll-reachable.
 if(!touch){await activate(page.locator('#inspect-tab'));await page.locator('#node-filter').fill('antenna');assert.ok(await page.locator('#node-list option').count()>=1);await page.locator('#mission-tab').focus();await page.keyboard.press('Enter');await page.locator('#objective').filter({hasText:'Expedition complete'}).waitFor();}
 await activate(page.locator('[data-action-id="restart"]'));await page.locator('#objective').filter({hasText:'Bring the micro:bit to life'}).waitFor();assert.ok((await page.locator('#telemetry').innerText()).includes('OFF'));await page.reload({waitUntil:'domcontentloaded'});await page.locator('#objective').filter({hasText:'Bring the micro:bit to life'}).waitFor();assert.deepEqual(faults,[]);await page.close();console.log('HARDWARE_BROWSER_QA:',width,height,touch?'touch':'desktop','completed, inspect, pan, resize/reload, incorrect routes and pixel, no horizontal overflow');
 }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});
