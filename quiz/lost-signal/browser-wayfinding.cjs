const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const root=path.resolve(__dirname,'../..');
const out=path.join(root,'wayfinding-browser-screenshots');
fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, '');
 let file=path.resolve(root,rel);
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
 try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(404).end()}
});
// Real player panels, not a direct engine call. The synthetic save only unlocks the
// wing and positions the player on the adjacent walkable tile.
async function checkNewMath(page,key,chapter,width,height){
 const dlg=page.locator('#dialog'),btn=name=>page.getByRole('button',{name,exact:true});
 for(const [id,wing,y,label] of [['mathTriangle','store',9,'CONNECTION TRIANGLE'],['mathSymbols','archive',23,'SYMBOL DECODER']]){
  await page.evaluate(({key,wing,y})=>{let s=JSON.parse(localStorage.getItem(key));Object.assign(s,{x:52,y:y-1,source:'usb',intro:true,io:true,[wing+'Conduit']:true,[wing+'Logic']:true,[wing+'Bot']:true,[wing+'Visited']:true});localStorage.setItem(key,JSON.stringify(s))},{key,wing,y});
  await page.reload();await btn('Maths challenge').click({timeout:30000});await page.getByRole('heading',{name:label,exact:true}).waitFor();
  const r=await dlg.evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,rect:e.getBoundingClientRect().toJSON()}));assert(r.scroll<=r.w+2&&r.rect.left>=0&&r.rect.right<=width+1&&r.rect.top>=0&&r.rect.bottom<=height+1,JSON.stringify(r));
  const blanks=page.locator('.math-cell.blank');assert((await blanks.count())>=2);for(let b of await blanks.all())assert((await b.boundingBox()).height>=44);
  const record=()=>page.evaluate(({key,id})=>JSON.parse(localStorage.getItem(key)).math[id],{key,id});
  const a=await record(),sig=JSON.parse(a.seen.at(-1));assert(!a.won);
  let answer;
  if(id==='mathTriangle'){
   let [,op,cs,ls]=sig,pairs=[[0,1],[1,2],[2,0]],missing=cs.indexOf(null),support=pairs.findIndex((p,i)=>p.includes(missing)&&ls[i]!==null),other=pairs[support].find(x=>x!==missing);
   cs[missing]=op==='multiply'?ls[support]/cs[other]:ls[support]-cs[other];
   answer=[cs[missing],...pairs.flatMap(([a,b],i)=>ls[i]===null?[op==='multiply'?cs[a]*cs[b]:cs[a]+cs[b]]:[])];
  }else{
   let eq=sig[1].map(e=>Number(e.split('=')[1])),a=eq[0]/2,b=eq[1]-a;
   answer=eq.length===2?[a,b]:[a,b,(eq[2]-b)/(chapter===3?2:1)];
  }
  assert.equal(answer.length,await blanks.count());
  await dlg.evaluate(e=>e.scrollTop=0);await page.screenshot({path:path.join(out,chapter+'-'+width+'x'+height+'-'+id+'.png')});
  const keypad=page.locator('.math-keypad');
  async function fill(values){for(let i=0;i<values.length;i++){for(let digit of String(values[i]))await keypad.getByRole('button',{name:digit,exact:true}).click();if(i<values.length-1)await keypad.getByRole('button',{name:'Next',exact:true}).click()}}
  await fill(answer.map((v,i)=>i===0?v+1:v));await btn('Check puzzle').click();assert(!(await record()).won);
  await btn('Clear all').click();await fill(answer);await btn('Check puzzle').click();assert((await record()).won);
  await btn('Return to world').click();await dlg.waitFor({state:'hidden'});
  // Reopen same station and verify fresh layout, including saved first completion.
  await btn('Maths challenge').click();await page.getByRole('heading',{name:label,exact:true}).waitFor();
  const b=await record();assert(b.won&&b.seen.length===a.seen.length+1&&b.seen.at(-1)!==a.seen.at(-1));await btn('Return to world').click();
 }
 console.log('PASS chapter',chapter,width+'x'+height,'new arithmetic triangle and symbols, wrong/valid input, no overflow, one-time rewards, fresh replay');
}
// Shared optional stations: normal game controls, a legacy save without the
// new keys, no health penalty, one reward, and a new puzzle upon reopening.
async function checkGems(page,key,chapter,width,height){
 const dlg=page.locator('#dialog'),btn=name=>page.getByRole('button',{name,exact:true}),state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 await btn('Journal').click();await page.getByRole('heading',{name:'FIELD JOURNAL',exact:true}).waitFor();
 const before=await page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));Object.assign(s,{x:39,y:6,intro:true,io:true,source:'usb',storeConduit:true,storeVisited:true});delete s.math.mathGems;localStorage.setItem(k,JSON.stringify(s));return JSON.stringify(s.math)},key);
 await page.reload();await page.waitForFunction(()=>document.querySelector('#action').dataset.targetId==='mathGems');
 const xp=async()=>Number((await page.locator('#status').innerText()).match(/\d+/)[0]);let initial=await xp(),energy=(await state()).cells;
 await btn('Maths challenge').click();await page.getByRole('heading',{name:'HIDDEN GEMS',exact:true}).waitFor();
 let d=await dlg.evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,r:e.getBoundingClientRect().toJSON()}));assert(d.scroll<=d.w+2&&d.r.left>=0&&d.r.right<=width+1&&d.r.top>=0&&d.r.bottom<=height+1,JSON.stringify(d));
 const first=(await state()).math.mathGems,sig=JSON.parse(first.seen[0]),[kind,n,total,clues]=sig,map=new Map(clues);
 assert.equal(kind,'mathsmines');assert.equal(n,5);assert.equal(total,chapter===1?4:chapter===2?6:8);
 const all=Array.from({length:25},(_,i)=>Math.floor(i/5)+':'+(i%5)),free=all.filter(k=>!map.has(k));
 const near=(a,b)=>{const [r,c]=a.split(':').map(Number),[x,y]=b.split(':').map(Number);return a!==b&&Math.abs(r-x)<=1&&Math.abs(c-y)<=1};
 // Independent enumeration of every combination of the specified gem count.
 const solutions=[];function solve(i,p){if(p.length===total){if(clues.every(([k,n])=>p.filter(g=>near(k,g)).length===n))solutions.push(p);return}if(free.length-i<total-p.length)return;for(let j=i;j<free.length;j++)solve(j+1,[...p,free[j]])}solve(0,[]);assert.equal(solutions.length,1);assert(free.length-total>=(chapter===1?3:chapter===2?5:6));
 const solution=solutions[0],cell=k=>page.locator('.gem-cell').nth(all.indexOf(k));
 assert.equal(await page.locator('.gem-cell').count(),25);for(const b of await page.locator('.gem-cell,.gem-modes button').all()){let r=await b.boundingBox();assert(r.height>=44&&r.width>=44)}
 let sensor=clues[0][0];await cell(sensor).click();assert.equal(await page.locator('.gem-cell.neighbour').count(),all.filter(k=>near(k,sensor)).length);
 assert.match(await page.locator('.gem-clue-help').innerText(),/0 crystals currently marked/);
 await btn('Hint').click();assert.match(await page.locator('#feedback').innerText(),/highlighted sensor|Compare the total/);assert.equal(await page.locator('.gem-cell.gem,.gem-cell.empty').count(),0);
 // Exercise the guaranteed hidden empty space and undo.
 await btn('× Empty').click();let bad=free.find(k=>!solution.includes(k)),markTarget=bad;assert(bad!==undefined);await cell(markTarget).click();assert.match(await cell(markTarget).getAttribute('aria-label'),/empty$/);await btn('Undo').click();assert.match(await cell(markTarget).getAttribute('aria-label'),/unknown$/);
 await btn('◆ Crystal').click();await cell(solution[0]).click();assert.match(await cell(solution[0]).getAttribute('aria-label'),/crystal$/);
 await btn('· Clear').click();await cell(solution[0]).click();assert.match(await cell(solution[0]).getAttribute('aria-label'),/unknown$/);
 await btn('Undo').click();assert.match(await cell(solution[0]).getAttribute('aria-label'),/crystal$/);
 await btn('◆ Crystal').click();await cell(solution[0]).click();if(bad!==undefined)await cell(bad).click();for(let k of solution.slice(1))await cell(k).click();
 await btn('Check puzzle').click();assert(!(await state()).math.mathGems.won);assert.equal(await xp(),initial);assert.match(await page.locator('#feedback').innerText(),/disagree/);
 if(bad!==undefined)await cell(bad).click();await cell(solution[0]).click();assert.equal(await page.locator('#feedback').innerText(),'');await dlg.evaluate(e=>e.scrollTop=0);
 await page.screenshot({path:path.join(out,chapter+'-'+width+'x'+height+'-hidden-gems.png')});
 await btn('Check puzzle').click();assert((await state()).math.mathGems.won);assert.equal(await xp(),initial+25);assert.equal((await state()).cells,energy);
 await btn('Return to world').click();await btn('Maths challenge').click();let second=(await state()).math.mathGems;assert(second.won&&second.seen.length===2&&second.seen[0]!==second.seen[1]);await btn('Return to world').click();assert.equal(await xp(),initial+25);
 assert.deepEqual(Object.fromEntries(Object.entries((await state()).math).filter(([k])=>k!=='mathGems')),JSON.parse(before));
 await page.reload();await page.waitForFunction(()=>document.querySelector('#action').dataset.targetId==='mathGems');assert((await state()).math.mathGems.won);
 console.log('PASS Hidden Gems',chapter,width,height,'independent unique solution, clue neighbours, modes, undo, wrong/correct, 44px, replay, XP and save');
}

async function checkDiamonds(page,key,chapter,width,height){
 const dlg=page.locator('#dialog'),btn=name=>page.getByRole('button',{name,exact:true}),state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 await btn('Journal').click();await page.getByRole('heading',{name:'FIELD JOURNAL',exact:true}).waitFor();
 await page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));Object.assign(s,{x:39,y:20,intro:true,io:true,source:'usb',archiveConduit:true,archiveVisited:true});delete s.math.mathDiamonds;localStorage.setItem(k,JSON.stringify(s))},key);
 await page.reload();await page.waitForFunction(()=>document.querySelector('#action').dataset.targetId==='mathDiamonds');
 const xp=async()=>Number((await page.locator('#status').innerText()).match(/\d+/)[0]);
 let initial=await xp(),cells=(await state()).cells;
 await btn('Maths challenge').click();await page.getByRole('heading',{name:'NUMBER CONNECTIONS',exact:true}).waitFor();
 let d=await dlg.evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,r:e.getBoundingClientRect().toJSON()}));assert(d.scroll<=d.w+2&&d.r.left>=0&&d.r.right<=width+1&&d.r.top>=0&&d.r.bottom<=height+1,JSON.stringify(d));
 assert.equal(await page.locator('.math-diamond:visible').count(),1);
 let first=(await state()).math.mathDiamonds,sig=JSON.parse(first.seen[0]);assert(!first.won);assert.equal(sig[1].length,3);
 const solution=sig[1].flatMap(rec=>{for(let a=20;a>=1;a--)for(let b=1;b<=20;b++){let full=[a*b,a,b,a+b];if(rec.every((v,i)=>v===null||v===full[i]))return full.filter((_,i)=>rec[i]===null)}throw Error('no solution')});
 let keypad=page.locator('.math-keypad');
 for(let b of await page.locator('.math-diamond-nav button,.math-keypad button,.math-diamond:visible .blank').all()){let box=await b.boundingBox();assert(box.height>=44&&box.width>=44)}
 await dlg.evaluate(e=>e.scrollTop=0);await page.screenshot({path:path.join(out,chapter+'-'+width+'x'+height+'-number-connections.png')});
 await btn('Record 3').click();assert.equal(await btn('Record 3').getAttribute('aria-pressed'),'true');await btn('Record 1').click();
 async function fill(a){for(let [i,v] of a.entries()){for(let n of String(v))await keypad.getByRole('button',{name:n,exact:true}).click();if(i<a.length-1)await keypad.getByRole('button',{name:'Next',exact:true}).click()}}
 await fill(solution.map((v,i)=>i===0?v+1:v));await btn('Check puzzle').click();assert(!(await state()).math.mathDiamonds.won);assert.equal(await xp(),initial);
 await btn('Clear all').click();await fill(solution);await btn('Check puzzle').click();assert((await state()).math.mathDiamonds.won);assert.equal(await xp(),initial+25);assert.equal((await state()).cells,cells);
 await btn('Return to world').click();await btn('Maths challenge').click();let second=(await state()).math.mathDiamonds;assert(second.won&&second.seen.length===2&&second.seen[0]!==second.seen[1]);await btn('Return to world').click();assert.equal(await xp(),initial+25);
 await page.reload();await page.waitForFunction(()=>document.querySelector('#action').dataset.targetId==='mathDiamonds');assert((await state()).math.mathDiamonds.won);
 console.log('PASS Number Connections',chapter,width,height,'three records, both valid factor orders, 44px controls, wrong/correct, one reward, fresh replay and persistence');
}

async function checkSharedMath(page,key,chapter,width,height){
 const dlg=page.locator('#dialog'),btn=name=>page.getByRole('button',{name,exact:true});
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const xp=async()=>Number((await page.locator('#status').innerText()).match(/\d+/)[0]);
 async function place(y,wing){
  await page.evaluate(({key,y,wing})=>{let s=JSON.parse(localStorage.getItem(key));Object.assign(s,{x:36,y,source:s.source||'usb',intro:true,io:true,[wing+'Conduit']:true,[wing+'Visited']:true});localStorage.setItem(key,JSON.stringify(s))},{key,y,wing});
  await page.reload();await btn('Maths challenge').waitFor({timeout:30000});
 }
 async function screen(label,id){
  await page.getByRole('heading',{name:label,exact:true}).waitFor();
  const d=await dlg.evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,r:e.getBoundingClientRect().toJSON()}));
  assert(d.scroll<=d.w+2&&d.r.left>=0&&d.r.right<=width+1&&d.r.top>=0&&d.r.bottom<=height+1,JSON.stringify(d));
  await dlg.evaluate(e=>e.scrollTop=0);await page.screenshot({path:path.join(out,chapter+'-'+width+'x'+height+'-'+id+'.png')});
  for(const b of await page.locator('.math-keypad button').all())assert((await b.boundingBox()).height>=44)
 }
 // Synthetic legacy save is an earlier normal campaign with only old maths keys.
 const before=await page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));delete s.math.mathCalculator;delete s.math.mathOperations;localStorage.setItem(k,JSON.stringify(s));return JSON.stringify(s.math)},key);
 await place(4,'store');let initialXP=await xp(),initialCells=(await state()).cells;
 const checkTarget=async(id,label)=>{
  const action=page.locator('#action');
  assert.equal(await action.getAttribute('data-target-id'),id);
  assert.equal(await action.getAttribute('aria-labelledby'),'action-text');
  assert.equal(await action.getAttribute('aria-describedby'),'action-target');
  assert.equal(await page.locator('#action-target').innerText(),label);
  assert.equal(await page.locator('#action-target').isVisible(),true);
  const r=await action.boundingBox();assert(r.height>=44&&r.x>=0&&r.x+r.width<=width+1&&r.y>=0&&r.y+r.height<=height+1,JSON.stringify(r));
  await page.screenshot({path:path.join(out,chapter+'-'+width+'x'+height+'-nearby-'+id+'.png')});
 };
 await checkTarget('mathCalculator','BROKEN CALCULATOR');
 assert.deepEqual(Object.fromEntries(Object.entries((await state()).math).filter(([k])=>!['mathCalculator','mathOperations'].includes(k))),JSON.parse(before));
 await btn('Maths challenge').click();await screen('BROKEN CALCULATOR','shared-calc');
 assert.equal(await page.locator('#action').isDisabled(),true);
 assert.equal(await page.locator('#action-target').isVisible(),false);
 let first=(await state()).math.mathCalculator,sig=JSON.parse(first.seen.at(-1)),digits=sig[1].filter(k=>/^\d$/.test(k)),ops=sig[1].filter(k=>k==='+'||k==='×');
 function solve(target){for(let op of ops){for(let n=2;n<=8;n++){let result=null;function visit(arr,v){if(result)return;if(arr.length===n){if(v===target)result=arr.join(op);return}for(let d of digits){let next=arr.length?(op==='+'?v+Number(d):v*Number(d)):Number(d);if(next<=target)visit([...arr,d],next)}}visit([],0);if(result)return result}}throw Error('No permitted calculator expression '+target)}
 const keypad=page.locator('.math-keypad');
 await btn('Check puzzle').click();assert(!(await state()).math.mathCalculator.won);assert.equal(await xp(),initialXP);
 for(let [i,target] of sig[2].entries()){for(let k of solve(target))await keypad.getByRole('button',{name:k,exact:true}).click();if(i+1<sig[2].length)await btn('Next').click()}
 await btn('Check puzzle').click();assert((await state()).math.mathCalculator.won);assert.equal(await xp(),initialXP+25);assert.equal((await state()).cells,initialCells);
 await btn('Return to world').click();await btn('Maths challenge').click();let second=(await state()).math.mathCalculator;assert(second.won&&second.seen.length===2&&second.seen[0]!==second.seen[1]);await btn('Return to world').click();assert.equal(await xp(),initialXP+25);
 await place(18,'archive');initialXP=await xp();
 await checkTarget('mathOperations','OPERATION CODEBREAKER');
 await btn('Maths challenge').click();await screen('OPERATION CODEBREAKER','shared-operations');
 let opSig=JSON.parse((await state()).math.mathOperations.seen.at(-1)),arr=opSig[1].map(q=>{let m=q.match(/^([\d.]+) □ ([\d.]+) = ([\d.]+)$/);assert(m,q);let a=+m[1],b=+m[2],v=+m[3],matches=[['+',a+b],['−',a-b],['×',a*b],['÷',a/b]].filter(p=>p[1]===v);assert.equal(matches.length,1);return matches[0][0]});
 await btn('Check puzzle').click();assert(!(await state()).math.mathOperations.won);assert.equal(await xp(),initialXP);
 for(let op of arr)await keypad.getByRole('button',{name:op,exact:true}).click();await btn('Check puzzle').click();assert((await state()).math.mathOperations.won);assert.equal(await xp(),initialXP+25);assert.equal((await state()).cells,initialCells);
 await btn('Return to world').click();await btn('Maths challenge').click();let secondOps=(await state()).math.mathOperations;assert(secondOps.won&&secondOps.seen.length===2&&secondOps.seen[0]!==secondOps.seen[1]);await btn('Return to world').click();assert.equal(await xp(),initialXP+25);
 await page.reload();await page.waitForFunction(()=>typeof document.getElementById('journal').onclick==='function'&&Boolean(document.getElementById('journal').title));await btn('Journal').click();await page.getByRole('heading',{name:'FIELD JOURNAL',exact:true}).waitFor();assert.match(await dlg.innerText(),/MATHS CHALLENGES · \d+\/10/);
 await btn('Return to world').click();assert((await state()).math.mathOperations.won&&(await state()).math.mathCalculator.won);
 await checkDiamonds(page,key,chapter,width,height);
 await checkGems(page,key,chapter,width,height);
 console.log('PASS shared maths chapter',chapter,width+'x'+height,'both original engines, legacy save, fresh replay, 25 XP once, no health change, ten stations and responsive layout');
}

// Saved cabinets retain their assignments. Practice is accessible from an
// already repaired cabinet; only the assigned cartridge earns chapter XP.
async function checkCargo(page,key,width,height){
 const btn=name=>page.getByRole('button',{name,exact:true}),dlg=page.locator('#dialog');
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const paths=['DD','LUURDRRDRUU','RUUUDRLDDRDRRUULDUUU'],names={U:'Up',D:'Down',L:'Left',R:'Right'};
 const open=async(seed,pool)=>{await page.evaluate(({key,seed,pool})=>{let s=JSON.parse(localStorage.getItem(key));Object.assign(s,{x:34,y:9,source:s.source||'usb',intro:true,io:true,storeConduit:true,storeLogic:true,storeBot:true,storeVisited:true,arc:{seed,pool,cleared:[0,0],fitted:[7,0],online:[true,false]}});localStorage.setItem(key,JSON.stringify(s))},{key,seed,pool});await page.reload();await btn('Inspect cabinet').click({timeout:30000})};
 async function solve(practice){
  await page.getByRole('heading',{name:'Cargo Shift',exact:true}).waitFor();
  let rect=await dlg.evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,r:e.getBoundingClientRect().toJSON()}));assert(rect.scroll<=rect.w+2&&rect.r.left>=0&&rect.r.right<=width+1&&rect.r.top>=0&&rect.r.bottom<=height+1,JSON.stringify(rect));
  for(let b of await page.locator('.cargo-pad button').all())assert((await b.boundingBox()).height>=44);
  await dlg.evaluate(e=>e.scrollTop=0);await page.screenshot({path:path.join(out,width+'x'+height+'-cargo.png')});
  let initial=JSON.stringify((await state()).arc);
  await btn('Down').click();assert.match(await page.locator('.marquee').innerText(),/MOVES 1/);await btn('Undo').click();assert.match(await page.locator('.marquee').innerText(),/MOVES 0/);
  for(let [i,steps] of paths.entries()){
   for(let move of steps){if(width===320)await btn(names[move]).click();else await page.keyboard.press('Arrow'+names[move])}
   await page.locator('.cargo-status').filter({hasText:i===2?(practice?'CHAMPION':'CHAMPION · +75 XP'):'STAGE CLEAR'}).waitFor();
   if(!practice)assert.equal((await state()).arc.cleared[0],i+1);
   if(i<2)await btn('Next stage').click();
  }
  if(practice){assert.equal(JSON.stringify((await state()).arc),initial);await btn('Back to cartridge').click();await page.getByRole('heading',{name:'Star Invaders',exact:true}).waitFor();await btn('Exit').click()}
  else{await btn('Exit').click();await page.reload();await btn('Inspect cabinet').click({timeout:30000});assert.match(await page.locator('.marquee').innerText(),/STAGE 3\/3/);assert.equal((await state()).arc.cleared[0],3);await btn('Exit').click()}
  await dlg.waitFor({state:'hidden'})
 }
 await open(2,6);await page.getByRole('heading',{name:'Star Invaders',exact:true}).waitFor();await btn('Start').click();await btn('Pause').click();await btn('Try Cargo Shift').click();await solve(true);assert.equal((await state()).arc.pool,6);
 await open(38136,7);await solve(false);assert.equal((await state()).arc.pool,7);
 console.log('PASS Cargo Shift',width+'x'+height,'all three stages via '+(width===320?'touch-size buttons':'keyboard')+', undo, old cabinet practice no XP, assigned rewards, reload');
}


async function checkCourier(page,key,width,height){
 const btn=name=>page.getByRole('button',{name,exact:true}),dlg=page.locator('#dialog'),state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),xp=async()=>Number((await page.locator('#status').innerText()).match(/\d+/)[0]);
 const paths=['CCCCCB B'.replaceAll(' ',''),'CRCRCBLB','CCLLLBRBRB'],labels={C:'Coast ↓',B:'Brake ↑',L:'← Left',R:'Right →'},keys={C:'ArrowDown',B:'ArrowUp',L:'ArrowLeft',R:'ArrowRight'};
 async function open(seed,pool){await page.evaluate(({key,seed,pool})=>{let s=JSON.parse(localStorage.getItem(key));Object.assign(s,{x:34,y:9,source:s.source||'usb',intro:true,io:true,storeConduit:true,storeLogic:true,storeBot:true,storeVisited:true,arc:{seed,pool,cleared:[0,0],fitted:[7,0],online:[true,false]}});localStorage.setItem(key,JSON.stringify(s))},{key,seed,pool});await page.reload();await btn('Inspect cabinet').click({timeout:30000})}
 async function solve(practice){
  await page.getByRole('heading',{name:'Lunar Courier',exact:true}).waitFor();
  const r=await dlg.evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,r:e.getBoundingClientRect().toJSON()}));assert(r.scroll<=r.w+2&&r.r.left>=0&&r.r.right<=width+1&&r.r.top>=0&&r.r.bottom<=height+1,JSON.stringify(r));
  for(const b of await page.locator('.courier-pad button').all())assert((await b.boundingBox()).height>=44);
  let before=JSON.stringify((await state()).arc),points=await xp(),cells=(await state()).cells;
  await dlg.evaluate(e=>e.scrollTop=0);await page.screenshot({path:path.join(out,width+'x'+height+'-courier.png')});
  for(let n=0;n<6;n++)await btn('Coast ↓').click();
  assert.match(await page.locator('.cargo-status').innerText(),/Touchdown too fast/);assert(await btn('Brake ↑').isDisabled());assert.equal(JSON.stringify((await state()).arc),before);
  await btn('Restart').click();assert.match(await page.locator('.marquee').innerText(),/HEIGHT 19/);
  for(const [i,steps] of paths.entries()){
   for(let step of steps){if(width===320)await btn(labels[step]).click();else await page.keyboard.press(keys[step])}
   await page.locator('.cargo-status').filter({hasText:i===2?(practice?'CHAMPION':'CHAMPION · +75 XP'):'STAGE CLEAR'}).waitFor();
   if(!practice)assert.equal((await state()).arc.cleared[0],i+1);if(i<2)await btn('Next stage').click();
  }
  assert.equal((await state()).cells,cells);
  if(practice){assert.equal(JSON.stringify((await state()).arc),before);assert.equal(await xp(),points);await btn('Back to cartridge').click();await page.getByRole('heading',{name:'Cargo Shift',exact:true}).waitFor();await btn('Exit').click()}
  else {await btn('Exit').click();assert.equal(await xp(),points+75);await page.reload();await btn('Inspect cabinet').click({timeout:30000});assert.match(await page.locator('.marquee').innerText(),/STAGE 3\/3/);assert.equal((await state()).arc.cleared[0],3);await btn('Exit').click()}
  await dlg.waitFor({state:'hidden'});
 }
 await open(38136,7);await btn('Try Lunar Courier').click();await solve(true);assert.equal((await state()).arc.pool,7);
 await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));await page.context().setOffline(true);await open(38929,8);await solve(false);assert.equal((await state()).arc.pool,8);let points=await xp();await btn('Inspect cabinet').click({timeout:30000});for(let step of paths[2])await btn(labels[step]).click();await page.locator('.cargo-status').filter({hasText:'CHAMPION'}).waitFor();assert.equal(await page.locator('.cargo-status').innerText(),'CHAMPION');await btn('Exit').click();assert.equal(await xp(),points);await page.context().setOffline(false);
 console.log('PASS Lunar Courier',width+'x'+height,'three stages, hard landing recovery, touch/keyboard, old pool practice, 75 XP once, reload');
}

// Real field-terminal entry using the Journal from an adjacent tile. Set a
// legacy completed pair and mark old practice seen; each new canonical check
// must be reachable and save only its own practice result, with no new XP.
async function checkCoding(page,key,chapter,width,height){
 const btn=name=>page.getByRole('button',{name,exact:true}),dlg=page.locator('#dialog');
 const bank=JSON.parse(fs.readFileSync(path.join(root,'assets/quiz/questions.json'),'utf8')),qs=Object.values(bank.weeks).flatMap(w=>w.questions||[]);
 const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),game=fs.readFileSync(path.join(__dirname,html.match(/src="\.\/(game-[a-f0-9]{12}\.js)"/)[1]),'utf8');
 const specs=JSON.parse(game.match(/const FIELD_PROFILES=(.+?);/)[1])[chapter],state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const xp=async()=>Number((await page.locator('#status').innerText()).match(/\d+/)[0]);
 const places={fieldProgram:[25,9],fieldEvents:[7,2],fieldEvents3:[26,16],fieldInputs3:[26,29],fieldLoops4:[9,31]};
 for(const spec of specs.filter(s=>s.pool.some(id=>id.startsWith('w13-'))))for(const id of spec.pool.filter(id=>id.startsWith('w13-'))){
  const q=qs.find(q=>q.id===id),[x,y]=places[spec.id],ids=spec.pool.filter(i=>!i.startsWith('w13-')).slice(0,2),practice=spec.pool.filter(i=>i!==id&&!ids.includes(i));
  await page.evaluate(({key,spec,x,y,ids,practice})=>{let s=JSON.parse(localStorage.getItem(key));Object.assign(s,{x,y,intro:true,source:'usb',toolkit:true,bridge:true,io:true,selector:true,reg:true,rail:true,target:true,interface:true,quiz:true,usbquiz:true,botA:true,botB:true,botC:true});s.field[spec.id]={ids,answered:ids,practice};localStorage.setItem(key,JSON.stringify(s))},{key,spec,x,y,ids,practice});
  // Run every coding terminal offline after the versioned worker installs.
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  await page.context().setOffline(true);
  await page.reload();await page.waitForFunction(()=>typeof document.getElementById('journal').onclick==='function'&&Boolean(document.getElementById('journal').title));await page.locator('#journal').click({timeout:30000});await page.getByRole('heading',{name:'FIELD JOURNAL',exact:true}).waitFor();
  const card=page.locator('.field-card').filter({has:page.getByText(spec.label,{exact:true})});await card.getByRole('button',{name:'Walk to practice',exact:true}).click();
  await page.getByText(q.question,{exact:true}).waitFor();
  let before=await state(),points=await xp();
  const images=page.locator('.canonical-console .makecode-art:visible');
  await images.first().waitFor();
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('.canonical-console .makecode-art')).filter(e=>e.offsetWidth).every(e=>e.complete&&e.naturalWidth>0));
  assert.equal(await images.count(),q.type==='order'?q.pieces.length:q.type==='block-choice'?q.options.length+1:1);
  for(const im of await images.all()){const r=await im.boundingBox();assert(r.width>100&&r.x>=0&&r.x+r.width<=width+1,JSON.stringify(r));}

  const rect=await dlg.evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,r:e.getBoundingClientRect().toJSON()}));assert(rect.scroll<=rect.w+2&&rect.r.left>=0&&rect.r.right<=width+1&&rect.r.top>=0&&rect.r.bottom<=height+1,JSON.stringify(rect));
  for(const b of await page.locator('.canonical-console button').all())assert((await b.boundingBox()).height>=44);
  await dlg.evaluate(e=>e.scrollTop=0);await page.screenshot({path:path.join(out,chapter+'-'+width+'x'+height+'-'+id+'.png')});
  await images.first().scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,chapter+'-'+width+'x'+height+'-'+id+'-blocks.png')});
  // Capture full option graphics too, then verify a missing program image's text fallback.
  if(q.type==='block-choice'){
   await images.last().scrollIntoViewIfNeeded();await page.screenshot({path:path.join(out,chapter+'-'+width+'x'+height+'-'+id+'-choices.png')});
   await page.locator('.canonical-console > img').evaluate(im=>im.dispatchEvent(new Event('error')));
   assert.equal(await page.locator('.canonical-source').innerText(),q.code);assert(await page.locator('.canonical-source').isVisible());
  }
  if(q.type==='order'){
   async function arrange(order){for(let [i,name]of order.entries()){const piece=q.pieces.find(p=>p.id===name);if(width===768)await page.locator('.canonical-tray').getByRole('button',{name:piece.label,exact:true}).dragTo(btn('Slot '+(i+1)+': empty'));else{await page.locator('.canonical-tray').getByRole('button',{name:piece.label,exact:true}).click();await btn('Slot '+(i+1)+': empty').click()}}}
   assert(await btn('Check programme').isDisabled());await arrange([...q.correctOrder].reverse());await btn('Check programme').click();assert.deepEqual((await state()).field[spec.id],before.field[spec.id]);await btn('Clear slots').click();
   if(width===320){
    for(let [i,id]of q.correctOrder.entries()){
     const piece=q.pieces.find(p=>p.id===id),tile=page.locator('.canonical-tray').getByRole('button',{name:piece.label,exact:true});
     await tile.tap();const quick=btn('Place in slot '+(i+1));assert(await quick.isVisible());
     const r=await quick.boundingBox(),d=await dlg.boundingBox();assert(r.height>=44&&r.y>=d.y-1&&r.y+r.height<=Math.min(height,d.y+d.height)+1,JSON.stringify({r,d}));
     if(i===0)await page.screenshot({path:path.join(out,chapter+'-'+width+'x'+height+'-'+q.id+'-quick-place.png')});
     await quick.tap();assert(await btn('Slot '+(i+1)+': '+piece.label).isVisible());
    }
    assert.equal(await page.locator('.canonical-quick-place').count(),0);
   }else await arrange(q.correctOrder);
   await btn('Check programme').click();
  }else if(q.type==='block-choice'){
   await btn('MakeCode JavaScript').click();assert.equal(await page.locator('.canonical-source').innerText(),q.makecode);await btn('Pseudocode').click();assert.equal(await page.locator('.canonical-source').innerText(),q.code);
   await btn(q.options[(q.correct+1)%q.options.length]).click();assert.deepEqual((await state()).field[spec.id],before.field[spec.id]);await btn(q.options[q.correct]).click();
  }else{
   await btn('MakeCode JavaScript').click();assert.equal(await page.locator('.canonical-source').innerText(),q.makecode);await btn('Pseudocode').click();
   await btn('LED x 2, y 2').click();await btn('Check display').click();assert.deepEqual((await state()).field[spec.id],before.field[spec.id]);await btn('Clear LEDs').click();
   for(let n of q.lit)await btn('LED x '+n%5+', y '+Math.floor(n/5)).click();await btn('Check display').click()
  }
  assert.deepEqual((await state()).field[spec.id].ids,ids);assert.deepEqual((await state()).field[spec.id].answered,ids);assert((await state()).field[spec.id].practice.includes(id));assert.equal(await xp(),points);
  await btn('Finish checks').click();assert.match(await dlg.innerText(),/Practice complete/);await btn('Return to world').click();await page.reload();await page.waitForFunction(()=>typeof document.getElementById('journal').onclick==='function'&&Boolean(document.getElementById('journal').title));await page.locator('#journal').click({timeout:30000});await page.getByRole('heading',{name:'FIELD JOURNAL',exact:true}).waitFor();
  assert((await state()).field[spec.id].practice.includes(id));assert.equal(await xp(),points);await btn('Return to world').click();
  await page.context().setOffline(false);
  console.log('PASS canonical coding',chapter,width+'x'+height,id,q.type,'genuine cached renderer visuals, offline wrong/correct, fallback, touch-size controls, saved practice and unchanged XP');
 }
}


// Repaired bots are interactable, optional characters. Use real saved positions
// and normal controls, not an exposed testing API.
async function checkFriendlyRobots(browser,url){
 for(const [chapter,x,y,width,height] of [[1,15,13,320,568],[2,16,12,768,1024],[3,23,32,844,390],[4,7,18,1366,768]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<850,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const key=['','ttc-lostsignal-chapter1-expanded-v2','ttc-lostsignal-chapter2-v1','ttc-lostsignal-chapter3-v1','ttc-lostsignal-chapter4-v1'][chapter],btn=n=>page.getByRole('button',{name:n,exact:true});
  const get=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const xp=async()=>Number((await page.locator('#status').innerText()).match(/\d+/)[0]);
  async function place(a,b,flags){await page.evaluate(({key,a,b,flags})=>{const s=JSON.parse(localStorage.getItem(key));Object.assign(s,{x:a,y:b,intro:true,toolkit:true,bridge:true,source:'usb',io:true,...flags});localStorage.setItem(key,JSON.stringify(s))},{key,a,b,flags});await page.reload()}
  await page.goto(url+'?chapter='+chapter);
  await page.locator('#dialog').getByRole('button',{name:/^Enter (the micro:bit|Processor Core|the Control Room|Control Room|the Memory Vault)$/}).click({timeout:30000});
  await place(x,y,{botA:false});await page.waitForFunction(()=>document.querySelector('#action').dataset.targetId==='botA');
  await btn('Repair robot').click();await page.getByRole('heading',{name:'ROBOT MEMORY REPAIR'}).waitFor();await btn('Return to world').click();
  await place(x,y,{botA:true});await page.waitForFunction(()=>document.querySelector('#action').dataset.targetId==='botA');
  assert(!/FAULTY/.test(await page.locator('#action-target').innerText()));const before=await get(),points=await xp();
  await btn('Talk to robot').click();assert.match(await page.locator('#mission').innerText(),/Thanks!.*is open/);assert(await page.locator('#dialog').isHidden());assert.equal(await xp(),points);assert.deepEqual(await get(),before);
  await page.screenshot({path:path.join(out,'friendly-robot-'+chapter+'.png')});
  await page.waitForFunction(()=>!document.querySelector('#mission').textContent.includes('Thanks!'),null,{timeout:9000});
  await place(43,8,{storeConduit:true,storeLogic:true,storeBot:true,storeVisited:true});
  await page.waitForFunction(()=>document.querySelector('#action').dataset.targetId==='storeBot');const wing=await get(),wingXP=await xp();
  await btn('Talk to robot').click();assert.match(await page.locator('#mission').innerText(),/Both locks are clear/);assert.equal(await xp(),wingXP);assert.deepEqual(await get(),wing);
  await page.reload();await page.waitForFunction(()=>document.querySelector('#action').dataset.targetId==='storeBot');assert(!/Both locks are clear/.test(await page.locator('#mission').innerText()));await btn('Talk to robot').click();assert.match(await page.locator('#mission').innerText(),/Both locks are clear/);
  assert.deepEqual(errors,[]);await context.close();
  console.log('PASS friendly robots',chapter,width,height,'original fault repair, main/wing dialogue, no save or XP changes, expiry and reload');
 }
}

// Real touch layouts at compact landscape sizes (including mobile device emulation).
// A paused synthetic save selects an existing machine without modifying the real quiz bank.
async function checkLandscape(browser,url){
 for(const [chapter,width,height] of [[1,844,390],[2,667,375],[3,740,360],[4,640,320]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[],dlg=page.locator('#dialog');page.on('pageerror',e=>errors.push(e.message));
  const key=['','ttc-lostsignal-chapter1-expanded-v2','ttc-lostsignal-chapter2-v1','ttc-lostsignal-chapter3-v1','ttc-lostsignal-chapter4-v1'][chapter];
  const btn=name=>page.getByRole('button',{name,exact:true});
  await page.goto(url+'?chapter='+chapter);
  await dlg.getByRole('button',{name:/^Enter (the micro:bit|Processor Core|the Control Room|Control Room|the Memory Vault)$/}).tap({timeout:30000});await dlg.waitFor({state:'hidden'});
  const wings=page.locator('#expeditions');
  assert.equal(await wings.innerText(),'Wings 0/2');
  for(const [io,expected] of [[false,'Wings 1 new'],[true,'Wings 2 new']]){
   await page.evaluate(({key,io})=>{let s=JSON.parse(localStorage.getItem(key));Object.assign(s,{intro:true,source:'usb',io});localStorage.setItem(key,JSON.stringify(s))},{key,io});
   await page.reload();await page.waitForFunction(expected=>document.querySelector('#expeditions').textContent===expected,expected);
   assert(await wings.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
   assert.match(await wings.getAttribute('title'),/Emergency Stores/);
   await wings.tap();const store=page.locator('.expedition-card.store'),archive=page.locator('.expedition-card.archive');
   assert.match(await store.innerText(),/Newly unlocked/);
   assert(await store.getByRole('button',{name:'Walk to Emergency Stores',exact:true}).isEnabled());
   assert.equal(await archive.getByRole('button',{name:'Walk to Signal Archive',exact:true}).isEnabled(),io);
   await page.screenshot({path:path.join(out,'wing-discovery-'+chapter+'-'+io+'.png')});
   await btn('Return to world').tap();
  }
  await page.locator('#journal').tap();await page.getByRole('heading',{name:'FIELD JOURNAL',exact:true}).waitFor();
  await page.evaluate(key=>{let s=JSON.parse(localStorage.getItem(key));Object.assign(s,{x:36,y:4,intro:true,source:'usb',io:true,storeConduit:true,storeVisited:true});localStorage.setItem(key,JSON.stringify(s))},key);
  await page.reload();await page.waitForFunction(()=>document.querySelector('#action').dataset.targetId==='mathCalculator');
  assert(await page.evaluate(()=>matchMedia('(pointer:coarse)').matches));
  const initial=await page.locator('#playfield').boundingBox();
  async function inspect(manual){
   const boxes=await page.evaluate(()=>{const nodes=[...document.querySelectorAll('.controls button,#guide,#map-button')].filter(e=>e.getClientRects().length);return nodes.map(e=>({id:e.id||e.dataset.dir,rect:e.getBoundingClientRect().toJSON(),client:e.clientWidth,scroll:e.scrollWidth}))});
   const size=await page.evaluate(()=>({width:innerWidth,height:innerHeight,scroll:document.documentElement.scrollWidth}));
   assert(size.scroll<=size.width+1);
   for(const {id,rect:r,client,scroll} of boxes){assert(r.width>=44&&r.height>=44&&r.left>=0&&r.top>=0&&r.right<=size.width+1&&r.bottom<=size.height+1&&scroll<=client+1,JSON.stringify({chapter,manual,id,r,client,scroll}));}
   for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){let a=boxes[i].rect,b=boxes[j].rect;assert(!(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1),'Overlap '+boxes[i].id+' '+boxes[j].id)}
   assert.equal(await page.locator('#action-target').innerText(),'BROKEN CALCULATOR');
   assert.equal(await page.locator('.dpad').isVisible(),manual);
   const field=await page.locator('#playfield').boundingBox();assert(field.width>=160&&field.height>=128);
   if(manual)assert(field.height<=initial.height-90);else assert.equal(field.height,initial.height);
   await page.screenshot({path:path.join(out,'landscape-'+chapter+'-'+width+'x'+height+'-'+manual+'.png')});
  }
  await inspect(false);
  await page.locator('#steer-toggle').tap();await inspect(true);
  assert.equal(await page.locator('#steer-toggle').getAttribute('aria-pressed'),'true');
  await page.locator('#journal').tap();await page.getByRole('heading',{name:'FIELD JOURNAL',exact:true}).waitFor();await btn('Return to world').tap();
  await page.locator('#expeditions').tap();await page.getByRole('heading',{name:'OPTIONAL EXPEDITIONS',exact:true}).waitFor();
  const storeCard=page.locator('.expedition-card.store'),archiveCard=page.locator('.expedition-card.archive');
  assert(await storeCard.getByRole('button',{name:'Walk to next repair',exact:true}).isVisible());
  assert(await storeCard.getByRole('button',{name:'Walk to exit',exact:true}).isVisible());
  assert.match(await archiveCard.innerText(),/Newly unlocked/);
  await btn('Return to world').tap();
  await page.locator('#journal').tap();assert(await btn('Walk to station exit').isVisible());assert(await btn('Walk to next repair').isVisible());await btn('Return to world').tap();
  await page.locator('#map-button').tap();await page.getByRole('heading',{name:'EXPLORATION MAP',exact:true}).waitFor();await btn('Return to world').tap();
  await page.locator('#action').tap();await page.getByRole('heading',{name:'BROKEN CALCULATOR',exact:true}).waitFor();await btn('Return to world').tap();
  await page.reload();await page.waitForFunction(()=>document.querySelector('#action').dataset.targetId==='mathCalculator');await inspect(true);
  await page.locator('#steer-toggle').tap();await inspect(false);
  // Rotate without reloading, keeping normal controls and current target.
  await page.setViewportSize({width:height,height:width});await page.waitForTimeout(150);
  assert(await page.locator('#journal').isVisible());assert(await page.locator('#action').isVisible());
  await page.setViewportSize({width,height});await page.waitForTimeout(150);await inspect(false);
  // The real entry point must render both authored wings on compact screens,
  // preserve repair flags and permit the existing Journal exit route.
  for(const [wing,x,y,id] of [['store',36,4,'mathCalculator'],['archive',36,18,'mathOperations']]){
   await page.evaluate(({key,wing,x,y})=>{let s=JSON.parse(localStorage.getItem(key));Object.assign(s,{x,y,[wing+'Visited']:true,[wing+'Conduit']:true});localStorage.setItem(key,JSON.stringify(s))},{key,wing,x,y});
   await page.reload();await page.waitForFunction(id=>document.querySelector('#action').dataset.targetId===id,id);
   await page.screenshot({path:path.join(out,'authored-wing-'+chapter+'-'+wing+'.png')});
   let s=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);assert.equal(s.x,x);assert.equal(s.y,y);assert(s[wing+'Conduit']&&s[wing+'Visited']);
   await btn('Journal').tap();assert(await btn('Walk to station exit').isVisible());await btn('Return to world').tap();
  }
  if(chapter===1){
   // Exercise the installer with public-placeholder PNG bytes, never paid assets.
   const html=fs.readFileSync(path.join(root,'quiz/lost-signal/index.html'),'utf8'),gameFile=html.match(/src="\.\/(game-[a-f0-9]{12}\.js)"/)[1];
   const game=fs.readFileSync(path.join(root,'quiz/lost-signal',gameFile),'utf8'),legacy=JSON.parse(game.match(/ART_KEYS=(\[[^;]+?\]), QUESTION_IDS/)[1]),optional=JSON.parse(game.match(/const OPTIONAL_ART_KEYS=(\[[^;]+\]);/)[1]);
   const art=JSON.parse(fs.readFileSync(path.join(root,'quiz/lost-signal/art-72756492e0df.json'),'utf8'));
   const old=Object.fromEntries(legacy.map(k=>[k,art[k]])),plus={...old,...Object.fromEntries(optional.map(k=>[k,art[legacy[0]]]))};
   const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
   for(const sprites of [old,plus]){
    await page.locator('.local-settings summary').click();
    await page.locator('#art-file').setInputFiles({name:'test-art.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'ttc-lost-signal-local-art-v1',sprites}))});
    await page.waitForFunction(()=>!document.querySelector('#art-reload').hidden);
    await page.locator('#art-reload').click();
    await page.waitForFunction(n=>Object.keys(JSON.parse(localStorage.getItem('ttc-lost-signal-art-v1')).sprites).length===n,Object.keys(sprites).length);
    await page.waitForFunction(()=>!document.querySelector('#journal').disabled);
    let restored=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);assert.equal(restored.x,saved.x);assert.equal(restored.y,saved.y);assert.equal(restored.cells,saved.cells);
   }
   await page.locator('.local-settings summary').click();await page.locator('#art-clear').click();await page.waitForFunction(()=>localStorage.getItem('ttc-lost-signal-art-v1')===null);
   console.log('PASS legacy and expanded private import, persistence, clear and campaign save unchanged (public test PNGs only)');
  }
  assert.deepEqual(errors,[]);console.log('PASS compact landscape',chapter,width,height,'44px controls, no clipping/overlap, manual toggle, actual panels, persistence, rotation');await context.close();
 }
}

(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/quiz/lost-signal/';
 const browser=await chromium.launch({headless:true});
 try{
 await checkFriendlyRobots(browser,url);
 await checkLandscape(browser,url);
 for(const chapter of [1,2])for(const [width,height] of [[320,568],[390,844],[768,1024],[1366,768],[844,390]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<850,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+'?chapter='+chapter);
  const dialog=page.locator('#dialog'),map=page.locator('#map-button');
  const enter=page.getByRole('button',{name:chapter===1?'Enter the micro:bit':'Enter Processor Core',exact:true});
  await enter.click({timeout:30000});
  await dialog.waitFor({state:'hidden'});
  const saveKey=chapter===1?'ttc-lostsignal-chapter1-expanded-v2':'ttc-lostsignal-chapter2-v1';
  const progress=()=>page.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));return {x:s.x,y:s.y,intro:s.intro,toolkit:s.toolkit,source:s.source,seed:s.arc.seed}},saveKey);
  const before=await progress();
  await map.click();
  await page.getByRole('heading',{name:'EXPLORATION MAP'}).waitFor();
  const checklist=page.locator('.map-landmarks');
  const current=page.locator('.map-current');
  assert.match(await current.innerText(),/^You are in /);
  assert.equal(await page.getByRole('button',{name:'Emergency Stores',exact:true}).isDisabled(),true);
  assert.equal(await page.getByRole('button',{name:'Signal Archive',exact:true}).isDisabled(),true);
  assert.equal(await checklist.locator('summary').count(),1);
  await checklist.locator('summary').click();
  assert.equal(await checklist.locator('li').filter({hasText:'YOU ARE HERE'}).count(),1);
  assert((await checklist.locator('li').count()) < 5,'fresh start must not expose the whole map');
  const d=await dialog.evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,rect:e.getBoundingClientRect().toJSON()}));
  assert(d.scroll<=d.w+2,JSON.stringify(d));
  assert(d.rect.left>=0&&d.rect.right<=width+1&&d.rect.top>=0&&d.rect.bottom<=height+1,JSON.stringify(d));
  await dialog.evaluate(e=>e.scrollTop=0);
  await page.screenshot({path:path.join(out,chapter+'-'+width+'x'+height+'-map.png')});
  const hide=page.getByRole('button',{name:'Hide gold trail',exact:true});
  assert.equal(await hide.getAttribute('aria-pressed'),'true');
  const buttonHeight=(await hide.boundingBox()).height;
  assert(buttonHeight>=44);
  await hide.click();
  const show=page.getByRole('button',{name:'Show gold trail',exact:true});
  assert.equal(await show.getAttribute('aria-pressed'),'false');
  assert.equal(await page.evaluate(()=>localStorage.getItem('ttc-lostsignal-gold-trail-v1')),'0');
  assert.equal(await show.evaluate(e=>document.activeElement===e),true,'repaint keeps keyboard focus');
  assert.deepEqual(await progress(),before);
  await show.scrollIntoViewIfNeeded();
  await page.screenshot({path:path.join(out,chapter+'-'+width+'x'+height+'-controls.png')});
  await page.getByRole('button',{name:'Return to world',exact:true}).click();
  await dialog.waitFor({state:'hidden'});
  assert.deepEqual(await progress(),before);
  await page.reload();
  await page.locator('#guide').waitFor();
  await page.getByRole('button',{name:/Open exploration map · \d+ discovered tiles/}).waitFor();
  await map.click();
  assert.equal(await page.getByRole('button',{name:'Show gold trail',exact:true}).getAttribute('aria-pressed'),'false');
  await page.getByRole('button',{name:'Show gold trail',exact:true}).click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('ttc-lostsignal-gold-trail-v1')),'1');
  await page.getByRole('button',{name:'Return to world',exact:true}).click();
  await dialog.waitFor({state:'hidden'});
  assert.deepEqual(await progress(),before);
  // A synthetic visited workbench/source room exercises the painted canvas label
  // without revealing any undiscovered wing in the user's real save.
  await page.evaluate(({saveKey,chapter})=>{const s=JSON.parse(localStorage.getItem(saveKey));const keys=new Set(s.explore.seen);for(let x=1;x<=(chapter===1?9:10);x++)for(let y=7;y<=(chapter===1?17:16);y++)keys.add(x+','+y);s.explore.seen=[...keys];localStorage.setItem(saveKey,JSON.stringify(s))},{saveKey,chapter});
  await page.reload();
  await page.getByRole('button',{name:/Open exploration map · \d+ discovered tiles/}).waitFor();
  await map.click();
  const expected=chapter===1?'SOURCE':'WORKBENCH';
  const chart=page.locator('.big-map');
  assert((await chart.getAttribute('aria-label')).includes(expected),'correct room identity drawn');
  if(chapter===2)assert(!(await chart.getAttribute('aria-label')).includes('SOURCE'),'no old chapter 1 terminology');
  assert.equal(await page.getByRole('button',{name:'Emergency Stores',exact:true}).isDisabled(),true);
  assert.equal(await page.getByRole('button',{name:'Signal Archive',exact:true}).isDisabled(),true);
  assert.equal(await page.locator('.map-legend').getByText('Passage',{exact:true}).count(),1);
  await page.screenshot({path:path.join(out,chapter+'-'+width+'x'+height+'-room-label.png')});
  assert.deepEqual(errors,[]);
  console.log('PASS chapter',chapter,width+'x'+height,'dialog',d.rect.width+'x'+d.rect.height,'no horizontal overflow, fog, focus, trail persists and no progress loss');
  // Explore a real existing fixture in a synthetic post-regulator save.
  await page.getByRole('button',{name:'Return to world',exact:true}).click();
  await page.evaluate(({saveKey,chapter})=>{const s=JSON.parse(localStorage.getItem(saveKey));Object.assign(s,{x:chapter===1?21:29,y:chapter===1?13:10,intro:true,toolkit:true,bridge:true,source:'usb',io:true,testedIO:true,selector:true,reg:true,botA:true,botB:true,code:['zero','one','show']});localStorage.setItem(saveKey,JSON.stringify(s))},{saveKey,chapter});
  await page.reload();
  const action=page.getByRole('button',{name:chapter===1?'Test power paths':'Step through code',exact:true});
  await action.click({timeout:30000});
  await page.getByRole('heading',{name:chapter===1?'SUPPLY SWITCHBOARD':'STEP DEBUGGER',exact:true}).waitFor();
  const baseline=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey);
  const btn=name=>page.getByRole('button',{name,exact:true});
  if(chapter===1){
   assert.equal(await page.locator('.experiment-node.energized').count(),0);
   await btn('Connect battery').click();assert.equal(await page.locator('.experiment-node.energized').count(),4);
   await btn('Connect USB').click();assert.equal(await page.locator('.experiment-node.energized').count(),6);
   await btn('Disconnect battery').click();assert.equal(await page.locator('.experiment-node.energized').count(),5);
  }else{
   await btn('Press B').click();assert.match(await page.locator('.experiment-status').innerText(),/No B event/);
   await btn('Press A').click();await btn('Step instruction').click();
   assert.deepEqual(await page.locator('.experiment-value').allTextContents(),['RAM count: 1','Display: blank']);
   await btn('Step instruction').click();assert.deepEqual(await page.locator('.experiment-value').allTextContents(),['RAM count: 1','Display: 1']);
  }
  const lab=await dialog.evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,rect:e.getBoundingClientRect().toJSON()}));
  assert(lab.scroll<=lab.w+2&&lab.rect.left>=0&&lab.rect.right<=width+1&&lab.rect.top>=0&&lab.rect.bottom<=height+1,JSON.stringify(lab));
  for(const b of await page.locator('.experiment-board button').all())assert((await b.boundingBox()).height>=44);
  await dialog.evaluate(e=>e.scrollTop=0);
  await page.screenshot({path:path.join(out,chapter+'-'+width+'x'+height+'-experiment.png')});
  await btn('Return to world').click();await dialog.waitFor({state:'hidden'});
  assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey),baseline);
  await action.click();assert.equal(await page.locator('.experiment-node.energized').count(),0);
  if(chapter===2)assert.deepEqual(await page.locator('.experiment-value').allTextContents(),['RAM count: 0','Display: blank']);
  await btn('Return to world').click();assert.deepEqual(errors,[]);

  if(chapter===2){
   await page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));Object.assign(s,{x:4,y:23});localStorage.setItem(k,JSON.stringify(s))},saveKey);
   await page.reload();await page.waitForFunction(()=>document.querySelector('#dungeon-status')?.textContent==='TOOL DEPOT');
   const stable=()=>page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));return JSON.stringify([s.source,s.answers,s.reg,s.rail,s.arc,s.finale,s.cells,s.code])},saveKey),prior=await stable();
   const pos=()=>page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));return [s.x,s.y]},saveKey);
   if(width<850&&!(await page.locator('[data-dir="down"]').isVisible()))await page.locator('#steer-toggle').tap();
   const step=async(x,y)=>{
    for(let i=0;i<15;i++){
     const [u,v]=await pos();if(x===u&&y===v)return;
     const d=u===x?(v<y?'down':'up'):(u<x?'right':'left');
     if(width<850)await page.locator('[data-dir="'+d+'"]').tap({timeout:12000});else await page.keyboard.press('Arrow'+d[0].toUpperCase()+d.slice(1));
     await page.waitForTimeout(175)
    }assert.deepEqual(await pos(),[x,y])
   };
   const use=async(label,match)=>{let b=btn(label);if(width<850)await b.tap();else await b.click();assert.match(await page.locator('#mission').innerText(),match)};
   await step(4,25);await use('Press demo A',/RAM count = 1/);await use('Press demo A',/RAM count = 2/);
   await page.screenshot({path:path.join(out,'2-'+width+'x'+height+'-depot.png')});
   await step(7,25);await use('Switch demo power',/off/);
   await step(7,28);await use('Inspect demo memory',/gone/);
   await step(7,25);await use('Switch demo power',/count to 0/);
   await step(7,28);await use('Inspect demo memory',/RAM count = 0/);
   assert.equal(await stable(),prior);
   await page.reload();await page.waitForFunction(()=>document.querySelector('#dungeon-status')?.textContent==='TOOL DEPOT');assert.deepEqual(await pos(),[7,28]);
   console.log('PASS memory demo',width,height)
  }
  if(chapter===1){
   // Old save position inside the original lab still works; traverse into new floor.
   await page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));Object.assign(s,{x:4,y:23});localStorage.setItem(k,JSON.stringify(s))},saveKey);
   await page.reload();await page.waitForFunction(()=>document.querySelector('#dungeon-status')?.textContent==='HARDWARE LAB');
   const stable=await page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));return JSON.stringify([s.source,s.answers,s.reg,s.rail,s.arc,s.finale,s.cells])},saveKey);
   const powerPos=()=>page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));return [s.x,s.y]},saveKey);
   assert.deepEqual(await powerPos(),[4,23],'old lab coordinate restored');
   await dialog.waitFor({state:'hidden'});
   async function step(key,x,y){
    // Sometimes a key lands during animation/initial render; re-read the actual destination.
    for(let i=0;i<8;i++){
      const before=await powerPos();if(before[0]===x&&before[1]===y)return;
      const dir=before[0]!==x?(before[0]<x?'ArrowRight':'ArrowLeft'):(before[1]<y?'ArrowDown':'ArrowUp');
      await page.keyboard.press(dir);await page.waitForTimeout(165);
    }
    assert.deepEqual(await powerPos(),[x,y],'power lab walk failed '+key+' at '+width+'×'+height)
   }
   await step('ArrowDown',4,24);await step('ArrowDown',4,25);
   await btn('Toggle simulated USB').click();assert.match(await page.locator('#mission').innerText(),/USB ON \/ battery OFF/);
   await step('ArrowRight',5,25);await step('ArrowRight',6,25);
   await page.keyboard.press('e');assert.match(await page.locator('#mission').innerText(),/USB ON \/ battery ON/);
   await step('ArrowLeft',5,25);await step('ArrowLeft',4,25);
   await btn('Toggle simulated USB').click();assert.match(await page.locator('#mission').innerText(),/Battery powers both chips.*does not carry USB data/);
   await step('ArrowRight',5,25);await step('ArrowDown',5,26);await step('ArrowDown',5,27);await step('ArrowDown',5,28);
   await btn('Read supply monitor').click();assert.match(await page.locator('#mission').innerText(),/Monitor .*Battery powers both chips/);assert.match(await page.locator('#mission').innerText(),/USB OFF \/ battery ON/);
   assert.equal(await page.locator('#dungeon-status').innerText(),'HARDWARE LAB');
   await page.screenshot({path:path.join(out,'1-'+width+'x'+height+'-power-lab.png')});
   assert.deepEqual(await page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));return JSON.stringify([s.source,s.answers,s.reg,s.rail,s.arc,s.finale,s.cells])},saveKey),stable);
   await page.reload();await page.waitForFunction(()=>document.querySelector('#mission')?.textContent?.includes('USB OFF / battery OFF'));
   assert.equal(await dialog.isVisible(),false);
  }
  console.log('PASS chapter',chapter,width+'x'+height,'optional experiment, immediate feedback, 44px controls, replay and save invariance');
  if(width===320||width===768){await checkNewMath(page,saveKey,chapter,width,height);await checkSharedMath(page,saveKey,chapter,width,height)}
  if(chapter===1&&(width===320||width===768)){await checkCargo(page,saveKey,width,height);await checkCourier(page,saveKey,width,height);}
  if(width===320||width===768)await checkCoding(page,saveKey,chapter,width,height);
  await context.close();
 }
 // Chapter 3: actual mission entry, persisted rule, live readouts, narrow controls and isolation.
 for(const [width,height,source] of [[320,568,'usb'],[390,844,'battery'],[768,1024,'usb'],[1366,768,'battery'],[844,390,'usb']]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<850,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+'?chapter=3');const dlg=page.locator('#dialog'),btn=name=>page.getByRole('button',{name,exact:true});
  await btn('Enter the Control Room').click({timeout:30000});await dlg.waitFor({state:'hidden'});
  const key='ttc-lostsignal-chapter3-v1';
  assert.match(await page.title(),/Chapter 03/);assert.match(await page.locator('.title').innerText(),/CONTROL ROOM/);
  assert.match(await page.locator('#scene').getAttribute('aria-label'),/Control Room/);
  await page.screenshot({path:path.join(out,'3-'+width+'x'+height+'-arrival.png')});
  await page.evaluate(({key,source})=>{const s=JSON.parse(localStorage.getItem(key));delete s.geometryVersion;Object.assign(s,{x:23,y:4,source,intro:true,toolkit:true,bridge:true,io:true,testedIO:true,selector:true,botA:true,reg:false});localStorage.setItem(key,JSON.stringify(s));localStorage.setItem('ttc-lostsignal-chapter1-expanded-v2','{"complete":true}');localStorage.setItem('ttc-lostsignal-chapter2-v1','{"complete":true}')},{key,source});
  await page.reload();
  await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.geometryVersion===2,key);
  const migrated=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  assert(migrated.x>=16&&migrated.x<=30&&migrated.y>=40&&migrated.y<=52);
  assert(migrated.source===source&&migrated.selector&&migrated.botA&&!migrated.reg);
  // Three linked fixtures: use their actual action buttons and walk between them.
  await page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));Object.assign(s,{x:23,y:18});localStorage.setItem(k,JSON.stringify(s))},key);
  await page.reload();await btn('Press virtual B').waitFor();
  const eventBaseline=await page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));return JSON.stringify([s.answers,s.io,s.testedIO,s.arc,s.reg,s.source])},key);
  async function useEvent(label,message){
   let b=btn(label);await b.waitFor();if(width<850)await b.tap();else await b.click();
   await page.waitForFunction(m=>document.querySelector('#mission')?.textContent?.includes(m),message);
   assert(await dlg.isHidden());
   assert.equal(await page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));return JSON.stringify([s.answers,s.io,s.testedIO,s.arc,s.reg,s.source])},key),eventBaseline);
  }
  async function walkEventTo(x,y){
   // Real input and position readback; a key received during interpolation may be ignored.
   const pos=()=>page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));return [s.x,s.y]},key);
   for(let i=0;i<36;i++){
    const before=await pos();if(before[0]===x&&before[1]===y)return;
    const keyName=before[0]!==x?(before[0]<x?'ArrowRight':'ArrowLeft'):(before[1]<y?'ArrowDown':'ArrowUp');
    await page.keyboard.press(keyName);
    await page.waitForTimeout(165);
   }
   assert.deepEqual(await pos(),[x,y],'event gallery path failed at '+width+'×'+height);
  }
  await useEvent('Press virtual B','display stays blank');
  await walkEventTo(19,16);await useEvent('Press virtual A','happy face');
  await walkEventTo(23,18);await useEvent('Press virtual B','happy face stays');
  await page.screenshot({path:path.join(out,'3-'+width+'x'+height+'-event-b.png')});
  await walkEventTo(23,21);await useEvent('Simulate shake','display cleared');
  await page.screenshot({path:path.join(out,'3-'+width+'x'+height+'-event-shake.png')});
  await page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));Object.assign(s,{x:19,y:41});localStorage.setItem(k,JSON.stringify(s))},key);
  await page.reload();await btn('Build condition').click({timeout:30000});
  await page.getByRole('heading',{name:'DECISION FOUNDRY · BUILD THE RULE'}).waitFor();
  await btn('At most (≤)').click();await page.getByRole('button',{name:'Warning icon',exact:true}).nth(0).click();await page.getByRole('button',{name:'OK icon',exact:true}).nth(1).click();await btn('Run boundary tests').click();assert(await btn('Save working rule').isDisabled());
  // Use an equivalent inverted condition on the battery route, ensuring the actual chosen rule is kept.
  if(source==='usb')await btn('Less than (<)').click();else{
   await btn('At most (≤)').click();await page.getByRole('button',{name:'OK icon',exact:true}).nth(0).click();await page.getByRole('button',{name:'Warning icon',exact:true}).nth(1).click();
  }
  await btn('Run boundary tests').click();assert(await btn('Save working rule').isEnabled());
  const rect=await dlg.evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,r:e.getBoundingClientRect().toJSON()}));assert(rect.scroll<=rect.w+2&&rect.r.left>=0&&rect.r.right<=width+1&&rect.r.top>=0&&rect.r.bottom<=height+1,JSON.stringify(rect));
  for(const b of await page.locator('.experiment-board button').all())assert((await b.boundingBox()).height>=44);
  await dlg.evaluate(e=>e.scrollTop=0);await page.screenshot({path:path.join(out,'3-'+width+'x'+height+'-decision.png')});
  await btn('Save working rule').click();await dlg.waitFor({state:'hidden'});
  const rule=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).controlRule,key);
  assert.deepEqual(rule,source==='usb'?{op:'<',then:'warning',otherwise:'OK'}:{op:'≤',then:'OK',otherwise:'warning'});
  await page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));Object.assign(s,{x:29,y:41,botB:true});localStorage.setItem(k,JSON.stringify(s))},key);
  await page.reload();await btn('Try control program').click({timeout:30000});await page.getByRole('heading',{name:'DECISION SIMULATOR'}).waitFor();
  let threshold=source==='usb'?100:30,unit=source==='usb'?'':' °C';
  await btn('Reading '+(threshold-1)+unit).click();assert.equal(await page.locator('.control-leds').getAttribute('aria-label'),source==='usb'?'Warning cross':'OK check mark');
  await btn('Reading '+threshold+unit).click();assert.equal(await page.locator('.control-leds').getAttribute('aria-label'),'OK check mark');
  await btn('Reading '+(threshold+1)+unit).click();assert.equal(await page.locator('.control-leds').getAttribute('aria-label'),source==='usb'?'OK check mark':'Warning cross');
  await btn('MakeCode JavaScript').click();assert.match(await page.locator('.code-text').innerText(),source==='usb'?/input.lightLevel\(\)/:/input.temperature\(\)/);
  if(source==='battery')assert.match(await page.locator('.code-text').innerText(),/reading <= 30/);
  await dlg.evaluate(e=>e.scrollTop=0);await page.screenshot({path:path.join(out,'3-'+width+'x'+height+'-simulator.png')});
  await btn('Return to world').click();await dlg.waitFor({state:'hidden'});
  assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).controlRule,key),rule);
  // Walk onto each of the physical boundary-test pads without a modal.
  for(let i=0;i<3;i++){
   await page.evaluate(({k,i})=>{let s=JSON.parse(localStorage.getItem(k));Object.assign(s,{x:19+i*3,y:51});localStorage.setItem(k,JSON.stringify(s))},{k:key,i});
   await page.reload();await page.waitForFunction(()=>document.querySelector('#mission')?.textContent?.includes('Optional:'));
   await page.keyboard.press('ArrowRight');
   const msg=(source==='usb'?i===0:i===2)?'WARNING':'OK';
   await page.waitForFunction(msg=>document.querySelector('#mission')?.textContent?.includes('→ '+msg),msg);
   await page.screenshot({path:path.join(out,'3-'+width+'x'+height+'-floor-pad-'+i+'.png')});
   assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).controlRule,key),rule);
  }
  const baseline=await page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));return JSON.stringify([s.controlRule,s.answers,s.reg,s.target,s.interface,s.rail,s.arc,s.finale])},key);
  for(let i=0;i<2;i++){
   await page.evaluate(({k,i})=>{let s=JSON.parse(localStorage.getItem(k));Object.assign(s,{x:19,y:51+i});localStorage.setItem(k,JSON.stringify(s))},{k:key,i});
   await page.reload();await page.waitForFunction(()=>document.querySelector('#mission')?.textContent?.includes('Optional: predict the beacon'));
   await page.keyboard.press('ArrowLeft');
   let value=source==='usb'?[85,145][i]:[24,33][i],expected=(source==='usb'?i===0:i===1)?'WARNING':'OK';
   await page.waitForFunction(({value,expected})=>{let t=document.querySelector('#mission')?.textContent||'';return t.includes('Service beacon')&&t.includes(String(value))&&t.includes('→ '+expected)},{value,expected});
   await page.screenshot({path:path.join(out,'3-'+width+'x'+height+'-beacon-'+i+'.png')});
   assert.equal(await page.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k));return JSON.stringify([s.controlRule,s.answers,s.reg,s.target,s.interface,s.rail,s.arc,s.finale])},key),baseline);
  }

  assert.deepEqual(await page.evaluate(()=>[localStorage.getItem('ttc-lostsignal-chapter1-expanded-v2'),localStorage.getItem('ttc-lostsignal-chapter2-v1')]),['{"complete":true}','{"complete":true}']);
  await btn('Journal').click();await btn('Chapters').click();assert(await page.getByRole('button',{name:/03\s+Control Room · current/}).isDisabled());assert(await page.getByRole('button',{name:/01\s+Power Station/}).isEnabled());assert(await page.getByRole('button',{name:/02\s+Processor Core/}).isEnabled());assert.deepEqual(errors,[]);
  console.log('PASS chapter3',width+'x'+height,source,'actual entry, rule boundary/alternative branch, rendered LED output, code, touch targets, save isolation, chapter navigation');
  if(width===320||width===768){await checkNewMath(page,key,3,width,height);await checkSharedMath(page,key,3,width,height);await checkCoding(page,key,3,width,height)}
  await context.close();
 }

 // Chapter 4: actual browser interaction at small-phone and portrait tablet sizes.
 for(const [width,height,source] of [[320,568,'usb'],[768,1024,'battery']]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const key='ttc-lostsignal-chapter4-v1',btn=name=>page.getByRole('button',{name,exact:true}),dlg=page.locator('#dialog');
  await page.goto(url+'?chapter=4');await btn('Enter the Memory Vault').click({timeout:30000});await dlg.waitFor({state:'hidden'});
  assert.match(await page.title(),/Chapter 04/);
  const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  async function place(x,y,flags={}){await page.evaluate(({key,x,y,flags})=>{let s=JSON.parse(localStorage.getItem(key));Object.assign(s,{x,y,...flags});localStorage.setItem(key,JSON.stringify(s))},{key,x,y,flags});await page.reload()}
  async function screen(name){const d=await dlg.evaluate(e=>({w:e.clientWidth,scroll:e.scrollWidth,r:e.getBoundingClientRect().toJSON()}));assert(d.scroll<=d.w+2&&d.r.left>=0&&d.r.right<=width+1&&d.r.top>=0&&d.r.bottom<=height+1,JSON.stringify(d));await dlg.evaluate(e=>e.scrollTop=0);await page.screenshot({path:path.join(out,'4-'+width+'x'+height+'-'+name+'.png')})}
  await page.locator('#map-button').click();await page.getByRole('heading',{name:'EXPLORATION MAP'}).waitFor();await screen('map');await btn('Return to world').click();
  await place(19,14,{source,toolkit:true,bridge:true});await btn('Build a record').click({timeout:30000});await page.getByRole('heading',{name:'ARRAY WORKBENCH'}).waitFor();await screen('array');
  assert(await btn('Continue to checks').isDisabled());for(let i=0;i<5;i++)await btn('Capture next reading').click();assert.equal(await page.locator('.mem-value b').count(),5);await btn('Continue to checks').click();
  const bank=JSON.parse(fs.readFileSync(path.join(root,'assets/quiz/questions.json'),'utf8')),qs=Object.values(bank.weeks).flatMap(w=>w.questions||[]);
  for(let [i,id] of ['w10-q1','w10-q2','w10-q3'].entries()){let q=qs.find(q=>q.id===id);await btn(q.options[(q.correct+1)%q.options.length]).click();assert(!(await state()).answers.includes(id));await btn(q.options[q.correct]).click();await btn(i===2?'Finish checks':'Next check').click()}
  await btn('Return to world').click();assert((await state()).io);
  await place(4,14,{botA:true});await btn('Read by index').click({timeout:30000});await screen('index');for(let i of [4,0,2,1,3])await btn('Read ['+i+']').click();await btn('Confirm index test').click();await dlg.waitFor({state:'hidden'});assert((await state()).selector);
  await place(4,29);await btn('Step through data').click({timeout:30000});await btn('SET total TO reading').click();for(let i=0;i<5;i++)await btn('Step once').click();assert(await btn('Accept working loop').isDisabled());await btn('CHANGE total BY reading').click();for(let i=0;i<5;i++)await btn('Step once').click();await screen('loop');await btn('Accept working loop').click();await dlg.waitFor({state:'hidden'});assert((await state()).reg);
  await place(19,29,{botB:true,rail:true});await btn('Test volatile memory').click({timeout:30000});for(let i=0;i<3;i++)await btn('Capture RAM reading').click();await btn('Switch simulated power off').click();assert(await btn('Confirm RAM test').isDisabled());await btn('Switch simulated power on').click();assert((await dlg.innerText()).includes('RAM array · empty'));await screen('ram');await btn('Confirm RAM test').click();
  await place(19,46);await btn('Test stored data').click({timeout:30000});for(let i=0;i<3;i++)await btn('Log next reading').click();await btn('Switch simulated power off').click();await btn('Switch simulated power on').click();assert((await dlg.innerText()).includes('RAM array · empty'));assert.match(await dlg.innerText(),source==='usb'?/Flash log · 65\s*\|\s*120\s*\|\s*80/:/Flash log · 21\s*\|\s*24\s*\|\s*19/);await screen('flash');await btn('Confirm flash log test').click();
  await checkSharedMath(page,key,4,width,height);await checkCoding(page,key,4,width,height);assert.deepEqual(errors,[]);
  await context.close()
 }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
