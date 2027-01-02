
'use strict';
const ART_KEYS=["power_panel", "battery_cabinet", "ups_cabinet", "control_console", "soldering_station", "network_rack", "bench_psu", "oscilloscope", "motor_driver", "tool_caddy", "kvm_console", "rover_robot", "tracked_robot", "scope0", "scope1", "scope2", "scope3", "scope4", "scope5", "scope6", "scope7"], QUESTION_IDS=["w1-q1", "w1-q2", "w1-q5", "w1-q6", "w1-q7", "w1-q9", "w1-q10"], LOCAL_KEY='ttc-lost-signal-art-v1', MAX_IMPORT=3*1024*1024;
const OPTIONAL_ART_KEYS=["owned_stage_light","owned_ssd_m2","owned_battery_aa","owned_parts_cabinet","owned_patch_panel","owned_microcontroller_board","owned_parts_tray_full","owned_test_bench","owned_logic_analyzer","owned_crew_laptop","owned_rack_42u","owned_storage_array","owned_servo_motor","owned_dc_motor","owned_relay_module","owned_oled_module","owned_multimeter","owned_populated_pcb","owned_arcade_upright","owned_bartop_arcade","owned_battery_holder","owned_cartridge_console"];
const CHAPTER2_IDS=["w1-q9","w1-q3","w2-q1","w2-q3","w1-q11","w4-q1","w4-q2","w4-q6"];
const FIELD_PROFILES={"1":[{"id":"fieldSensor","x":7,"y":20,"label":"SENSOR FIELD CHECK","gate":"selector","topic":"Inputs and event-driven monitoring","pool":["w2-q7","w1-q12","w1-q8","w2-q3"]},{"id":"fieldProgram","x":26,"y":9,"label":"PROGRAM FIELD CHECK","gate":"quiz","topic":"Sequence, start-up and repeated output","pool":["w1-q3","w1-q4","w1-q11","w5-q1","w5-q3","w13-q1"]}],"2":[{"id":"fieldEvents","x":8,"y":2,"label":"EVENT FIELD CHECK","gate":"selector","topic":"Startup, events and repeated tasks","pool":["w1-q4","w1-q8","w1-q12","w2-q7","w2-q8","w5-q1","w5-q3","w13-q3"]},{"id":"fieldLink","x":13,"y":14,"label":"DATA LINK FIELD CHECK","gate":"reg","topic":"Recall from Chapter 1: simulation and USB data","pool":["w1-q7","w1-q10"]},{"id":"fieldMemory","x":7,"y":8,"label":"COUNTER FIELD CHECK","gate":"usbquiz","topic":"Tracing variables and arithmetic in sequence","pool":["w2-q12","w4-q5","w4-q12","w12-q1","w5-q2"]}],"3":[{"id":"fieldEvents3","x":27,"y":16,"label":"EVENT FIELD CHECK","gate":"io","topic":"Events and input","pool":["w1-q2","w1-q4","w2-q3","w13-q4"]},{"id":"fieldInputs3","x":27,"y":29,"label":"INPUT FIELD CHECK","gate":"selector","topic":"Light and temperature","pool":["w4-q4","w4-q7","w12-q4","w7-q9","w13-q2"]},{"id":"fieldLogic3","x":10,"y":51,"label":"LOGIC FIELD CHECK","gate":"quiz","topic":"Comparisons and logic","pool":["w3-q2","w3-q5","w4-q10","w4-q11","w3-q3","w3-q7","w3-q10","w3-q11","w6-q5"]}],"4":[{"id":"fieldArrays4","x":27,"y":17,"label":"ARRAY FIELD CHECK","gate":"io","topic":"Array indexes and values","pool":["w10-q4","w10-q7","w5-q3","w10-q11"]},{"id":"fieldLoops4","x":10,"y":31,"label":"ITERATION FIELD CHECK","gate":"reg","topic":"Repeated instructions and stored data","pool":["w5-q5","w5-q9","w6-q6","w8-q10","w9-q2","w12-q3","w13-q5","w13-q6"]},{"id":"fieldData4","x":27,"y":53,"label":"DATA FIELD CHECK","gate":"interface","topic":"Processing stored readings","pool":["w9-q4","w11-q12","w4-q12","w7-q3"]}]};
const CHAPTER4_IDS=["w10-q1","w10-q2","w10-q3","w10-q5","w10-q6","w5-q2","w8-q3","w9-q7","w10-q12","w4-q1"];
const CHAPTER3_IDS=["w1-q8","w2-q7","w2-q8","w3-q1","w3-q4","w3-q8","w4-q3","w4-q8","w4-q9","w3-q12"];
const CHAPTER_NUMBER=(()=>{try{let n=new URL(location.href).searchParams.get('chapter');let v=n===null?localStorage.getItem('ttc-lostsignal-active-chapter'):n;return ['2','3','4'].includes(v)?Number(v):1}catch{return 1}})();
try{localStorage.setItem('ttc-lostsignal-active-chapter',String(CHAPTER_NUMBER))}catch{}
const status=document.getElementById('art-status');
function readLocal(){try{const raw=localStorage.getItem(LOCAL_KEY);if(!raw||raw.length>MAX_IMPORT)return {};const o=JSON.parse(raw);return safeSprites(o.sprites)}catch{return {}}}
function safeSprites(o){if(!o||typeof o!=='object'||Array.isArray(o))return {};const result={};for(const k of [...ART_KEYS,...OPTIONAL_ART_KEYS]){const v=o[k];if(typeof v==='string'&&v.length<200000&&/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(v))result[k]=v}return result}
function checkPng(src,k){return new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>{if(im.naturalWidth!==im.naturalHeight||![32,64].includes(im.naturalWidth)){reject(Error('Unexpected sprite dimensions for '+k));return}resolve()};im.onerror=()=>reject(Error('Invalid PNG '+k));im.src=src})}
const local=readLocal();
status.textContent=Object.keys(local).length?(OPTIONAL_ART_KEYS.some(k=>local[k])?'Expanded private artwork installed · '+Object.keys(local).length+' sprite entries.':'Private artwork installed on this device.'):'Original / CC0 artwork (default).';
document.getElementById('art-file').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>MAX_IMPORT)throw Error('Artwork file too large.');const pack=JSON.parse(await file.text());if(pack.format!=='ttc-lost-signal-local-art-v1')throw Error('Not the Lost Signal local artwork file.');const clean=safeSprites(pack.sprites);if(!ART_KEYS.every(k=>Object.hasOwn(clean,k))||Object.keys(pack.sprites||{}).some(k=>[...ART_KEYS,...OPTIONAL_ART_KEYS].includes(k)&&!Object.hasOwn(clean,k)))throw Error('Wrong or incomplete artwork file.');await Promise.all(Object.entries(clean).map(([k,v])=>checkPng(v,k)));localStorage.setItem(LOCAL_KEY,JSON.stringify({sprites:clean}));status.textContent='Installed locally. Reload to use your licensed artwork.';document.getElementById('art-reload').hidden=false}catch(err){status.textContent='Artwork not installed: '+err.message}});
document.getElementById('art-clear').onclick=()=>{try{localStorage.removeItem(LOCAL_KEY)}catch{};location.reload()};
document.getElementById('art-reload').onclick=()=>location.reload();
if('serviceWorker' in navigator){
 const off=document.getElementById('offline-status');
 const runtimeURL=document.currentScript.src; const currentOffline=async()=>{try{
  const ok=await caches.match(runtimeURL);
  off.textContent=ok?'Offline cache ready (after first load).':'Preparing this version for offline use…';
 }catch{off.textContent='Offline caching unavailable; online play still works.'}};
 navigator.serviceWorker.addEventListener('controllerchange',currentOffline);
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(async registration=>{
  await navigator.serviceWorker.ready;
  // A rapid reopen may still be controlled by yesterday's worker.
  if(!registration.installing&&!registration.waiting&&!(await caches.match(runtimeURL)))await registration.update();
  await currentOffline()
 }).catch(()=>{off.textContent='Offline caching unavailable; online play still works.'});
}
// RELEASE DETECTION START
function releaseFile(markup){
 let match=String(markup).match(/<script\b[^>]*\bsrc=["']\.\/(game-[a-f0-9]{12}\.js)["']/i);return match?match[1]:null
}
function releaseDiff(current,markup){let next=releaseFile(markup);return next?next!==current?next:'current':null}
// RELEASE DETECTION END
const activeRelease=new URL(document.currentScript.src,location.href).pathname.split('/').pop();
const updateButton=document.getElementById('check-update'),reloadUpdate=document.getElementById('reload-update'),updateResult=document.getElementById('update-result'),settingsSummary=document.querySelector('.local-settings summary'),updateChip=document.getElementById('update-chip');
let lastCheck=0,checking=false,nextRelease=null;
function announceUpdate(found){
 nextRelease=found;
 reloadUpdate.hidden=!found;updateChip.hidden=!found;
 settingsSummary.textContent=found?'Install / settings · Update ready':'Install / settings'
}
async function checkGameUpdate(manual=false){
 if(checking)return;if(!navigator.onLine){if(manual)updateResult.textContent='Connect to the internet to check for a new version.';return}
 checking=true;lastCheck=Date.now();updateButton.disabled=true;if(manual)updateResult.textContent='Checking the latest release…';
 let cancel=new AbortController(),timer=setTimeout(()=>cancel.abort(),7000);
 try{
  let res=await fetch(new URL('./index.html?update-check='+Date.now(),location.href),{cache:'no-store',signal:cancel.signal});
  if(!res.ok)throw Error('Network unavailable');
  let result=releaseDiff(activeRelease,await res.text());if(!result)throw Error('Release could not be confirmed');
  if(result==='current'){announceUpdate(null);updateResult.textContent='You have the latest version.'}
  else{announceUpdate(result);updateResult.textContent='A new version is available. Update when you’re ready; your saved progress stays.'}
 }catch{if(manual)updateResult.textContent='Could not check for updates. Please try again online.'}
 finally{clearTimeout(timer);checking=false;updateButton.disabled=false;updateButton.textContent='Check for update'}
}
let doingReload=false;
async function applyGameUpdate(){
 if(!nextRelease||doingReload)return;
 if(!navigator.onLine){updateResult.textContent='Reconnect to the internet before updating.';return}
 doingReload=true;reloadUpdate.disabled=true;updateChip.disabled=true;updateResult.textContent='Updating… Your saved progress is kept.';
 // The new immutable entry and scoped worker can load over the old cache. Do not delete local data.
 try{if('serviceWorker' in navigator){let registration=await navigator.serviceWorker.getRegistration();if(registration)await Promise.race([registration.update(),new Promise(r=>setTimeout(r,1200))])}}catch{}
 // Use a fresh navigation URL inside the installed scope. Old worker handles navigation network-first.
 let url=new URL('./',location.href);url.searchParams.set('chapter',String(CHAPTER_NUMBER));url.searchParams.set('release',nextRelease.slice(5,-3));location.replace(url.href)
}
updateButton.onclick=()=>checkGameUpdate(true);reloadUpdate.onclick=applyGameUpdate;
updateChip.onclick=()=>{let settings=document.querySelector('.local-settings');settings.open=true;settings.scrollIntoView({block:'center',behavior:'smooth'})};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-lastCheck>60000)checkGameUpdate(false)});
window.addEventListener('online',()=>checkGameUpdate(false));

async function startAdventure(){
 const responses=await Promise.all([fetch('./art-72756492e0df.json'),fetch('/assets/quiz/questions.json',{cache:'no-cache'}),fetch('./dungeon-art-6360982f59fe.json')]);if(responses.some(r=>!r.ok))throw Error('Game data could not load.');
 const [base,bank,dungeonArt]=await Promise.all(responses.map(r=>r.json()));
 const map=new Map(Object.values(bank.weeks||{}).filter(w=>!w.locked).flatMap(w=>w.questions||[]).map(q=>[q.id,q]));
 const mainIds=CHAPTER_NUMBER===4?CHAPTER4_IDS:CHAPTER_NUMBER===3?CHAPTER3_IDS:CHAPTER_NUMBER===2?CHAPTER2_IDS:QUESTION_IDS;
 const canonicalQuestions=mainIds.map(id=>{let q=map.get(id);if(!q)throw Error('Canonical question unavailable: '+id);return q});
 for(let id of new Set(FIELD_PROFILES[CHAPTER_NUMBER].flatMap(s=>s.pool)))if(!mainIds.includes(id)&&map.has(id))canonicalQuestions.push(map.get(id));
 // The visual bank has no questions or answers: only renderer images keyed by the exact canonical source.
 const makecodeVisuals=await fetch('./makecode-visuals-55d59aa71fac.json').then(r=>r.ok?r.json():null).then(v=>v?.format==='ttc-makecode-visuals-v1'?v.images:{}).catch(()=>({}));
 const processorArt=CHAPTER_NUMBER>=2?await (await fetch('./processor-art-f186179a68b8.json')).json():{};
 const publicAndLocalArt={...base,...dungeonArt,...processorArt,...local};
 
const SRC=publicAndLocalArt,CFG={"cols":60,"rows":36,"floors":{"1,1":0,"2,1":0,"3,1":0,"4,1":0,"5,1":0,"6,1":0,"7,1":0,"8,1":0,"9,1":0,"1,2":0,"2,2":0,"3,2":0,"4,2":0,"5,2":0,"6,2":0,"7,2":0,"8,2":0,"9,2":0,"1,3":0,"2,3":0,"3,3":0,"4,3":0,"5,3":0,"6,3":0,"7,3":0,"8,3":0,"9,3":0,"1,4":0,"2,4":0,"3,4":0,"4,4":0,"5,4":0,"6,4":0,"7,4":0,"8,4":0,"9,4":0,"1,5":0,"2,5":0,"3,5":0,"4,5":0,"5,5":0,"6,5":0,"7,5":0,"8,5":0,"9,5":0,"1,19":2,"2,19":2,"3,19":2,"4,19":2,"5,19":2,"6,19":2,"7,19":2,"8,19":2,"9,19":2,"1,20":2,"2,20":2,"3,20":2,"4,20":2,"5,20":2,"6,20":2,"7,20":2,"8,20":2,"9,20":2,"1,21":2,"2,21":2,"3,21":2,"4,21":2,"5,21":2,"6,21":2,"7,21":2,"8,21":2,"9,21":2,"1,22":2,"2,22":2,"3,22":2,"4,22":2,"5,22":2,"6,22":2,"7,22":2,"8,22":2,"9,22":2,"1,23":2,"2,23":2,"3,23":2,"4,23":2,"5,23":2,"6,23":2,"7,23":2,"8,23":2,"9,23":2,"11,19":3,"12,19":3,"13,19":3,"14,19":3,"15,19":3,"16,19":3,"17,19":3,"18,19":3,"11,20":3,"12,20":3,"13,20":3,"14,20":3,"15,20":3,"16,20":3,"17,20":3,"18,20":3,"11,21":3,"12,21":3,"13,21":3,"14,21":3,"15,21":3,"16,21":3,"17,21":3,"18,21":3,"11,22":3,"12,22":3,"13,22":3,"14,22":3,"15,22":3,"16,22":3,"17,22":3,"18,22":3,"11,23":3,"12,23":3,"13,23":3,"14,23":3,"15,23":3,"16,23":3,"17,23":3,"18,23":3,"1,7":0,"2,7":0,"3,7":0,"4,7":0,"5,7":0,"6,7":0,"7,7":0,"8,7":0,"9,7":0,"1,8":0,"2,8":0,"3,8":0,"4,8":0,"5,8":0,"6,8":0,"7,8":0,"8,8":0,"9,8":0,"1,9":0,"2,9":0,"3,9":0,"4,9":0,"5,9":0,"6,9":0,"7,9":0,"8,9":0,"9,9":0,"1,10":0,"2,10":0,"3,10":0,"4,10":0,"5,10":0,"6,10":0,"7,10":0,"8,10":0,"9,10":0,"1,11":0,"2,11":0,"3,11":0,"4,11":0,"5,11":0,"6,11":0,"7,11":0,"8,11":0,"9,11":0,"1,12":0,"2,12":0,"3,12":0,"4,12":0,"5,12":0,"6,12":0,"7,12":0,"8,12":0,"9,12":0,"1,13":0,"2,13":0,"3,13":0,"4,13":0,"5,13":0,"6,13":0,"7,13":0,"8,13":0,"9,13":0,"1,14":0,"2,14":0,"3,14":0,"4,14":0,"5,14":0,"6,14":0,"7,14":0,"8,14":0,"9,14":0,"1,15":0,"2,15":0,"3,15":0,"4,15":0,"5,15":0,"6,15":0,"7,15":0,"8,15":0,"9,15":0,"1,16":0,"2,16":0,"3,16":0,"4,16":0,"5,16":0,"6,16":0,"7,16":0,"8,16":0,"9,16":0,"1,17":0,"2,17":0,"3,17":0,"4,17":0,"5,17":0,"6,17":0,"7,17":0,"8,17":0,"9,17":0,"11,8":1,"12,8":1,"13,8":1,"14,8":1,"15,8":1,"16,8":1,"17,8":1,"18,8":1,"11,9":1,"12,9":1,"13,9":1,"14,9":1,"15,9":1,"16,9":1,"17,9":1,"18,9":1,"11,10":1,"12,10":1,"13,10":1,"14,10":1,"15,10":1,"16,10":1,"17,10":1,"18,10":1,"11,11":1,"12,11":1,"13,11":1,"14,11":1,"15,11":1,"16,11":1,"17,11":1,"18,11":1,"11,12":1,"12,12":1,"13,12":1,"14,12":1,"15,12":1,"16,12":1,"17,12":1,"18,12":1,"11,13":1,"12,13":1,"13,13":1,"14,13":1,"15,13":1,"16,13":1,"17,13":1,"18,13":1,"11,14":1,"12,14":1,"13,14":1,"14,14":1,"15,14":1,"16,14":1,"17,14":1,"18,14":1,"11,15":1,"12,15":1,"13,15":1,"14,15":1,"15,15":1,"16,15":1,"17,15":1,"18,15":1,"11,16":1,"12,16":1,"13,16":1,"14,16":1,"15,16":1,"16,16":1,"17,16":1,"18,16":1,"20,8":2,"21,8":2,"22,8":2,"23,8":2,"24,8":2,"25,8":2,"26,8":2,"27,8":2,"28,8":2,"20,9":2,"21,9":2,"22,9":2,"23,9":2,"24,9":2,"25,9":2,"26,9":2,"27,9":2,"28,9":2,"20,10":2,"21,10":2,"22,10":2,"23,10":2,"24,10":2,"25,10":2,"26,10":2,"27,10":2,"28,10":2,"20,11":2,"21,11":2,"22,11":2,"23,11":2,"24,11":2,"25,11":2,"26,11":2,"27,11":2,"28,11":2,"20,12":2,"21,12":2,"22,12":2,"23,12":2,"24,12":2,"25,12":2,"26,12":2,"27,12":2,"28,12":2,"20,13":2,"21,13":2,"22,13":2,"23,13":2,"24,13":2,"25,13":2,"26,13":2,"27,13":2,"28,13":2,"20,14":2,"21,14":2,"22,14":2,"23,14":2,"24,14":2,"25,14":2,"26,14":2,"27,14":2,"28,14":2,"20,15":2,"21,15":2,"22,15":2,"23,15":2,"24,15":2,"25,15":2,"26,15":2,"27,15":2,"28,15":2,"20,16":2,"21,16":2,"22,16":2,"23,16":2,"24,16":2,"25,16":2,"26,16":2,"27,16":2,"28,16":2,"20,1":3,"21,1":3,"22,1":3,"23,1":3,"24,1":3,"25,1":3,"26,1":3,"27,1":3,"28,1":3,"29,1":3,"20,2":3,"21,2":3,"22,2":3,"23,2":3,"24,2":3,"25,2":3,"26,2":3,"27,2":3,"28,2":3,"29,2":3,"20,3":3,"21,3":3,"22,3":3,"23,3":3,"24,3":3,"25,3":3,"26,3":3,"27,3":3,"28,3":3,"29,3":3,"20,4":3,"21,4":3,"22,4":3,"23,4":3,"24,4":3,"25,4":3,"26,4":3,"27,4":3,"28,4":3,"29,4":3,"20,5":3,"21,5":3,"22,5":3,"23,5":3,"24,5":3,"25,5":3,"26,5":3,"27,5":3,"28,5":3,"29,5":3,"20,19":4,"21,19":4,"22,19":4,"23,19":4,"24,19":4,"25,19":4,"26,19":4,"27,19":4,"28,19":4,"29,19":4,"20,20":4,"21,20":4,"22,20":4,"23,20":4,"24,20":4,"25,20":4,"26,20":4,"27,20":4,"28,20":4,"29,20":4,"20,21":4,"21,21":4,"22,21":4,"23,21":4,"24,21":4,"25,21":4,"26,21":4,"27,21":4,"28,21":4,"29,21":4,"20,22":4,"21,22":4,"22,22":4,"23,22":4,"24,22":4,"25,22":4,"26,22":4,"27,22":4,"28,22":4,"29,22":4,"20,23":4,"21,23":4,"22,23":4,"23,23":4,"24,23":4,"25,23":4,"26,23":4,"27,23":4,"28,23":4,"29,23":4,"11,1":1,"12,1":1,"13,1":1,"14,1":1,"15,1":1,"16,1":1,"17,1":1,"18,1":1,"11,2":1,"12,2":1,"13,2":1,"14,2":1,"15,2":1,"16,2":1,"17,2":1,"18,2":1,"11,3":1,"12,3":1,"13,3":1,"14,3":1,"15,3":1,"16,3":1,"17,3":1,"18,3":1,"11,4":1,"12,4":1,"13,4":1,"14,4":1,"15,4":1,"16,4":1,"17,4":1,"18,4":1,"11,5":1,"12,5":1,"13,5":1,"14,5":1,"15,5":1,"16,5":1,"17,5":1,"18,5":1,"10,11":0,"10,12":0,"19,11":2,"19,12":2,"24,6":3,"25,6":3,"24,7":3,"25,7":3,"24,17":4,"25,17":4,"24,18":4,"25,18":4,"14,6":1,"15,6":1,"14,7":1,"15,7":1,"5,6":0,"6,6":0,"5,18":2,"6,18":2,"14,17":3,"15,17":3,"14,18":3,"15,18":3,"34,1":5,"35,1":5,"36,1":5,"37,1":5,"38,1":5,"39,1":5,"40,1":5,"34,2":5,"35,2":5,"36,2":5,"37,2":5,"38,2":5,"39,2":5,"40,2":5,"34,3":5,"35,3":5,"36,3":5,"37,3":5,"38,3":5,"39,3":5,"40,3":5,"34,4":5,"35,4":5,"36,4":5,"37,4":5,"38,4":5,"39,4":5,"40,4":5,"34,5":5,"35,5":5,"36,5":5,"37,5":5,"38,5":5,"39,5":5,"40,5":5,"34,6":5,"35,6":5,"36,6":5,"37,6":5,"38,6":5,"39,6":5,"40,6":5,"42,1":5,"43,1":5,"44,1":5,"45,1":5,"46,1":5,"47,1":5,"48,1":5,"49,1":5,"42,2":5,"43,2":5,"44,2":5,"45,2":5,"46,2":5,"47,2":5,"48,2":5,"49,2":5,"42,3":5,"43,3":5,"44,3":5,"45,3":5,"46,3":5,"47,3":5,"48,3":5,"49,3":5,"42,4":5,"43,4":5,"44,4":5,"45,4":5,"46,4":5,"47,4":5,"48,4":5,"49,4":5,"42,5":5,"43,5":5,"44,5":5,"45,5":5,"46,5":5,"47,5":5,"48,5":5,"49,5":5,"42,6":5,"43,6":5,"44,6":5,"45,6":5,"46,6":5,"47,6":5,"48,6":5,"49,6":5,"42,8":5,"43,8":5,"44,8":5,"45,8":5,"46,8":5,"47,8":5,"48,8":5,"49,8":5,"42,9":5,"43,9":5,"44,9":5,"45,9":5,"46,9":5,"47,9":5,"48,9":5,"49,9":5,"42,10":5,"43,10":5,"44,10":5,"45,10":5,"46,10":5,"47,10":5,"48,10":5,"49,10":5,"42,11":5,"43,11":5,"44,11":5,"45,11":5,"46,11":5,"47,11":5,"48,11":5,"49,11":5,"42,12":5,"43,12":5,"44,12":5,"45,12":5,"46,12":5,"47,12":5,"48,12":5,"49,12":5,"51,1":5,"52,1":5,"53,1":5,"54,1":5,"55,1":5,"56,1":5,"57,1":5,"51,2":5,"52,2":5,"53,2":5,"54,2":5,"55,2":5,"56,2":5,"57,2":5,"51,3":5,"52,3":5,"53,3":5,"54,3":5,"55,3":5,"56,3":5,"57,3":5,"51,4":5,"52,4":5,"53,4":5,"54,4":5,"55,4":5,"56,4":5,"57,4":5,"51,5":5,"52,5":5,"53,5":5,"54,5":5,"55,5":5,"56,5":5,"57,5":5,"51,6":5,"52,6":5,"53,6":5,"54,6":5,"55,6":5,"56,6":5,"57,6":5,"34,8":5,"35,8":5,"36,8":5,"37,8":5,"38,8":5,"39,8":5,"40,8":5,"34,9":5,"35,9":5,"36,9":5,"37,9":5,"38,9":5,"39,9":5,"40,9":5,"34,10":5,"35,10":5,"36,10":5,"37,10":5,"38,10":5,"39,10":5,"40,10":5,"34,11":5,"35,11":5,"36,11":5,"37,11":5,"38,11":5,"39,11":5,"40,11":5,"34,12":5,"35,12":5,"36,12":5,"37,12":5,"38,12":5,"39,12":5,"40,12":5,"51,8":5,"52,8":5,"53,8":5,"54,8":5,"55,8":5,"56,8":5,"57,8":5,"51,9":5,"52,9":5,"53,9":5,"54,9":5,"55,9":5,"56,9":5,"57,9":5,"51,10":5,"52,10":5,"53,10":5,"54,10":5,"55,10":5,"56,10":5,"57,10":5,"51,11":5,"52,11":5,"53,11":5,"54,11":5,"55,11":5,"56,11":5,"57,11":5,"51,12":5,"52,12":5,"53,12":5,"54,12":5,"55,12":5,"56,12":5,"57,12":5,"41,3":5,"41,4":5,"50,3":5,"50,4":5,"45,7":5,"46,7":5,"36,7":5,"37,7":5,"54,7":5,"55,7":5,"34,15":6,"35,15":6,"36,15":6,"37,15":6,"38,15":6,"39,15":6,"40,15":6,"34,16":6,"35,16":6,"36,16":6,"37,16":6,"38,16":6,"39,16":6,"40,16":6,"34,17":6,"35,17":6,"36,17":6,"37,17":6,"38,17":6,"39,17":6,"40,17":6,"34,18":6,"35,18":6,"36,18":6,"37,18":6,"38,18":6,"39,18":6,"40,18":6,"34,19":6,"35,19":6,"36,19":6,"37,19":6,"38,19":6,"39,19":6,"40,19":6,"34,20":6,"35,20":6,"36,20":6,"37,20":6,"38,20":6,"39,20":6,"40,20":6,"42,15":6,"43,15":6,"44,15":6,"45,15":6,"46,15":6,"47,15":6,"48,15":6,"49,15":6,"42,16":6,"43,16":6,"44,16":6,"45,16":6,"46,16":6,"47,16":6,"48,16":6,"49,16":6,"42,17":6,"43,17":6,"44,17":6,"45,17":6,"46,17":6,"47,17":6,"48,17":6,"49,17":6,"42,18":6,"43,18":6,"44,18":6,"45,18":6,"46,18":6,"47,18":6,"48,18":6,"49,18":6,"42,19":6,"43,19":6,"44,19":6,"45,19":6,"46,19":6,"47,19":6,"48,19":6,"49,19":6,"42,20":6,"43,20":6,"44,20":6,"45,20":6,"46,20":6,"47,20":6,"48,20":6,"49,20":6,"42,22":6,"43,22":6,"44,22":6,"45,22":6,"46,22":6,"47,22":6,"48,22":6,"49,22":6,"42,23":6,"43,23":6,"44,23":6,"45,23":6,"46,23":6,"47,23":6,"48,23":6,"49,23":6,"42,24":6,"43,24":6,"44,24":6,"45,24":6,"46,24":6,"47,24":6,"48,24":6,"49,24":6,"42,25":6,"43,25":6,"44,25":6,"45,25":6,"46,25":6,"47,25":6,"48,25":6,"49,25":6,"42,26":6,"43,26":6,"44,26":6,"45,26":6,"46,26":6,"47,26":6,"48,26":6,"49,26":6,"51,15":6,"52,15":6,"53,15":6,"54,15":6,"55,15":6,"56,15":6,"57,15":6,"51,16":6,"52,16":6,"53,16":6,"54,16":6,"55,16":6,"56,16":6,"57,16":6,"51,17":6,"52,17":6,"53,17":6,"54,17":6,"55,17":6,"56,17":6,"57,17":6,"51,18":6,"52,18":6,"53,18":6,"54,18":6,"55,18":6,"56,18":6,"57,18":6,"51,19":6,"52,19":6,"53,19":6,"54,19":6,"55,19":6,"56,19":6,"57,19":6,"51,20":6,"52,20":6,"53,20":6,"54,20":6,"55,20":6,"56,20":6,"57,20":6,"34,22":6,"35,22":6,"36,22":6,"37,22":6,"38,22":6,"39,22":6,"40,22":6,"34,23":6,"35,23":6,"36,23":6,"37,23":6,"38,23":6,"39,23":6,"40,23":6,"34,24":6,"35,24":6,"36,24":6,"37,24":6,"38,24":6,"39,24":6,"40,24":6,"34,25":6,"35,25":6,"36,25":6,"37,25":6,"38,25":6,"39,25":6,"40,25":6,"34,26":6,"35,26":6,"36,26":6,"37,26":6,"38,26":6,"39,26":6,"40,26":6,"51,22":6,"52,22":6,"53,22":6,"54,22":6,"55,22":6,"56,22":6,"57,22":6,"51,23":6,"52,23":6,"53,23":6,"54,23":6,"55,23":6,"56,23":6,"57,23":6,"51,24":6,"52,24":6,"53,24":6,"54,24":6,"55,24":6,"56,24":6,"57,24":6,"51,25":6,"52,25":6,"53,25":6,"54,25":6,"55,25":6,"56,25":6,"57,25":6,"51,26":6,"52,26":6,"53,26":6,"54,26":6,"55,26":6,"56,26":6,"57,26":6,"41,17":6,"41,18":6,"50,17":6,"50,18":6,"45,21":6,"46,21":6,"36,21":6,"37,21":6,"54,21":6,"55,21":6,"28,24":4,"29,24":4,"28,25":4,"29,25":4,"22,26":4,"23,26":4,"24,26":4,"25,26":4,"26,26":4,"27,26":4,"28,26":4,"29,26":4,"30,26":4,"22,27":4,"23,27":4,"24,27":4,"25,27":4,"26,27":4,"27,27":4,"28,27":4,"29,27":4,"30,27":4,"22,28":4,"23,28":4,"24,28":4,"25,28":4,"26,28":4,"27,28":4,"28,28":4,"29,28":4,"30,28":4,"22,29":4,"23,29":4,"24,29":4,"25,29":4,"26,29":4,"27,29":4,"28,29":4,"29,29":4,"30,29":4,"22,30":4,"23,30":4,"24,30":4,"25,30":4,"26,30":4,"27,30":4,"28,30":4,"29,30":4,"30,30":4,"22,31":4,"23,31":4,"24,31":4,"25,31":4,"26,31":4,"27,31":4,"28,31":4,"29,31":4,"30,31":4,"25,32":4,"26,32":4,"24,33":4,"25,33":4,"26,33":4,"27,33":4,"24,34":4,"25,34":4,"26,34":4,"27,34":4,"1,24":2,"1,25":2,"1,26":2,"1,27":2,"1,28":2,"1,29":2,"1,30":2,"1,31":2,"1,32":2,"2,24":2,"2,25":2,"2,26":2,"2,27":2,"2,28":2,"2,29":2,"2,30":2,"2,31":2,"2,32":2,"3,24":2,"3,25":2,"3,26":2,"3,27":2,"3,28":2,"3,29":2,"3,30":2,"3,31":2,"3,32":2,"4,24":2,"4,25":2,"4,26":2,"4,27":2,"4,28":2,"4,29":2,"4,30":2,"4,31":2,"4,32":2,"5,24":2,"5,25":2,"5,26":2,"5,27":2,"5,28":2,"5,29":2,"5,30":2,"5,31":2,"5,32":2,"6,24":2,"6,25":2,"6,26":2,"6,27":2,"6,28":2,"6,29":2,"6,30":2,"6,31":2,"6,32":2,"7,24":2,"7,25":2,"7,26":2,"7,27":2,"7,28":2,"7,29":2,"7,30":2,"7,31":2,"7,32":2,"8,24":2,"8,25":2,"8,26":2,"8,27":2,"8,28":2,"8,29":2,"8,30":2,"8,31":2,"8,32":2,"9,24":2,"9,25":2,"9,26":2,"9,27":2,"9,28":2,"9,29":2,"9,30":2,"9,31":2,"9,32":2,"11,24":3,"11,25":3,"11,26":3,"11,27":3,"11,28":3,"11,29":3,"11,30":3,"11,31":3,"12,24":3,"12,25":3,"12,26":3,"12,27":3,"12,28":3,"12,29":3,"12,30":3,"12,31":3,"13,24":3,"13,25":3,"13,26":3,"13,27":3,"13,28":3,"13,29":3,"13,30":3,"13,31":3,"14,24":3,"14,25":3,"14,26":3,"14,27":3,"14,28":3,"14,29":3,"14,30":3,"14,31":3,"15,24":3,"15,25":3,"15,26":3,"15,27":3,"15,28":3,"15,29":3,"15,30":3,"15,31":3,"16,24":3,"16,25":3,"16,26":3,"16,27":3,"16,28":3,"16,29":3,"16,30":3,"16,31":3,"17,24":3,"17,25":3,"17,26":3,"17,27":3,"17,28":3,"17,29":3,"17,30":3,"17,31":3,"18,24":3,"18,25":3,"18,26":3,"18,27":3,"18,28":3,"18,29":3,"18,30":3,"18,31":3},"rooms":[{"id":"maintenance","label":"MAINTENANCE BAY","r":[1,1,9,5],"theme":0},{"id":"training","label":"HARDWARE LAB","r":[1,19,9,32],"theme":2},{"id":"scanner","label":"SCANNER VAULT","r":[11,19,18,31],"theme":3},{"id":"source","label":"SOURCE BAY","r":[1,7,9,17],"theme":0},{"id":"diodes","label":"PROTECTION","r":[11,8,18,16],"theme":1},{"id":"reg","label":"REGULATOR","r":[20,8,28,16],"theme":2},{"id":"target","label":"MAIN CHIP \u2022 U2","r":[20,1,29,5],"theme":3},{"id":"interface","label":"USB INTERFACE \u2022 U5","r":[20,19,29,23],"theme":4},{"id":"vault","label":"SPARE LAMP VAULT","r":[11,1,18,5],"theme":1},{"id":"storeDock","label":"EMERGENCY STORES","r":[34,1,40,6],"theme":5},{"id":"storeWorkshop","label":"FUSE WORKSHOP","r":[42,1,49,6],"theme":5},{"id":"storeAnnex","label":"SERVICE TUNNEL","r":[42,8,49,12],"theme":5},{"id":"storeTreasure","label":"SECURE STORAGE","r":[51,1,57,6],"theme":5},{"id":"storeSupply","label":"SPARE PARTS","r":[34,8,40,12],"theme":5},{"id":"storeReward","label":"FLOODLIGHT CACHE","r":[51,8,57,12],"theme":5},{"id":"archiveDock","label":"SIGNAL ARCHIVE","r":[34,15,40,20],"theme":6},{"id":"archiveWorkshop","label":"PATTERN LAB","r":[42,15,49,20],"theme":6},{"id":"archiveAnnex","label":"RELAY CHAMBER","r":[42,22,49,26],"theme":6},{"id":"archiveTreasure","label":"SIGNAL STORAGE","r":[51,15,57,20],"theme":6},{"id":"archiveSupply","label":"DATA WORKBENCH","r":[34,22,40,26],"theme":6},{"id":"archiveReward","label":"REMOTE REPAIR CACHE","r":[51,22,57,26],"theme":6},{"id":"finale","r":[22,26,30,31],"label":"TRANSFER CHAMBER","theme":4},{"id":"finalAirlock","r":[24,33,27,34],"label":"TRANSMISSION","theme":4}],"objects":[{"id":"toolkit","x":2,"y":2,"w":2,"h":2,"sprite":"tool_caddy","label":"REPAIR KIT","action":"Collect repair kit","theme":0},{"id":"bridge","x":7,"y":2,"w":2,"h":2,"sprite":"control_console","label":"AUXILIARY CONDUIT","action":"Repair conduit","theme":0},{"id":"io","x":2,"y":20,"w":2,"h":2,"sprite":"control_console","label":"INPUT / OUTPUT LAB","action":"Run diagnostic","theme":2},{"x":7,"y":20,"w":2,"h":2,"sprite":"oscilloscope","theme":2},{"id":"scanner","x":14,"y":29,"w":2,"h":2,"sprite":"orange_crate","label":"SCANNER VAULT","action":"Solve puzzle","theme":3},{"id":"rail","x":24,"y":14,"w":2,"h":2,"sprite":"control_console","label":"DUAL-RAIL MONITOR","action":"Repair display","theme":2},{"id":"usb","x":3,"y":8,"w":2,"h":2,"sprite":"power_panel","label":"USB POWER","action":"Connect USB","theme":0},{"id":"battery","x":3,"y":14,"w":2,"h":2,"sprite":"battery_cabinet","label":"BATTERY","action":"Connect battery","theme":0},{"x":7,"y":8,"w":2,"h":2,"sprite":"ups_cabinet","theme":0},{"x":7,"y":15,"w":1,"h":1,"sprite":"barrel","theme":0},{"x":2,"y":11,"w":1,"h":1,"sprite":"tool_caddy","theme":0},{"id":"selector","x":13,"y":9,"w":2,"h":2,"sprite":"control_console","label":"PROTECTION CONSOLE","action":"Trace supply","theme":1},{"x":16,"y":9,"w":2,"h":2,"sprite":"soldering_station","theme":1},{"x":12,"y":14,"w":2,"h":2,"sprite":"network_rack","theme":1},{"id":"vault","x":13,"y":2,"w":2,"h":2,"sprite":"orange_crate","label":"LAMP VAULT","action":"Solve puzzle","theme":1},{"id":"cache","x":17,"y":3,"w":1,"h":1,"sprite":"mini_box","label":"SPARE PART","action":"Collect spare","theme":1},{"id":"reg","x":22,"y":9,"w":2,"h":2,"sprite":"bench_psu","label":"REGULATOR U3","action":"Restore regulator","theme":2},{"x":26,"y":9,"w":2,"h":2,"sprite":"oscilloscope","theme":2},{"x":21,"y":14,"w":2,"h":2,"sprite":"power_panel","theme":2},{"x":27,"y":14,"w":1,"h":1,"sprite":"motor_driver","theme":2},{"id":"target","x":22,"y":2,"w":2,"h":2,"sprite":"control_console","label":"TARGET U2","action":"Check main chip","theme":3},{"id":"quiz","x":27,"y":2,"w":2,"h":2,"sprite":"kvm_console","label":"DIAGNOSTIC","action":"Check knowledge","theme":3},{"id":"interface","x":22,"y":20,"w":2,"h":2,"sprite":"network_rack","label":"INTERFACE U5","action":"Check USB chip","theme":4},{"id":"usbquiz","x":27,"y":20,"w":2,"h":2,"sprite":"kvm_console","label":"USB DIAGNOSTIC","action":"Test knowledge","theme":4},{"id":"finalEntry","x":28,"y":23,"w":1,"h":1,"sprite":"mini_box","label":"TRANSFER CHAMBER","action":"View transfer briefing","theme":4,"finale":"entry"},{"x":35,"y":2,"w":1,"h":1,"sprite":"mini_box","theme":5,"portal":true,"id":"storeReturn","label":"RETURN TO STATION","action":"Return"},{"x":38,"y":2,"w":2,"h":2,"sprite":"control_console","theme":5,"id":"storeConduit","label":"RESTORE CONDUIT","action":"Repair conduit"},{"x":43,"y":2,"w":2,"h":2,"sprite":"kvm_console","theme":5,"id":"storeLogic","label":"STOCK CONTROL","action":"Solve puzzle"},{"x":47,"y":2,"w":2,"h":2,"sprite":"battery_cabinet","theme":5},{"x":43,"y":11,"w":1,"h":1,"sprite":"motor_driver","theme":5},{"x":48,"y":10,"w":1,"h":1,"sprite":"mini_box","theme":5,"pickup":true,"id":"storeSpare","label":"SPARE FUSE","action":"Collect bonus"},{"x":54,"y":9,"w":2,"h":2,"sprite":"orange_crate","theme":5,"id":"storeReward","label":"FLOODLIGHT","action":"Claim reward"},{"x":56,"y":1,"w":2,"h":1,"sprite":"network_rack","theme":5},{"x":35,"y":9,"w":2,"h":2,"sprite":"soldering_station","theme":5},{"x":39,"y":10,"w":1,"h":1,"sprite":"mini_box","theme":5,"pickup":true,"id":"storeParts","label":"REPAIR TOKEN","action":"Collect token"},{"x":52,"y":9,"w":1,"h":1,"sprite":"tool_caddy","theme":5},{"x":52,"y":2,"w":2,"h":2,"sprite":"ups_cabinet","theme":5},{"x":35,"y":16,"w":1,"h":1,"sprite":"mini_box","theme":6,"portal":true,"id":"archiveReturn","label":"RETURN TO STATION","action":"Return"},{"x":38,"y":16,"w":2,"h":2,"sprite":"control_console","theme":6,"id":"archiveConduit","label":"RESTORE DATA LOCK","action":"Repair conduit"},{"x":43,"y":16,"w":2,"h":2,"sprite":"kvm_console","theme":6,"id":"archiveLogic","label":"SIGNAL LOGIC","action":"Solve puzzle"},{"x":47,"y":16,"w":2,"h":2,"sprite":"network_rack","theme":6},{"x":43,"y":25,"w":1,"h":1,"sprite":"tool_caddy","theme":6},{"x":48,"y":24,"w":1,"h":1,"sprite":"mini_box","theme":6,"pickup":true,"id":"archiveSpare","label":"DATA CRYSTAL","action":"Collect bonus"},{"x":54,"y":23,"w":2,"h":2,"sprite":"orange_crate","theme":6,"id":"archiveReward","label":"REMOTE REPAIR MODULE","action":"Claim reward"},{"x":56,"y":15,"w":2,"h":1,"sprite":"battery_cabinet","theme":6},{"x":35,"y":23,"w":2,"h":2,"sprite":"oscilloscope","theme":6},{"x":39,"y":24,"w":1,"h":1,"sprite":"mini_box","theme":6,"pickup":true,"id":"archiveParts","label":"SIGNAL TOKEN","action":"Collect token"},{"x":52,"y":23,"w":1,"h":1,"sprite":"motor_driver","theme":6},{"x":52,"y":16,"w":2,"h":2,"sprite":"control_console","theme":6},{"x":17,"y":1,"w":1,"h":1,"sprite":"mini_box","theme":1,"portal":true,"id":"storeEnter","label":"EMERGENCY STORES","action":"Enter dungeon"},{"x":17,"y":22,"w":1,"h":1,"sprite":"mini_box","theme":3,"portal":true,"id":"archiveEnter","label":"SIGNAL ARCHIVE","action":"Enter dungeon"},{"id":"finalHardware","x":22,"y":27,"w":2,"h":1,"sprite":"mini_box","label":"HARDWARE PANEL","action":"Review hardware","theme":4,"finale":"hardware"},{"id":"finalCode","x":29,"y":27,"w":2,"h":1,"sprite":"mini_box","label":"PROGRAM PANEL","action":"Review program","theme":4,"finale":"code"},{"id":"finalLogic","x":22,"y":29,"w":2,"h":1,"sprite":"mini_box","label":"LOGIC PANEL","action":"Solve logic lock","theme":4,"finale":"logic"},{"id":"finalMath","x":29,"y":29,"w":2,"h":1,"sprite":"mini_box","label":"MATHS PANEL","action":"Solve maths lock","theme":4,"finale":"math"},{"id":"exit","x":25,"y":34,"w":2,"h":1,"sprite":"mini_box","label":"TRANSMIT REPORT","action":"Finish chapter","theme":4,"finale":"exit"},{"x":2,"y":25,"w":2,"h":2,"sprite":"power_panel","theme":2,"id":"labUsb","powerDemo":"usb","label":"VIRTUAL USB","action":"Toggle simulated USB"},{"x":7,"y":25,"w":2,"h":2,"sprite":"battery_cabinet","theme":2,"id":"labBattery","powerDemo":"battery","label":"VIRTUAL BATTERY","action":"Toggle simulated battery"},{"x":3,"y":29,"w":5,"h":2,"sprite":"control_console","theme":2,"id":"labMonitor","powerDemo":"read","label":"SUPPLY MONITOR","action":"Read supply monitor"},{"x":12,"y":25,"w":2,"h":2,"sprite":"network_rack","theme":3},{"x":16,"y":25,"w":2,"h":2,"sprite":"oscilloscope","theme":3}],"gates":[{"id":"selector","cells":[[10,11],[10,12]]},{"id":"reg","cells":[[19,11],[19,12]]},{"id":"target","cells":[[24,7],[25,7]]},{"id":"interface","cells":[[24,17],[25,17]]},{"id":"vault","cells":[[14,7],[15,7]]},{"id":"storeGate1","cells":[[41,3],[41,4]]},{"id":"storeGate2","cells":[[50,3],[50,4]]},{"id":"archiveGate1","cells":[[41,17],[41,18]]},{"id":"archiveGate2","cells":[[50,17],[50,18]]},{"id":"finalEntryGate","cells":[[28,24],[29,24]]},{"id":"finalDoor","cells":[[25,32],[26,32]]}],"start":[6,12],"bots":[{"id":"botA","label":"FAULTY ROVER","path":[[15,12],[16,12],[17,12],[16,13],[15,13]],"theme":1},{"id":"botB","label":"FAULTY MAINTENANCE BOT","path":[[25,11],[26,11],[27,11],[27,12],[26,12],[25,12]],"theme":2},{"id":"botC","label":"FAULTY INTERFACE BOT","path":[[25,21],[26,21],[26,22],[25,22]],"theme":4},{"id":"storeBot","label":"FAULTY STOCK BOT","path":[[43,9],[44,9],[45,9],[46,9],[47,9],[47,10],[46,10],[45,10],[44,10],[43,10]],"theme":5},{"id":"archiveBot","label":"FAULTY RELAY BOT","path":[[43,23],[44,23],[45,23],[46,23],[47,23],[47,24],[46,24],[45,24],[44,24],[43,24]],"theme":6}]},QUESTIONS=canonicalQuestions,NONOGRAM={"engineId":"nonogram","title":"Nonogram \u00b7 Number Picture","difficulty":"easy","size":5,"solutionGrid":[[0,0,0,0,0],[1,0,1,0,1],[0,1,0,1,0],[0,1,1,1,0],[0,0,1,0,0]],"rowClues":[[0],[1,1,1],[1,1],[3],[1]],"colClues":[[1],[2],[1,2],[2],[1]],"pictureStyle":"random","instruction":"Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.","seed":"power-scanner-0","options":{"difficulty":"easy","gridSize":"5","pictureStyle":"auto"}},PUZZLE={"engineId":"numberpath","title":"Number Path","difficulty":"easy","size":4,"solutionGrid":[[4,3,2,1],[5,6,7,8],[12,11,10,9],[13,14,15,16]],"displayGrid":[[0,3,0,1],[5,0,0,8],[12,11,0,9],[13,0,15,16]],"givens":[{"r":0,"c":3,"v":1},{"r":0,"c":1,"v":3},{"r":1,"c":0,"v":5},{"r":1,"c":3,"v":8},{"r":2,"c":3,"v":9},{"r":2,"c":1,"v":11},{"r":2,"c":0,"v":12},{"r":3,"c":0,"v":13},{"r":3,"c":2,"v":15},{"r":3,"c":3,"v":16}],"instruction":"Fill the missing numbers from 1 to 16. Consecutive numbers must touch along an edge \u2014 up, down, left or right.","seed":"power-vault-0","options":{"difficulty":"easy","gridSize":"4","clueLevel":"auto","givenLevel":"more"}},S=32,COLS=CFG.cols,ROWS=CFG.rows,W=COLS*S,H=ROWS*S,DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},$=i=>document.getElementById(i),canvas=$('scene'),ctx=canvas.getContext('2d',{alpha:false}),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,key=(x,y)=>x+','+y;
const chapterNo=typeof CHAPTER_NUMBER==='undefined'?1:CHAPTER_NUMBER;
const IS_CONTROL=chapterNo===3,IS_MEMORY=chapterNo===4,IS_PROCESSOR=chapterNo>=2;
const CHAPTER2_CFG={"cols":60,"rows":36,"floors":{"1,18":0,"1,19":0,"1,20":0,"1,21":0,"1,22":0,"1,23":0,"2,18":0,"2,19":0,"2,20":0,"2,21":0,"2,22":0,"2,23":0,"3,18":0,"3,19":0,"3,20":0,"3,21":0,"3,22":0,"3,23":0,"4,18":0,"4,19":0,"4,20":0,"4,21":0,"4,22":0,"4,23":0,"5,18":0,"5,19":0,"5,20":0,"5,21":0,"5,22":0,"5,23":0,"6,18":0,"6,19":0,"6,20":0,"6,21":0,"6,22":0,"6,23":0,"7,18":0,"7,19":0,"7,20":0,"7,21":0,"7,22":0,"7,23":0,"8,18":0,"8,19":0,"8,20":0,"8,21":0,"8,22":0,"8,23":0,"9,18":0,"9,19":0,"9,20":0,"9,21":0,"9,22":0,"9,23":0,"10,18":0,"10,19":0,"10,20":0,"10,21":0,"10,22":0,"10,23":0,"1,7":1,"1,8":1,"1,9":1,"1,10":1,"1,11":1,"1,12":1,"1,13":1,"1,14":1,"1,15":1,"1,16":1,"2,7":1,"2,8":1,"2,9":1,"2,10":1,"2,11":1,"2,12":1,"2,13":1,"2,14":1,"2,15":1,"2,16":1,"3,7":1,"3,8":1,"3,9":1,"3,10":1,"3,11":1,"3,12":1,"3,13":1,"3,14":1,"3,15":1,"3,16":1,"4,7":1,"4,8":1,"4,9":1,"4,10":1,"4,11":1,"4,12":1,"4,13":1,"4,14":1,"4,15":1,"4,16":1,"5,7":1,"5,8":1,"5,9":1,"5,10":1,"5,11":1,"5,12":1,"5,13":1,"5,14":1,"5,15":1,"5,16":1,"6,7":1,"6,8":1,"6,9":1,"6,10":1,"6,11":1,"6,12":1,"6,13":1,"6,14":1,"6,15":1,"6,16":1,"7,7":1,"7,8":1,"7,9":1,"7,10":1,"7,11":1,"7,12":1,"7,13":1,"7,14":1,"7,15":1,"7,16":1,"8,7":1,"8,8":1,"8,9":1,"8,10":1,"8,11":1,"8,12":1,"8,13":1,"8,14":1,"8,15":1,"8,16":1,"9,7":1,"9,8":1,"9,9":1,"9,10":1,"9,11":1,"9,12":1,"9,13":1,"9,14":1,"9,15":1,"9,16":1,"10,7":1,"10,8":1,"10,9":1,"10,10":1,"10,11":1,"10,12":1,"10,13":1,"10,14":1,"10,15":1,"10,16":1,"1,1":2,"1,2":2,"1,3":2,"1,4":2,"1,5":2,"2,1":2,"2,2":2,"2,3":2,"2,4":2,"2,5":2,"3,1":2,"3,2":2,"3,3":2,"3,4":2,"3,5":2,"4,1":2,"4,2":2,"4,3":2,"4,4":2,"4,5":2,"5,1":2,"5,2":2,"5,3":2,"5,4":2,"5,5":2,"6,1":2,"6,2":2,"6,3":2,"6,4":2,"6,5":2,"7,1":2,"7,2":2,"7,3":2,"7,4":2,"7,5":2,"8,1":2,"8,2":2,"8,3":2,"8,4":2,"8,5":2,"9,1":2,"9,2":2,"9,3":2,"9,4":2,"9,5":2,"10,1":2,"10,2":2,"10,3":2,"10,4":2,"10,5":2,"12,7":2,"12,8":2,"12,9":2,"12,10":2,"12,11":2,"12,12":2,"12,13":2,"12,14":2,"12,15":2,"12,16":2,"13,7":2,"13,8":2,"13,9":2,"13,10":2,"13,11":2,"13,12":2,"13,13":2,"13,14":2,"13,15":2,"13,16":2,"14,7":2,"14,8":2,"14,9":2,"14,10":2,"14,11":2,"14,12":2,"14,13":2,"14,14":2,"14,15":2,"14,16":2,"15,7":2,"15,8":2,"15,9":2,"15,10":2,"15,11":2,"15,12":2,"15,13":2,"15,14":2,"15,15":2,"15,16":2,"16,7":2,"16,8":2,"16,9":2,"16,10":2,"16,11":2,"16,12":2,"16,13":2,"16,14":2,"16,15":2,"16,16":2,"17,7":2,"17,8":2,"17,9":2,"17,10":2,"17,11":2,"17,12":2,"17,13":2,"17,14":2,"17,15":2,"17,16":2,"18,7":2,"18,8":2,"18,9":2,"18,10":2,"18,11":2,"18,12":2,"18,13":2,"18,14":2,"18,15":2,"18,16":2,"19,7":2,"19,8":2,"19,9":2,"19,10":2,"19,11":2,"19,12":2,"19,13":2,"19,14":2,"19,15":2,"19,16":2,"20,7":2,"20,8":2,"20,9":2,"20,10":2,"20,11":2,"20,12":2,"20,13":2,"20,14":2,"20,15":2,"20,16":2,"22,7":3,"22,8":3,"22,9":3,"22,10":3,"22,11":3,"22,12":3,"22,13":3,"22,14":3,"22,15":3,"22,16":3,"23,7":3,"23,8":3,"23,9":3,"23,10":3,"23,11":3,"23,12":3,"23,13":3,"23,14":3,"23,15":3,"23,16":3,"24,7":3,"24,8":3,"24,9":3,"24,10":3,"24,11":3,"24,12":3,"24,13":3,"24,14":3,"24,15":3,"24,16":3,"25,7":3,"25,8":3,"25,9":3,"25,10":3,"25,11":3,"25,12":3,"25,13":3,"25,14":3,"25,15":3,"25,16":3,"26,7":3,"26,8":3,"26,9":3,"26,10":3,"26,11":3,"26,12":3,"26,13":3,"26,14":3,"26,15":3,"26,16":3,"27,7":3,"27,8":3,"27,9":3,"27,10":3,"27,11":3,"27,12":3,"27,13":3,"27,14":3,"27,15":3,"27,16":3,"28,7":3,"28,8":3,"28,9":3,"28,10":3,"28,11":3,"28,12":3,"28,13":3,"28,14":3,"28,15":3,"28,16":3,"29,7":3,"29,8":3,"29,9":3,"29,10":3,"29,11":3,"29,12":3,"29,13":3,"29,14":3,"29,15":3,"29,16":3,"30,7":3,"30,8":3,"30,9":3,"30,10":3,"30,11":3,"30,12":3,"30,13":3,"30,14":3,"30,15":3,"30,16":3,"22,1":4,"22,2":4,"22,3":4,"22,4":4,"22,5":4,"23,1":4,"23,2":4,"23,3":4,"23,4":4,"23,5":4,"24,1":4,"24,2":4,"24,3":4,"24,4":4,"24,5":4,"25,1":4,"25,2":4,"25,3":4,"25,4":4,"25,5":4,"26,1":4,"26,2":4,"26,3":4,"26,4":4,"26,5":4,"27,1":4,"27,2":4,"27,3":4,"27,4":4,"27,5":4,"28,1":4,"28,2":4,"28,3":4,"28,4":4,"28,5":4,"29,1":4,"29,2":4,"29,3":4,"29,4":4,"29,5":4,"30,1":4,"30,2":4,"30,3":4,"30,4":4,"30,5":4,"22,18":3,"22,19":3,"22,20":3,"22,21":3,"22,22":3,"22,23":3,"23,18":3,"23,19":3,"23,20":3,"23,21":3,"23,22":3,"23,23":3,"24,18":3,"24,19":3,"24,20":3,"24,21":3,"24,22":3,"24,23":3,"25,18":3,"25,19":3,"25,20":3,"25,21":3,"25,22":3,"25,23":3,"26,18":3,"26,19":3,"26,20":3,"26,21":3,"26,22":3,"26,23":3,"27,18":3,"27,19":3,"27,20":3,"27,21":3,"27,22":3,"27,23":3,"28,18":3,"28,19":3,"28,20":3,"28,21":3,"28,22":3,"28,23":3,"29,18":3,"29,19":3,"29,20":3,"29,21":3,"29,22":3,"29,23":3,"30,18":3,"30,19":3,"30,20":3,"30,21":3,"30,22":3,"30,23":3,"13,18":1,"13,19":1,"13,20":1,"13,21":1,"13,22":1,"13,23":1,"14,18":1,"14,19":1,"14,20":1,"14,21":1,"14,22":1,"14,23":1,"15,18":1,"15,19":1,"15,20":1,"15,21":1,"15,22":1,"15,23":1,"16,18":1,"16,19":1,"16,20":1,"16,21":1,"16,22":1,"16,23":1,"17,18":1,"17,19":1,"17,20":1,"17,21":1,"17,22":1,"17,23":1,"18,18":1,"18,19":1,"18,20":1,"18,21":1,"18,22":1,"18,23":1,"19,18":1,"19,19":1,"19,20":1,"19,21":1,"19,22":1,"19,23":1,"20,18":1,"20,19":1,"20,20":1,"20,21":1,"20,22":1,"20,23":1,"13,1":4,"13,2":4,"13,3":4,"13,4":4,"13,5":4,"14,1":4,"14,2":4,"14,3":4,"14,4":4,"14,5":4,"15,1":4,"15,2":4,"15,3":4,"15,4":4,"15,5":4,"16,1":4,"16,2":4,"16,3":4,"16,4":4,"16,5":4,"17,1":4,"17,2":4,"17,3":4,"17,4":4,"17,5":4,"18,1":4,"18,2":4,"18,3":4,"18,4":4,"18,5":4,"19,1":4,"19,2":4,"19,3":4,"19,4":4,"19,5":4,"20,1":4,"20,2":4,"20,3":4,"20,4":4,"20,5":4,"5,6":1,"5,17":1,"6,6":1,"6,17":1,"11,11":2,"21,11":2,"11,12":2,"21,12":2,"26,6":3,"26,17":3,"27,6":3,"27,17":3,"16,6":2,"16,17":2,"17,6":2,"17,17":2,"34,1":5,"35,1":5,"36,1":5,"37,1":5,"38,1":5,"39,1":5,"40,1":5,"34,2":5,"35,2":5,"36,2":5,"37,2":5,"38,2":5,"39,2":5,"40,2":5,"34,3":5,"35,3":5,"36,3":5,"37,3":5,"38,3":5,"39,3":5,"40,3":5,"34,4":5,"35,4":5,"36,4":5,"37,4":5,"38,4":5,"39,4":5,"40,4":5,"34,5":5,"35,5":5,"36,5":5,"37,5":5,"38,5":5,"39,5":5,"40,5":5,"34,6":5,"35,6":5,"36,6":5,"37,6":5,"38,6":5,"39,6":5,"40,6":5,"42,1":5,"43,1":5,"44,1":5,"45,1":5,"46,1":5,"47,1":5,"48,1":5,"49,1":5,"42,2":5,"43,2":5,"44,2":5,"45,2":5,"46,2":5,"47,2":5,"48,2":5,"49,2":5,"42,3":5,"43,3":5,"44,3":5,"45,3":5,"46,3":5,"47,3":5,"48,3":5,"49,3":5,"42,4":5,"43,4":5,"44,4":5,"45,4":5,"46,4":5,"47,4":5,"48,4":5,"49,4":5,"42,5":5,"43,5":5,"44,5":5,"45,5":5,"46,5":5,"47,5":5,"48,5":5,"49,5":5,"42,6":5,"43,6":5,"44,6":5,"45,6":5,"46,6":5,"47,6":5,"48,6":5,"49,6":5,"42,8":5,"43,8":5,"44,8":5,"45,8":5,"46,8":5,"47,8":5,"48,8":5,"49,8":5,"42,9":5,"43,9":5,"44,9":5,"45,9":5,"46,9":5,"47,9":5,"48,9":5,"49,9":5,"42,10":5,"43,10":5,"44,10":5,"45,10":5,"46,10":5,"47,10":5,"48,10":5,"49,10":5,"42,11":5,"43,11":5,"44,11":5,"45,11":5,"46,11":5,"47,11":5,"48,11":5,"49,11":5,"42,12":5,"43,12":5,"44,12":5,"45,12":5,"46,12":5,"47,12":5,"48,12":5,"49,12":5,"51,1":5,"52,1":5,"53,1":5,"54,1":5,"55,1":5,"56,1":5,"57,1":5,"51,2":5,"52,2":5,"53,2":5,"54,2":5,"55,2":5,"56,2":5,"57,2":5,"51,3":5,"52,3":5,"53,3":5,"54,3":5,"55,3":5,"56,3":5,"57,3":5,"51,4":5,"52,4":5,"53,4":5,"54,4":5,"55,4":5,"56,4":5,"57,4":5,"51,5":5,"52,5":5,"53,5":5,"54,5":5,"55,5":5,"56,5":5,"57,5":5,"51,6":5,"52,6":5,"53,6":5,"54,6":5,"55,6":5,"56,6":5,"57,6":5,"34,8":5,"35,8":5,"36,8":5,"37,8":5,"38,8":5,"39,8":5,"40,8":5,"34,9":5,"35,9":5,"36,9":5,"37,9":5,"38,9":5,"39,9":5,"40,9":5,"34,10":5,"35,10":5,"36,10":5,"37,10":5,"38,10":5,"39,10":5,"40,10":5,"34,11":5,"35,11":5,"36,11":5,"37,11":5,"38,11":5,"39,11":5,"40,11":5,"34,12":5,"35,12":5,"36,12":5,"37,12":5,"38,12":5,"39,12":5,"40,12":5,"51,8":5,"52,8":5,"53,8":5,"54,8":5,"55,8":5,"56,8":5,"57,8":5,"51,9":5,"52,9":5,"53,9":5,"54,9":5,"55,9":5,"56,9":5,"57,9":5,"51,10":5,"52,10":5,"53,10":5,"54,10":5,"55,10":5,"56,10":5,"57,10":5,"51,11":5,"52,11":5,"53,11":5,"54,11":5,"55,11":5,"56,11":5,"57,11":5,"51,12":5,"52,12":5,"53,12":5,"54,12":5,"55,12":5,"56,12":5,"57,12":5,"41,3":5,"41,4":5,"50,3":5,"50,4":5,"45,7":5,"46,7":5,"36,7":5,"37,7":5,"54,7":5,"55,7":5,"34,15":6,"35,15":6,"36,15":6,"37,15":6,"38,15":6,"39,15":6,"40,15":6,"34,16":6,"35,16":6,"36,16":6,"37,16":6,"38,16":6,"39,16":6,"40,16":6,"34,17":6,"35,17":6,"36,17":6,"37,17":6,"38,17":6,"39,17":6,"40,17":6,"34,18":6,"35,18":6,"36,18":6,"37,18":6,"38,18":6,"39,18":6,"40,18":6,"34,19":6,"35,19":6,"36,19":6,"37,19":6,"38,19":6,"39,19":6,"40,19":6,"34,20":6,"35,20":6,"36,20":6,"37,20":6,"38,20":6,"39,20":6,"40,20":6,"42,15":6,"43,15":6,"44,15":6,"45,15":6,"46,15":6,"47,15":6,"48,15":6,"49,15":6,"42,16":6,"43,16":6,"44,16":6,"45,16":6,"46,16":6,"47,16":6,"48,16":6,"49,16":6,"42,17":6,"43,17":6,"44,17":6,"45,17":6,"46,17":6,"47,17":6,"48,17":6,"49,17":6,"42,18":6,"43,18":6,"44,18":6,"45,18":6,"46,18":6,"47,18":6,"48,18":6,"49,18":6,"42,19":6,"43,19":6,"44,19":6,"45,19":6,"46,19":6,"47,19":6,"48,19":6,"49,19":6,"42,20":6,"43,20":6,"44,20":6,"45,20":6,"46,20":6,"47,20":6,"48,20":6,"49,20":6,"42,22":6,"43,22":6,"44,22":6,"45,22":6,"46,22":6,"47,22":6,"48,22":6,"49,22":6,"42,23":6,"43,23":6,"44,23":6,"45,23":6,"46,23":6,"47,23":6,"48,23":6,"49,23":6,"42,24":6,"43,24":6,"44,24":6,"45,24":6,"46,24":6,"47,24":6,"48,24":6,"49,24":6,"42,25":6,"43,25":6,"44,25":6,"45,25":6,"46,25":6,"47,25":6,"48,25":6,"49,25":6,"42,26":6,"43,26":6,"44,26":6,"45,26":6,"46,26":6,"47,26":6,"48,26":6,"49,26":6,"51,15":6,"52,15":6,"53,15":6,"54,15":6,"55,15":6,"56,15":6,"57,15":6,"51,16":6,"52,16":6,"53,16":6,"54,16":6,"55,16":6,"56,16":6,"57,16":6,"51,17":6,"52,17":6,"53,17":6,"54,17":6,"55,17":6,"56,17":6,"57,17":6,"51,18":6,"52,18":6,"53,18":6,"54,18":6,"55,18":6,"56,18":6,"57,18":6,"51,19":6,"52,19":6,"53,19":6,"54,19":6,"55,19":6,"56,19":6,"57,19":6,"51,20":6,"52,20":6,"53,20":6,"54,20":6,"55,20":6,"56,20":6,"57,20":6,"34,22":6,"35,22":6,"36,22":6,"37,22":6,"38,22":6,"39,22":6,"40,22":6,"34,23":6,"35,23":6,"36,23":6,"37,23":6,"38,23":6,"39,23":6,"40,23":6,"34,24":6,"35,24":6,"36,24":6,"37,24":6,"38,24":6,"39,24":6,"40,24":6,"34,25":6,"35,25":6,"36,25":6,"37,25":6,"38,25":6,"39,25":6,"40,25":6,"34,26":6,"35,26":6,"36,26":6,"37,26":6,"38,26":6,"39,26":6,"40,26":6,"51,22":6,"52,22":6,"53,22":6,"54,22":6,"55,22":6,"56,22":6,"57,22":6,"51,23":6,"52,23":6,"53,23":6,"54,23":6,"55,23":6,"56,23":6,"57,23":6,"51,24":6,"52,24":6,"53,24":6,"54,24":6,"55,24":6,"56,24":6,"57,24":6,"51,25":6,"52,25":6,"53,25":6,"54,25":6,"55,25":6,"56,25":6,"57,25":6,"51,26":6,"52,26":6,"53,26":6,"54,26":6,"55,26":6,"56,26":6,"57,26":6,"41,17":6,"41,18":6,"50,17":6,"50,18":6,"45,21":6,"46,21":6,"36,21":6,"37,21":6,"54,21":6,"55,21":6,"28,24":3,"29,24":3,"28,25":3,"29,25":3,"22,26":3,"23,26":3,"24,26":3,"25,26":3,"26,26":3,"27,26":3,"28,26":3,"29,26":3,"30,26":3,"22,27":3,"23,27":3,"24,27":3,"25,27":3,"26,27":3,"27,27":3,"28,27":3,"29,27":3,"30,27":3,"22,28":3,"23,28":3,"24,28":3,"25,28":3,"26,28":3,"27,28":3,"28,28":3,"29,28":3,"30,28":3,"22,29":3,"23,29":3,"24,29":3,"25,29":3,"26,29":3,"27,29":3,"28,29":3,"29,29":3,"30,29":3,"22,30":3,"23,30":3,"24,30":3,"25,30":3,"26,30":3,"27,30":3,"28,30":3,"29,30":3,"30,30":3,"22,31":3,"23,31":3,"24,31":3,"25,31":3,"26,31":3,"27,31":3,"28,31":3,"29,31":3,"30,31":3,"25,32":3,"26,32":3,"24,33":3,"25,33":3,"26,33":3,"27,33":3,"24,34":3,"25,34":3,"26,34":3,"27,34":3,"1,24":0,"1,25":0,"1,26":0,"1,27":0,"1,28":0,"1,29":0,"1,30":0,"1,31":0,"2,24":0,"2,25":0,"2,26":0,"2,27":0,"2,28":0,"2,29":0,"2,30":0,"2,31":0,"3,24":0,"3,25":0,"3,26":0,"3,27":0,"3,28":0,"3,29":0,"3,30":0,"3,31":0,"4,24":0,"4,25":0,"4,26":0,"4,27":0,"4,28":0,"4,29":0,"4,30":0,"4,31":0,"5,24":0,"5,25":0,"5,26":0,"5,27":0,"5,28":0,"5,29":0,"5,30":0,"5,31":0,"6,24":0,"6,25":0,"6,26":0,"6,27":0,"6,28":0,"6,29":0,"6,30":0,"6,31":0,"7,24":0,"7,25":0,"7,26":0,"7,27":0,"7,28":0,"7,29":0,"7,30":0,"7,31":0,"8,24":0,"8,25":0,"8,26":0,"8,27":0,"8,28":0,"8,29":0,"8,30":0,"8,31":0,"9,24":0,"9,25":0,"9,26":0,"9,27":0,"9,28":0,"9,29":0,"9,30":0,"9,31":0,"10,24":0,"10,25":0,"10,26":0,"10,27":0,"10,28":0,"10,29":0,"10,30":0,"10,31":0,"13,24":1,"13,25":1,"13,26":1,"13,27":1,"13,28":1,"13,29":1,"13,30":1,"13,31":1,"14,24":1,"14,25":1,"14,26":1,"14,27":1,"14,28":1,"14,29":1,"14,30":1,"14,31":1,"15,24":1,"15,25":1,"15,26":1,"15,27":1,"15,28":1,"15,29":1,"15,30":1,"15,31":1,"16,24":1,"16,25":1,"16,26":1,"16,27":1,"16,28":1,"16,29":1,"16,30":1,"16,31":1,"17,24":1,"17,25":1,"17,26":1,"17,27":1,"17,28":1,"17,29":1,"17,30":1,"17,31":1,"18,24":1,"18,25":1,"18,26":1,"18,27":1,"18,28":1,"18,29":1,"18,30":1,"18,31":1,"19,24":1,"19,25":1,"19,26":1,"19,27":1,"19,28":1,"19,29":1,"19,30":1,"19,31":1,"20,24":1,"20,25":1,"20,26":1,"20,27":1,"20,28":1,"20,29":1,"20,30":1,"20,31":1},"rooms":[{"id":"maintenance","label":"TOOL DEPOT","r":[1,18,10,31],"theme":0},{"id":"source","label":"PROGRAM WORKBENCH","r":[1,7,10,16],"theme":1},{"id":"training","label":"CODE CONSOLE","r":[1,1,10,5],"theme":2},{"id":"diodes","label":"USB & SWD LINK","r":[12,7,20,16],"theme":2},{"id":"reg","label":"FLASH PROGRAMMER","r":[22,7,30,16],"theme":3},{"id":"target","label":"CORTEX-M4 CORE","r":[22,1,30,5],"theme":4},{"id":"interface","label":"RAM WORKSPACE","r":[22,18,30,23],"theme":3},{"id":"vault","label":"LAMP VAULT","r":[13,18,20,31],"theme":1},{"id":"scanner","label":"SCANNER VAULT","r":[13,1,20,5],"theme":4},{"id":"storeDock","label":"EMERGENCY STORES","r":[34,1,40,6],"theme":5},{"id":"storeWorkshop","label":"FUSE WORKSHOP","r":[42,1,49,6],"theme":5},{"id":"storeAnnex","label":"SERVICE TUNNEL","r":[42,8,49,12],"theme":5},{"id":"storeTreasure","label":"SECURE STORAGE","r":[51,1,57,6],"theme":5},{"id":"storeSupply","label":"SPARE PARTS","r":[34,8,40,12],"theme":5},{"id":"storeReward","label":"FLOODLIGHT CACHE","r":[51,8,57,12],"theme":5},{"id":"archiveDock","label":"SIGNAL ARCHIVE","r":[34,15,40,20],"theme":6},{"id":"archiveWorkshop","label":"PATTERN LAB","r":[42,15,49,20],"theme":6},{"id":"archiveAnnex","label":"RELAY CHAMBER","r":[42,22,49,26],"theme":6},{"id":"archiveTreasure","label":"SIGNAL STORAGE","r":[51,15,57,20],"theme":6},{"id":"archiveSupply","label":"DATA WORKBENCH","r":[34,22,40,26],"theme":6},{"id":"archiveReward","label":"REMOTE REPAIR CACHE","r":[51,22,57,26],"theme":6},{"id":"finale","r":[22,26,30,31],"label":"TRANSFER CHAMBER","theme":3},{"id":"finalAirlock","r":[24,33,27,34],"label":"TRANSMISSION","theme":3}],"objects":[{"x":2,"y":20,"w":2,"h":2,"sprite":"tool_caddy","theme":0,"id":"toolkit","label":"REPAIR KIT","action":"Collect repair kit"},{"x":7,"y":20,"w":2,"h":2,"sprite":"control_console","theme":0,"id":"bridge","label":"DEPOT ACCESS LOCK","action":"Repair conduit"},{"x":2,"y":8,"w":2,"h":2,"sprite":"kvm_console","theme":1,"id":"usb","label":"SINGLE COUNT","action":"Choose programme"},{"x":8,"y":14,"w":2,"h":2,"sprite":"kvm_console","theme":1,"id":"battery","label":"PAIR COUNT","action":"Choose programme"},{"x":7,"y":8,"w":2,"h":2,"sprite":"network_rack","theme":1},{"x":2,"y":14,"w":1,"h":1,"sprite":"barrel","theme":1},{"x":2,"y":2,"w":2,"h":2,"sprite":"control_console","theme":2,"id":"io","label":"BLOCK WORKBENCH","action":"Build code"},{"x":8,"y":2,"w":2,"h":2,"sprite":"oscilloscope","theme":2},{"x":13,"y":8,"w":2,"h":2,"sprite":"network_rack","theme":2,"id":"selector","label":"USB TO SWD","action":"Trace program path"},{"x":18,"y":8,"w":2,"h":2,"sprite":"soldering_station","theme":2},{"x":13,"y":14,"w":2,"h":2,"sprite":"kvm_console","theme":2},{"x":23,"y":8,"w":2,"h":2,"sprite":"kvm_console","theme":3,"id":"reg","label":"FLASH PROGRAMMER","action":"Load firmware"},{"x":28,"y":8,"w":2,"h":2,"sprite":"network_rack","theme":3},{"x":25,"y":14,"w":2,"h":2,"sprite":"control_console","theme":3,"id":"rail","label":"BUS ACCESS LOCK","action":"Repair conduit"},{"x":29,"y":14,"w":1,"h":1,"sprite":"motor_driver","theme":3},{"x":23,"y":2,"w":2,"h":2,"sprite":"control_console","theme":4,"id":"target","label":"CPU TEST BENCH","action":"Run instructions"},{"x":28,"y":2,"w":2,"h":2,"sprite":"kvm_console","theme":4,"id":"quiz","label":"EXECUTION CHECK","action":"Check knowledge"},{"x":23,"y":19,"w":2,"h":2,"sprite":"network_rack","theme":3,"id":"interface","label":"RAM BENCH","action":"Inspect working value"},{"x":28,"y":19,"w":2,"h":2,"sprite":"kvm_console","theme":3,"id":"usbquiz","label":"POWER CYCLE LAB","action":"Run experiment"},{"x":28,"y":23,"w":1,"h":1,"sprite":"mini_box","theme":3,"id":"finalEntry","label":"TRANSFER CHAMBER","action":"View transfer briefing","finale":"entry"},{"x":16,"y":28,"w":2,"h":2,"sprite":"orange_crate","theme":1,"id":"vault","label":"LAMP VAULT","action":"Solve puzzle"},{"x":19,"y":21,"w":1,"h":1,"sprite":"mini_box","theme":1,"id":"cache","label":"SPARE PART","action":"Collect spare"},{"x":19,"y":23,"w":1,"h":1,"sprite":"mini_box","theme":1,"portal":true,"id":"storeEnter","label":"EMERGENCY STORES","action":"Enter dungeon"},{"x":14,"y":2,"w":2,"h":2,"sprite":"orange_crate","theme":4,"id":"scanner","label":"SCANNER VAULT","action":"Solve puzzle"},{"x":19,"y":4,"w":1,"h":1,"sprite":"mini_box","theme":4,"portal":true,"id":"archiveEnter","label":"SIGNAL ARCHIVE","action":"Enter dungeon"},{"x":35,"y":2,"w":1,"h":1,"sprite":"mini_box","theme":5,"portal":true,"id":"storeReturn","label":"RETURN TO STATION","action":"Return"},{"x":38,"y":2,"w":2,"h":2,"sprite":"control_console","theme":5,"id":"storeConduit","label":"RESTORE CONDUIT","action":"Repair conduit"},{"x":43,"y":2,"w":2,"h":2,"sprite":"kvm_console","theme":5,"id":"storeLogic","label":"STOCK CONTROL","action":"Solve puzzle"},{"x":47,"y":2,"w":2,"h":2,"sprite":"battery_cabinet","theme":5},{"x":43,"y":11,"w":1,"h":1,"sprite":"motor_driver","theme":5},{"x":48,"y":10,"w":1,"h":1,"sprite":"mini_box","theme":5,"pickup":true,"id":"storeSpare","label":"SPARE FUSE","action":"Collect bonus"},{"x":54,"y":9,"w":2,"h":2,"sprite":"orange_crate","theme":5,"id":"storeReward","label":"FLOODLIGHT","action":"Claim reward"},{"x":56,"y":1,"w":2,"h":1,"sprite":"network_rack","theme":5},{"x":35,"y":9,"w":2,"h":2,"sprite":"soldering_station","theme":5},{"x":39,"y":10,"w":1,"h":1,"sprite":"mini_box","theme":5,"pickup":true,"id":"storeParts","label":"REPAIR TOKEN","action":"Collect token"},{"x":52,"y":9,"w":1,"h":1,"sprite":"tool_caddy","theme":5},{"x":52,"y":2,"w":2,"h":2,"sprite":"ups_cabinet","theme":5},{"x":35,"y":16,"w":1,"h":1,"sprite":"mini_box","theme":6,"portal":true,"id":"archiveReturn","label":"RETURN TO STATION","action":"Return"},{"x":38,"y":16,"w":2,"h":2,"sprite":"control_console","theme":6,"id":"archiveConduit","label":"RESTORE DATA LOCK","action":"Repair conduit"},{"x":43,"y":16,"w":2,"h":2,"sprite":"kvm_console","theme":6,"id":"archiveLogic","label":"SIGNAL LOGIC","action":"Solve puzzle"},{"x":47,"y":16,"w":2,"h":2,"sprite":"network_rack","theme":6},{"x":43,"y":25,"w":1,"h":1,"sprite":"tool_caddy","theme":6},{"x":48,"y":24,"w":1,"h":1,"sprite":"mini_box","theme":6,"pickup":true,"id":"archiveSpare","label":"DATA CRYSTAL","action":"Collect bonus"},{"x":54,"y":23,"w":2,"h":2,"sprite":"orange_crate","theme":6,"id":"archiveReward","label":"REMOTE REPAIR MODULE","action":"Claim reward"},{"x":56,"y":15,"w":2,"h":1,"sprite":"battery_cabinet","theme":6},{"x":35,"y":23,"w":2,"h":2,"sprite":"oscilloscope","theme":6},{"x":39,"y":24,"w":1,"h":1,"sprite":"mini_box","theme":6,"pickup":true,"id":"archiveParts","label":"SIGNAL TOKEN","action":"Collect token"},{"x":52,"y":23,"w":1,"h":1,"sprite":"motor_driver","theme":6},{"x":52,"y":16,"w":2,"h":2,"sprite":"control_console","theme":6},{"id":"finalHardware","x":22,"y":27,"w":2,"h":1,"sprite":"mini_box","label":"HARDWARE PANEL","action":"Review hardware","theme":3,"finale":"hardware"},{"id":"finalCode","x":29,"y":27,"w":2,"h":1,"sprite":"mini_box","label":"PROGRAM PANEL","action":"Review program","theme":3,"finale":"code"},{"id":"finalLogic","x":22,"y":29,"w":2,"h":1,"sprite":"mini_box","label":"LOGIC PANEL","action":"Solve logic lock","theme":3,"finale":"logic"},{"id":"finalMath","x":29,"y":29,"w":2,"h":1,"sprite":"mini_box","label":"MATHS PANEL","action":"Solve maths lock","theme":3,"finale":"math"},{"id":"exit","x":25,"y":34,"w":2,"h":1,"sprite":"mini_box","label":"TRANSMIT REPORT","action":"Finish chapter","theme":3,"finale":"exit"},{"id":"memory_count","memoryDemo":"count","x":2,"y":25,"w":2,"h":2,"label":"DEMO BUTTON A","action":"Press demo A","theme":0,"sprite":"control_console"},{"id":"memory_power","memoryDemo":"power","x":8,"y":25,"w":2,"h":2,"label":"DEMO POWER","action":"Switch demo power","theme":0,"sprite":"control_console"},{"id":"memory_read","memoryDemo":"read","x":4,"y":29,"w":4,"h":2,"label":"MEMORY MONITOR","action":"Inspect demo memory","theme":0,"sprite":"control_console"},{"x":14,"y":24,"w":2,"h":2,"theme":1,"sprite":"network_rack"},{"x":18,"y":24,"w":2,"h":2,"theme":1,"sprite":"network_rack"}],"gates":[{"id":"selector","cells":[[11,11],[11,12]]},{"id":"reg","cells":[[21,11],[21,12]]},{"id":"target","cells":[[26,6],[27,6]]},{"id":"interface","cells":[[26,17],[27,17]]},{"id":"vault","cells":[[16,17],[17,17]]},{"id":"storeGate1","cells":[[41,3],[41,4]]},{"id":"storeGate2","cells":[[50,3],[50,4]]},{"id":"archiveGate1","cells":[[41,17],[41,18]]},{"id":"archiveGate2","cells":[[50,17],[50,18]]},{"id":"finalEntryGate","cells":[[28,24],[29,24]]},{"id":"finalDoor","cells":[[25,32],[26,32]]}],"start":[5,13],"bots":[{"id":"botA","label":"FAULTY DATA ROVER","path":[[16,11],[17,11],[18,11],[18,12],[17,12],[16,12]],"theme":2},{"id":"botB","label":"FAULTY FLASH BOT","path":[[26,11],[27,11],[28,11],[28,12],[27,12],[26,12]],"theme":3},{"id":"botC","label":"FAULTY MEMORY BOT","path":[[26,21],[27,21],[27,22],[26,22]],"theme":3},{"id":"storeBot","label":"FAULTY STOCK BOT","path":[[43,9],[44,9],[45,9],[46,9],[47,9],[47,10],[46,10],[45,10],[44,10],[43,10]],"theme":5},{"id":"archiveBot","label":"FAULTY RELAY BOT","path":[[43,23],[44,23],[45,23],[46,23],[47,23],[47,24],[46,24],[45,24],[44,24],[43,24]],"theme":6}]};
if(IS_PROCESSOR)Object.assign(CFG,CHAPTER2_CFG);
const CHAPTER3_CFG={"cols":60,"rows":77,"floors":{"34,1":5,"35,1":5,"36,1":5,"37,1":5,"38,1":5,"39,1":5,"40,1":5,"34,2":5,"35,2":5,"36,2":5,"37,2":5,"38,2":5,"39,2":5,"40,2":5,"34,3":5,"35,3":5,"36,3":5,"37,3":5,"38,3":5,"39,3":5,"40,3":5,"34,4":5,"35,4":5,"36,4":5,"37,4":5,"38,4":5,"39,4":5,"40,4":5,"34,5":5,"35,5":5,"36,5":5,"37,5":5,"38,5":5,"39,5":5,"40,5":5,"34,6":5,"35,6":5,"36,6":5,"37,6":5,"38,6":5,"39,6":5,"40,6":5,"42,1":5,"43,1":5,"44,1":5,"45,1":5,"46,1":5,"47,1":5,"48,1":5,"49,1":5,"42,2":5,"43,2":5,"44,2":5,"45,2":5,"46,2":5,"47,2":5,"48,2":5,"49,2":5,"42,3":5,"43,3":5,"44,3":5,"45,3":5,"46,3":5,"47,3":5,"48,3":5,"49,3":5,"42,4":5,"43,4":5,"44,4":5,"45,4":5,"46,4":5,"47,4":5,"48,4":5,"49,4":5,"42,5":5,"43,5":5,"44,5":5,"45,5":5,"46,5":5,"47,5":5,"48,5":5,"49,5":5,"42,6":5,"43,6":5,"44,6":5,"45,6":5,"46,6":5,"47,6":5,"48,6":5,"49,6":5,"42,8":5,"43,8":5,"44,8":5,"45,8":5,"46,8":5,"47,8":5,"48,8":5,"49,8":5,"42,9":5,"43,9":5,"44,9":5,"45,9":5,"46,9":5,"47,9":5,"48,9":5,"49,9":5,"42,10":5,"43,10":5,"44,10":5,"45,10":5,"46,10":5,"47,10":5,"48,10":5,"49,10":5,"42,11":5,"43,11":5,"44,11":5,"45,11":5,"46,11":5,"47,11":5,"48,11":5,"49,11":5,"42,12":5,"43,12":5,"44,12":5,"45,12":5,"46,12":5,"47,12":5,"48,12":5,"49,12":5,"51,1":5,"52,1":5,"53,1":5,"54,1":5,"55,1":5,"56,1":5,"57,1":5,"51,2":5,"52,2":5,"53,2":5,"54,2":5,"55,2":5,"56,2":5,"57,2":5,"51,3":5,"52,3":5,"53,3":5,"54,3":5,"55,3":5,"56,3":5,"57,3":5,"51,4":5,"52,4":5,"53,4":5,"54,4":5,"55,4":5,"56,4":5,"57,4":5,"51,5":5,"52,5":5,"53,5":5,"54,5":5,"55,5":5,"56,5":5,"57,5":5,"51,6":5,"52,6":5,"53,6":5,"54,6":5,"55,6":5,"56,6":5,"57,6":5,"34,8":5,"35,8":5,"36,8":5,"37,8":5,"38,8":5,"39,8":5,"40,8":5,"34,9":5,"35,9":5,"36,9":5,"37,9":5,"38,9":5,"39,9":5,"40,9":5,"34,10":5,"35,10":5,"36,10":5,"37,10":5,"38,10":5,"39,10":5,"40,10":5,"34,11":5,"35,11":5,"36,11":5,"37,11":5,"38,11":5,"39,11":5,"40,11":5,"34,12":5,"35,12":5,"36,12":5,"37,12":5,"38,12":5,"39,12":5,"40,12":5,"51,8":5,"52,8":5,"53,8":5,"54,8":5,"55,8":5,"56,8":5,"57,8":5,"51,9":5,"52,9":5,"53,9":5,"54,9":5,"55,9":5,"56,9":5,"57,9":5,"51,10":5,"52,10":5,"53,10":5,"54,10":5,"55,10":5,"56,10":5,"57,10":5,"51,11":5,"52,11":5,"53,11":5,"54,11":5,"55,11":5,"56,11":5,"57,11":5,"51,12":5,"52,12":5,"53,12":5,"54,12":5,"55,12":5,"56,12":5,"57,12":5,"41,3":5,"41,4":5,"50,3":5,"50,4":5,"45,7":5,"46,7":5,"36,7":5,"37,7":5,"54,7":5,"55,7":5,"34,15":6,"35,15":6,"36,15":6,"37,15":6,"38,15":6,"39,15":6,"40,15":6,"34,16":6,"35,16":6,"36,16":6,"37,16":6,"38,16":6,"39,16":6,"40,16":6,"34,17":6,"35,17":6,"36,17":6,"37,17":6,"38,17":6,"39,17":6,"40,17":6,"34,18":6,"35,18":6,"36,18":6,"37,18":6,"38,18":6,"39,18":6,"40,18":6,"34,19":6,"35,19":6,"36,19":6,"37,19":6,"38,19":6,"39,19":6,"40,19":6,"34,20":6,"35,20":6,"36,20":6,"37,20":6,"38,20":6,"39,20":6,"40,20":6,"42,15":6,"43,15":6,"44,15":6,"45,15":6,"46,15":6,"47,15":6,"48,15":6,"49,15":6,"42,16":6,"43,16":6,"44,16":6,"45,16":6,"46,16":6,"47,16":6,"48,16":6,"49,16":6,"42,17":6,"43,17":6,"44,17":6,"45,17":6,"46,17":6,"47,17":6,"48,17":6,"49,17":6,"42,18":6,"43,18":6,"44,18":6,"45,18":6,"46,18":6,"47,18":6,"48,18":6,"49,18":6,"42,19":6,"43,19":6,"44,19":6,"45,19":6,"46,19":6,"47,19":6,"48,19":6,"49,19":6,"42,20":6,"43,20":6,"44,20":6,"45,20":6,"46,20":6,"47,20":6,"48,20":6,"49,20":6,"42,22":6,"43,22":6,"44,22":6,"45,22":6,"46,22":6,"47,22":6,"48,22":6,"49,22":6,"42,23":6,"43,23":6,"44,23":6,"45,23":6,"46,23":6,"47,23":6,"48,23":6,"49,23":6,"42,24":6,"43,24":6,"44,24":6,"45,24":6,"46,24":6,"47,24":6,"48,24":6,"49,24":6,"42,25":6,"43,25":6,"44,25":6,"45,25":6,"46,25":6,"47,25":6,"48,25":6,"49,25":6,"42,26":6,"43,26":6,"44,26":6,"45,26":6,"46,26":6,"47,26":6,"48,26":6,"49,26":6,"51,15":6,"52,15":6,"53,15":6,"54,15":6,"55,15":6,"56,15":6,"57,15":6,"51,16":6,"52,16":6,"53,16":6,"54,16":6,"55,16":6,"56,16":6,"57,16":6,"51,17":6,"52,17":6,"53,17":6,"54,17":6,"55,17":6,"56,17":6,"57,17":6,"51,18":6,"52,18":6,"53,18":6,"54,18":6,"55,18":6,"56,18":6,"57,18":6,"51,19":6,"52,19":6,"53,19":6,"54,19":6,"55,19":6,"56,19":6,"57,19":6,"51,20":6,"52,20":6,"53,20":6,"54,20":6,"55,20":6,"56,20":6,"57,20":6,"34,22":6,"35,22":6,"36,22":6,"37,22":6,"38,22":6,"39,22":6,"40,22":6,"34,23":6,"35,23":6,"36,23":6,"37,23":6,"38,23":6,"39,23":6,"40,23":6,"34,24":6,"35,24":6,"36,24":6,"37,24":6,"38,24":6,"39,24":6,"40,24":6,"34,25":6,"35,25":6,"36,25":6,"37,25":6,"38,25":6,"39,25":6,"40,25":6,"34,26":6,"35,26":6,"36,26":6,"37,26":6,"38,26":6,"39,26":6,"40,26":6,"51,22":6,"52,22":6,"53,22":6,"54,22":6,"55,22":6,"56,22":6,"57,22":6,"51,23":6,"52,23":6,"53,23":6,"54,23":6,"55,23":6,"56,23":6,"57,23":6,"51,24":6,"52,24":6,"53,24":6,"54,24":6,"55,24":6,"56,24":6,"57,24":6,"51,25":6,"52,25":6,"53,25":6,"54,25":6,"55,25":6,"56,25":6,"57,25":6,"51,26":6,"52,26":6,"53,26":6,"54,26":6,"55,26":6,"56,26":6,"57,26":6,"41,17":6,"41,18":6,"50,17":6,"50,18":6,"45,21":6,"46,21":6,"36,21":6,"37,21":6,"54,21":6,"55,21":6,"1,1":0,"1,2":0,"1,3":0,"1,4":0,"1,5":0,"1,6":0,"1,7":0,"1,8":0,"2,1":0,"2,2":0,"2,3":0,"2,4":0,"2,5":0,"2,6":0,"2,7":0,"2,8":0,"3,1":0,"3,2":0,"3,3":0,"3,4":0,"3,5":0,"3,6":0,"3,7":0,"3,8":0,"4,1":0,"4,2":0,"4,3":0,"4,4":0,"4,5":0,"4,6":0,"4,7":0,"4,8":0,"5,1":0,"5,2":0,"5,3":0,"5,4":0,"5,5":0,"5,6":0,"5,7":0,"5,8":0,"6,1":0,"6,2":0,"6,3":0,"6,4":0,"6,5":0,"6,6":0,"6,7":0,"6,8":0,"7,1":0,"7,2":0,"7,3":0,"7,4":0,"7,5":0,"7,6":0,"7,7":0,"7,8":0,"8,1":0,"8,2":0,"8,3":0,"8,4":0,"8,5":0,"8,6":0,"8,7":0,"8,8":0,"9,1":0,"9,2":0,"9,3":0,"9,4":0,"9,5":0,"9,6":0,"9,7":0,"9,8":0,"10,1":0,"10,2":0,"10,3":0,"10,4":0,"10,5":0,"10,6":0,"10,7":0,"10,8":0,"11,1":0,"11,2":0,"11,3":0,"11,4":0,"11,5":0,"11,6":0,"11,7":0,"11,8":0,"12,1":0,"12,2":0,"12,3":0,"12,4":0,"12,5":0,"12,6":0,"12,7":0,"12,8":0,"16,1":1,"16,2":1,"16,3":1,"16,4":1,"16,5":1,"16,6":1,"16,7":1,"16,8":1,"16,9":1,"16,10":1,"16,11":1,"17,1":1,"17,2":1,"17,3":1,"17,4":1,"17,5":1,"17,6":1,"17,7":1,"17,8":1,"17,9":1,"17,10":1,"17,11":1,"18,1":1,"18,2":1,"18,3":1,"18,4":1,"18,5":1,"18,6":1,"18,7":1,"18,8":1,"18,9":1,"18,10":1,"18,11":1,"19,1":1,"19,2":1,"19,3":1,"19,4":1,"19,5":1,"19,6":1,"19,7":1,"19,8":1,"19,9":1,"19,10":1,"19,11":1,"20,1":1,"20,2":1,"20,3":1,"20,4":1,"20,5":1,"20,6":1,"20,7":1,"20,8":1,"20,9":1,"20,10":1,"20,11":1,"21,1":1,"21,2":1,"21,3":1,"21,4":1,"21,5":1,"21,6":1,"21,7":1,"21,8":1,"21,9":1,"21,10":1,"21,11":1,"22,1":1,"22,2":1,"22,3":1,"22,4":1,"22,5":1,"22,6":1,"22,7":1,"22,8":1,"22,9":1,"22,10":1,"22,11":1,"23,1":1,"23,2":1,"23,3":1,"23,4":1,"23,5":1,"23,6":1,"23,7":1,"23,8":1,"23,9":1,"23,10":1,"23,11":1,"24,1":1,"24,2":1,"24,3":1,"24,4":1,"24,5":1,"24,6":1,"24,7":1,"24,8":1,"24,9":1,"24,10":1,"24,11":1,"25,1":1,"25,2":1,"25,3":1,"25,4":1,"25,5":1,"25,6":1,"25,7":1,"25,8":1,"25,9":1,"25,10":1,"25,11":1,"26,1":1,"26,2":1,"26,3":1,"26,4":1,"26,5":1,"26,6":1,"26,7":1,"26,8":1,"26,9":1,"26,10":1,"26,11":1,"27,1":1,"27,2":1,"27,3":1,"27,4":1,"27,5":1,"27,6":1,"27,7":1,"27,8":1,"27,9":1,"27,10":1,"27,11":1,"28,1":1,"28,2":1,"28,3":1,"28,4":1,"28,5":1,"28,6":1,"28,7":1,"28,8":1,"28,9":1,"28,10":1,"28,11":1,"29,1":1,"29,2":1,"29,3":1,"29,4":1,"29,5":1,"29,6":1,"29,7":1,"29,8":1,"29,9":1,"29,10":1,"29,11":1,"30,1":1,"30,2":1,"30,3":1,"30,4":1,"30,5":1,"30,6":1,"30,7":1,"30,8":1,"30,9":1,"30,10":1,"30,11":1,"16,14":2,"16,15":2,"16,16":2,"16,17":2,"16,18":2,"16,19":2,"16,20":2,"16,21":2,"16,22":2,"16,23":2,"16,24":2,"17,14":2,"17,15":2,"17,16":2,"17,17":2,"17,18":2,"17,19":2,"17,20":2,"17,21":2,"17,22":2,"17,23":2,"17,24":2,"18,14":2,"18,15":2,"18,16":2,"18,17":2,"18,18":2,"18,19":2,"18,20":2,"18,21":2,"18,22":2,"18,23":2,"18,24":2,"19,14":2,"19,15":2,"19,16":2,"19,17":2,"19,18":2,"19,19":2,"19,20":2,"19,21":2,"19,22":2,"19,23":2,"19,24":2,"20,14":2,"20,15":2,"20,16":2,"20,17":2,"20,18":2,"20,19":2,"20,20":2,"20,21":2,"20,22":2,"20,23":2,"20,24":2,"21,14":2,"21,15":2,"21,16":2,"21,17":2,"21,18":2,"21,19":2,"21,20":2,"21,21":2,"21,22":2,"21,23":2,"21,24":2,"22,14":2,"22,15":2,"22,16":2,"22,17":2,"22,18":2,"22,19":2,"22,20":2,"22,21":2,"22,22":2,"22,23":2,"22,24":2,"23,14":2,"23,15":2,"23,16":2,"23,17":2,"23,18":2,"23,19":2,"23,20":2,"23,21":2,"23,22":2,"23,23":2,"23,24":2,"24,14":2,"24,15":2,"24,16":2,"24,17":2,"24,18":2,"24,19":2,"24,20":2,"24,21":2,"24,22":2,"24,23":2,"24,24":2,"25,14":2,"25,15":2,"25,16":2,"25,17":2,"25,18":2,"25,19":2,"25,20":2,"25,21":2,"25,22":2,"25,23":2,"25,24":2,"26,14":2,"26,15":2,"26,16":2,"26,17":2,"26,18":2,"26,19":2,"26,20":2,"26,21":2,"26,22":2,"26,23":2,"26,24":2,"27,14":2,"27,15":2,"27,16":2,"27,17":2,"27,18":2,"27,19":2,"27,20":2,"27,21":2,"27,22":2,"27,23":2,"27,24":2,"28,14":2,"28,15":2,"28,16":2,"28,17":2,"28,18":2,"28,19":2,"28,20":2,"28,21":2,"28,22":2,"28,23":2,"28,24":2,"29,14":2,"29,15":2,"29,16":2,"29,17":2,"29,18":2,"29,19":2,"29,20":2,"29,21":2,"29,22":2,"29,23":2,"29,24":2,"30,14":2,"30,15":2,"30,16":2,"30,17":2,"30,18":2,"30,19":2,"30,20":2,"30,21":2,"30,22":2,"30,23":2,"30,24":2,"16,27":3,"16,28":3,"16,29":3,"16,30":3,"16,31":3,"16,32":3,"16,33":3,"16,34":3,"16,35":3,"16,36":3,"16,37":3,"17,27":3,"17,28":3,"17,29":3,"17,30":3,"17,31":3,"17,32":3,"17,33":3,"17,34":3,"17,35":3,"17,36":3,"17,37":3,"18,27":3,"18,28":3,"18,29":3,"18,30":3,"18,31":3,"18,32":3,"18,33":3,"18,34":3,"18,35":3,"18,36":3,"18,37":3,"19,27":3,"19,28":3,"19,29":3,"19,30":3,"19,31":3,"19,32":3,"19,33":3,"19,34":3,"19,35":3,"19,36":3,"19,37":3,"20,27":3,"20,28":3,"20,29":3,"20,30":3,"20,31":3,"20,32":3,"20,33":3,"20,34":3,"20,35":3,"20,36":3,"20,37":3,"21,27":3,"21,28":3,"21,29":3,"21,30":3,"21,31":3,"21,32":3,"21,33":3,"21,34":3,"21,35":3,"21,36":3,"21,37":3,"22,27":3,"22,28":3,"22,29":3,"22,30":3,"22,31":3,"22,32":3,"22,33":3,"22,34":3,"22,35":3,"22,36":3,"22,37":3,"23,27":3,"23,28":3,"23,29":3,"23,30":3,"23,31":3,"23,32":3,"23,33":3,"23,34":3,"23,35":3,"23,36":3,"23,37":3,"24,27":3,"24,28":3,"24,29":3,"24,30":3,"24,31":3,"24,32":3,"24,33":3,"24,34":3,"24,35":3,"24,36":3,"24,37":3,"25,27":3,"25,28":3,"25,29":3,"25,30":3,"25,31":3,"25,32":3,"25,33":3,"25,34":3,"25,35":3,"25,36":3,"25,37":3,"26,27":3,"26,28":3,"26,29":3,"26,30":3,"26,31":3,"26,32":3,"26,33":3,"26,34":3,"26,35":3,"26,36":3,"26,37":3,"27,27":3,"27,28":3,"27,29":3,"27,30":3,"27,31":3,"27,32":3,"27,33":3,"27,34":3,"27,35":3,"27,36":3,"27,37":3,"28,27":3,"28,28":3,"28,29":3,"28,30":3,"28,31":3,"28,32":3,"28,33":3,"28,34":3,"28,35":3,"28,36":3,"28,37":3,"29,27":3,"29,28":3,"29,29":3,"29,30":3,"29,31":3,"29,32":3,"29,33":3,"29,34":3,"29,35":3,"29,36":3,"29,37":3,"30,27":3,"30,28":3,"30,29":3,"30,30":3,"30,31":3,"30,32":3,"30,33":3,"30,34":3,"30,35":3,"30,36":3,"30,37":3,"16,40":4,"16,41":4,"16,42":4,"16,43":4,"16,44":4,"16,45":4,"16,46":4,"16,47":4,"16,48":4,"16,49":4,"16,50":4,"16,51":4,"16,52":4,"17,40":4,"17,41":4,"17,42":4,"17,43":4,"17,44":4,"17,45":4,"17,46":4,"17,47":4,"17,48":4,"17,49":4,"17,50":4,"17,51":4,"17,52":4,"18,40":4,"18,41":4,"18,42":4,"18,43":4,"18,44":4,"18,45":4,"18,46":4,"18,47":4,"18,48":4,"18,49":4,"18,50":4,"18,51":4,"18,52":4,"19,40":4,"19,41":4,"19,42":4,"19,43":4,"19,44":4,"19,45":4,"19,46":4,"19,47":4,"19,48":4,"19,49":4,"19,50":4,"19,51":4,"19,52":4,"20,40":4,"20,41":4,"20,42":4,"20,43":4,"20,44":4,"20,45":4,"20,46":4,"20,47":4,"20,48":4,"20,49":4,"20,50":4,"20,51":4,"20,52":4,"21,40":4,"21,41":4,"21,42":4,"21,43":4,"21,44":4,"21,45":4,"21,46":4,"21,47":4,"21,48":4,"21,49":4,"21,50":4,"21,51":4,"21,52":4,"22,40":4,"22,41":4,"22,42":4,"22,43":4,"22,44":4,"22,45":4,"22,46":4,"22,47":4,"22,48":4,"22,49":4,"22,50":4,"22,51":4,"22,52":4,"23,40":4,"23,41":4,"23,42":4,"23,43":4,"23,44":4,"23,45":4,"23,46":4,"23,47":4,"23,48":4,"23,49":4,"23,50":4,"23,51":4,"23,52":4,"24,40":4,"24,41":4,"24,42":4,"24,43":4,"24,44":4,"24,45":4,"24,46":4,"24,47":4,"24,48":4,"24,49":4,"24,50":4,"24,51":4,"24,52":4,"25,40":4,"25,41":4,"25,42":4,"25,43":4,"25,44":4,"25,45":4,"25,46":4,"25,47":4,"25,48":4,"25,49":4,"25,50":4,"25,51":4,"25,52":4,"26,40":4,"26,41":4,"26,42":4,"26,43":4,"26,44":4,"26,45":4,"26,46":4,"26,47":4,"26,48":4,"26,49":4,"26,50":4,"26,51":4,"26,52":4,"27,40":4,"27,41":4,"27,42":4,"27,43":4,"27,44":4,"27,45":4,"27,46":4,"27,47":4,"27,48":4,"27,49":4,"27,50":4,"27,51":4,"27,52":4,"28,40":4,"28,41":4,"28,42":4,"28,43":4,"28,44":4,"28,45":4,"28,46":4,"28,47":4,"28,48":4,"28,49":4,"28,50":4,"28,51":4,"28,52":4,"29,40":4,"29,41":4,"29,42":4,"29,43":4,"29,44":4,"29,45":4,"29,46":4,"29,47":4,"29,48":4,"29,49":4,"29,50":4,"29,51":4,"29,52":4,"30,40":4,"30,41":4,"30,42":4,"30,43":4,"30,44":4,"30,45":4,"30,46":4,"30,47":4,"30,48":4,"30,49":4,"30,50":4,"30,51":4,"30,52":4,"1,40":3,"1,41":3,"1,42":3,"1,43":3,"1,44":3,"1,45":3,"1,46":3,"1,47":3,"1,48":3,"1,49":3,"1,50":3,"1,51":3,"1,52":3,"2,40":3,"2,41":3,"2,42":3,"2,43":3,"2,44":3,"2,45":3,"2,46":3,"2,47":3,"2,48":3,"2,49":3,"2,50":3,"2,51":3,"2,52":3,"3,40":3,"3,41":3,"3,42":3,"3,43":3,"3,44":3,"3,45":3,"3,46":3,"3,47":3,"3,48":3,"3,49":3,"3,50":3,"3,51":3,"3,52":3,"4,40":3,"4,41":3,"4,42":3,"4,43":3,"4,44":3,"4,45":3,"4,46":3,"4,47":3,"4,48":3,"4,49":3,"4,50":3,"4,51":3,"4,52":3,"5,40":3,"5,41":3,"5,42":3,"5,43":3,"5,44":3,"5,45":3,"5,46":3,"5,47":3,"5,48":3,"5,49":3,"5,50":3,"5,51":3,"5,52":3,"6,40":3,"6,41":3,"6,42":3,"6,43":3,"6,44":3,"6,45":3,"6,46":3,"6,47":3,"6,48":3,"6,49":3,"6,50":3,"6,51":3,"6,52":3,"7,40":3,"7,41":3,"7,42":3,"7,43":3,"7,44":3,"7,45":3,"7,46":3,"7,47":3,"7,48":3,"7,49":3,"7,50":3,"7,51":3,"7,52":3,"8,40":3,"8,41":3,"8,42":3,"8,43":3,"8,44":3,"8,45":3,"8,46":3,"8,47":3,"8,48":3,"8,49":3,"8,50":3,"8,51":3,"8,52":3,"9,40":3,"9,41":3,"9,42":3,"9,43":3,"9,44":3,"9,45":3,"9,46":3,"9,47":3,"9,48":3,"9,49":3,"9,50":3,"9,51":3,"9,52":3,"10,40":3,"10,41":3,"10,42":3,"10,43":3,"10,44":3,"10,45":3,"10,46":3,"10,47":3,"10,48":3,"10,49":3,"10,50":3,"10,51":3,"10,52":3,"11,40":3,"11,41":3,"11,42":3,"11,43":3,"11,44":3,"11,45":3,"11,46":3,"11,47":3,"11,48":3,"11,49":3,"11,50":3,"11,51":3,"11,52":3,"12,40":3,"12,41":3,"12,42":3,"12,43":3,"12,44":3,"12,45":3,"12,46":3,"12,47":3,"12,48":3,"12,49":3,"12,50":3,"12,51":3,"12,52":3,"1,55":2,"1,56":2,"1,57":2,"1,58":2,"1,59":2,"1,60":2,"1,61":2,"1,62":2,"1,63":2,"1,64":2,"2,55":2,"2,56":2,"2,57":2,"2,58":2,"2,59":2,"2,60":2,"2,61":2,"2,62":2,"2,63":2,"2,64":2,"3,55":2,"3,56":2,"3,57":2,"3,58":2,"3,59":2,"3,60":2,"3,61":2,"3,62":2,"3,63":2,"3,64":2,"4,55":2,"4,56":2,"4,57":2,"4,58":2,"4,59":2,"4,60":2,"4,61":2,"4,62":2,"4,63":2,"4,64":2,"5,55":2,"5,56":2,"5,57":2,"5,58":2,"5,59":2,"5,60":2,"5,61":2,"5,62":2,"5,63":2,"5,64":2,"6,55":2,"6,56":2,"6,57":2,"6,58":2,"6,59":2,"6,60":2,"6,61":2,"6,62":2,"6,63":2,"6,64":2,"7,55":2,"7,56":2,"7,57":2,"7,58":2,"7,59":2,"7,60":2,"7,61":2,"7,62":2,"7,63":2,"7,64":2,"8,55":2,"8,56":2,"8,57":2,"8,58":2,"8,59":2,"8,60":2,"8,61":2,"8,62":2,"8,63":2,"8,64":2,"9,55":2,"9,56":2,"9,57":2,"9,58":2,"9,59":2,"9,60":2,"9,61":2,"9,62":2,"9,63":2,"9,64":2,"10,55":2,"10,56":2,"10,57":2,"10,58":2,"10,59":2,"10,60":2,"10,61":2,"10,62":2,"10,63":2,"10,64":2,"11,55":2,"11,56":2,"11,57":2,"11,58":2,"11,59":2,"11,60":2,"11,61":2,"11,62":2,"11,63":2,"11,64":2,"12,55":2,"12,56":2,"12,57":2,"12,58":2,"12,59":2,"12,60":2,"12,61":2,"12,62":2,"12,63":2,"12,64":2,"1,14":1,"1,15":1,"1,16":1,"1,17":1,"1,18":1,"1,19":1,"1,20":1,"1,21":1,"1,22":1,"1,23":1,"1,24":1,"2,14":1,"2,15":1,"2,16":1,"2,17":1,"2,18":1,"2,19":1,"2,20":1,"2,21":1,"2,22":1,"2,23":1,"2,24":1,"3,14":1,"3,15":1,"3,16":1,"3,17":1,"3,18":1,"3,19":1,"3,20":1,"3,21":1,"3,22":1,"3,23":1,"3,24":1,"4,14":1,"4,15":1,"4,16":1,"4,17":1,"4,18":1,"4,19":1,"4,20":1,"4,21":1,"4,22":1,"4,23":1,"4,24":1,"5,14":1,"5,15":1,"5,16":1,"5,17":1,"5,18":1,"5,19":1,"5,20":1,"5,21":1,"5,22":1,"5,23":1,"5,24":1,"6,14":1,"6,15":1,"6,16":1,"6,17":1,"6,18":1,"6,19":1,"6,20":1,"6,21":1,"6,22":1,"6,23":1,"6,24":1,"7,14":1,"7,15":1,"7,16":1,"7,17":1,"7,18":1,"7,19":1,"7,20":1,"7,21":1,"7,22":1,"7,23":1,"7,24":1,"8,14":1,"8,15":1,"8,16":1,"8,17":1,"8,18":1,"8,19":1,"8,20":1,"8,21":1,"8,22":1,"8,23":1,"8,24":1,"9,14":1,"9,15":1,"9,16":1,"9,17":1,"9,18":1,"9,19":1,"9,20":1,"9,21":1,"9,22":1,"9,23":1,"9,24":1,"10,14":1,"10,15":1,"10,16":1,"10,17":1,"10,18":1,"10,19":1,"10,20":1,"10,21":1,"10,22":1,"10,23":1,"10,24":1,"11,14":1,"11,15":1,"11,16":1,"11,17":1,"11,18":1,"11,19":1,"11,20":1,"11,21":1,"11,22":1,"11,23":1,"11,24":1,"12,14":1,"12,15":1,"12,16":1,"12,17":1,"12,18":1,"12,19":1,"12,20":1,"12,21":1,"12,22":1,"12,23":1,"12,24":1,"1,27":4,"1,28":4,"1,29":4,"1,30":4,"1,31":4,"1,32":4,"1,33":4,"1,34":4,"1,35":4,"1,36":4,"1,37":4,"2,27":4,"2,28":4,"2,29":4,"2,30":4,"2,31":4,"2,32":4,"2,33":4,"2,34":4,"2,35":4,"2,36":4,"2,37":4,"3,27":4,"3,28":4,"3,29":4,"3,30":4,"3,31":4,"3,32":4,"3,33":4,"3,34":4,"3,35":4,"3,36":4,"3,37":4,"4,27":4,"4,28":4,"4,29":4,"4,30":4,"4,31":4,"4,32":4,"4,33":4,"4,34":4,"4,35":4,"4,36":4,"4,37":4,"5,27":4,"5,28":4,"5,29":4,"5,30":4,"5,31":4,"5,32":4,"5,33":4,"5,34":4,"5,35":4,"5,36":4,"5,37":4,"6,27":4,"6,28":4,"6,29":4,"6,30":4,"6,31":4,"6,32":4,"6,33":4,"6,34":4,"6,35":4,"6,36":4,"6,37":4,"7,27":4,"7,28":4,"7,29":4,"7,30":4,"7,31":4,"7,32":4,"7,33":4,"7,34":4,"7,35":4,"7,36":4,"7,37":4,"8,27":4,"8,28":4,"8,29":4,"8,30":4,"8,31":4,"8,32":4,"8,33":4,"8,34":4,"8,35":4,"8,36":4,"8,37":4,"9,27":4,"9,28":4,"9,29":4,"9,30":4,"9,31":4,"9,32":4,"9,33":4,"9,34":4,"9,35":4,"9,36":4,"9,37":4,"10,27":4,"10,28":4,"10,29":4,"10,30":4,"10,31":4,"10,32":4,"10,33":4,"10,34":4,"10,35":4,"10,36":4,"10,37":4,"11,27":4,"11,28":4,"11,29":4,"11,30":4,"11,31":4,"11,32":4,"11,33":4,"11,34":4,"11,35":4,"11,36":4,"11,37":4,"12,27":4,"12,28":4,"12,29":4,"12,30":4,"12,31":4,"12,32":4,"12,33":4,"12,34":4,"12,35":4,"12,36":4,"12,37":4,"1,67":3,"1,68":3,"1,69":3,"1,70":3,"1,71":3,"1,72":3,"2,67":3,"2,68":3,"2,69":3,"2,70":3,"2,71":3,"2,72":3,"3,67":3,"3,68":3,"3,69":3,"3,70":3,"3,71":3,"3,72":3,"4,67":3,"4,68":3,"4,69":3,"4,70":3,"4,71":3,"4,72":3,"5,67":3,"5,68":3,"5,69":3,"5,70":3,"5,71":3,"5,72":3,"6,67":3,"6,68":3,"6,69":3,"6,70":3,"6,71":3,"6,72":3,"7,67":3,"7,68":3,"7,69":3,"7,70":3,"7,71":3,"7,72":3,"8,67":3,"8,68":3,"8,69":3,"8,70":3,"8,71":3,"8,72":3,"9,67":3,"9,68":3,"9,69":3,"9,70":3,"9,71":3,"9,72":3,"3,74":3,"3,75":3,"4,74":3,"4,75":3,"5,74":3,"5,75":3,"6,74":3,"6,75":3,"13,4":1,"13,5":1,"14,4":1,"14,5":1,"15,4":1,"15,5":1,"22,12":2,"22,13":2,"23,12":2,"23,13":2,"13,19":1,"13,20":1,"14,19":1,"14,20":1,"15,19":1,"15,20":1,"22,25":3,"22,26":3,"23,25":3,"23,26":3,"13,32":4,"13,33":4,"14,32":4,"14,33":4,"15,32":4,"15,33":4,"22,38":4,"22,39":4,"23,38":4,"23,39":4,"13,46":3,"13,47":3,"14,46":3,"14,47":3,"15,46":3,"15,47":3,"6,53":2,"6,54":2,"7,53":2,"7,54":2,"7,65":3,"7,66":3,"8,65":3,"8,66":3,"4,73":3,"5,73":3},"rooms":[{"id":"maintenance","label":"SERVICE AIRLOCK","r":[1,1,12,8],"theme":0,"short":"AIRLOCK"},{"id":"source","label":"MISSION CONTROL","r":[16,1,30,11],"theme":1,"short":"MISSION"},{"id":"training","label":"EVENT GALLERY","r":[16,14,30,24],"theme":2,"short":"EVENTS"},{"id":"diodes","label":"INPUT LAB","r":[16,27,30,37],"theme":3,"short":"INPUTS"},{"id":"reg","label":"DECISION FOUNDRY","r":[16,40,30,52],"theme":4,"short":"DECISIONS"},{"id":"target","label":"ROVER TEST ARENA","r":[1,40,12,52],"theme":3,"short":"ARENA"},{"id":"interface","label":"OUTPUT STUDIO","r":[1,55,12,64],"theme":2,"short":"OUTPUT"},{"id":"vault","label":"LAMP VAULT","r":[1,14,12,24],"theme":1,"short":"LAMP"},{"id":"scanner","label":"SCANNER VAULT","r":[1,27,12,37],"theme":4,"short":"SCAN"},{"id":"storeDock","label":"EMERGENCY STORES","r":[34,1,40,6],"theme":5},{"id":"storeWorkshop","label":"FUSE WORKSHOP","r":[42,1,49,6],"theme":5},{"id":"storeAnnex","label":"SERVICE TUNNEL","r":[42,8,49,12],"theme":5},{"id":"storeTreasure","label":"SECURE STORAGE","r":[51,1,57,6],"theme":5},{"id":"storeSupply","label":"SPARE PARTS","r":[34,8,40,12],"theme":5},{"id":"storeReward","label":"FLOODLIGHT CACHE","r":[51,8,57,12],"theme":5},{"id":"archiveDock","label":"SIGNAL ARCHIVE","r":[34,15,40,20],"theme":6},{"id":"archiveWorkshop","label":"PATTERN LAB","r":[42,15,49,20],"theme":6},{"id":"archiveAnnex","label":"RELAY CHAMBER","r":[42,22,49,26],"theme":6},{"id":"archiveTreasure","label":"SIGNAL STORAGE","r":[51,15,57,20],"theme":6},{"id":"archiveSupply","label":"DATA WORKBENCH","r":[34,22,40,26],"theme":6},{"id":"archiveReward","label":"REMOTE REPAIR CACHE","r":[51,22,57,26],"theme":6},{"id":"finale","r":[1,67,9,72],"label":"TRANSFER CHAMBER","theme":3},{"id":"finalAirlock","r":[3,74,6,75],"label":"TRANSMISSION","theme":3}],"objects":[{"id":"toolkit","x":2,"y":2,"w":2,"h":2,"sprite":"tool_caddy","theme":0,"label":"REPAIR KIT","action":"Collect repair kit"},{"id":"bridge","x":10,"y":3,"w":2,"h":2,"sprite":"control_console","theme":0,"label":"AIRLOCK CONDUIT","action":"Repair conduit"},{"id":"usb","x":18,"y":2,"w":2,"h":2,"sprite":"kvm_console","theme":1,"label":"LOW LIGHT MISSION","action":"Choose mission"},{"id":"battery","x":28,"y":9,"w":2,"h":2,"sprite":"kvm_console","theme":1,"label":"HIGH TEMPERATURE MISSION","action":"Choose mission"},{"x":26,"y":3,"w":2,"h":2,"sprite":"network_rack","theme":1},{"id":"io","x":17,"y":15,"w":2,"h":2,"sprite":"control_console","theme":2,"label":"EVENT WORKBENCH","action":"Test events"},{"x":27,"y":16,"w":2,"h":2,"sprite":"oscilloscope","theme":2},{"id":"selector","x":17,"y":28,"w":2,"h":2,"sprite":"network_rack","theme":3,"label":"SENSOR LAB","action":"Sample inputs"},{"x":27,"y":29,"w":2,"h":2,"sprite":"kvm_console","theme":3},{"id":"reg","x":17,"y":41,"w":2,"h":2,"sprite":"kvm_console","theme":4,"label":"DECISION CONSOLE","action":"Build condition"},{"x":27,"y":41,"w":2,"h":2,"sprite":"network_rack","theme":4},{"id":"rail","x":23,"y":49,"w":2,"h":2,"sprite":"control_console","theme":4,"label":"OUTPUT ACCESS LOCK","action":"Repair conduit"},{"x":28,"y":49,"w":1,"h":1,"sprite":"motor_driver","theme":4},{"id":"target","x":2,"y":41,"w":2,"h":2,"sprite":"control_console","theme":3,"label":"ROVER INTERLOCK","action":"Test safety logic"},{"id":"quiz","x":10,"y":41,"w":2,"h":2,"sprite":"kvm_console","theme":3,"label":"LOGIC DIAGNOSTIC","action":"Check knowledge"},{"x":10,"y":51,"w":2,"h":2,"sprite":"kvm_console","theme":3},{"id":"interface","x":2,"y":56,"w":2,"h":2,"sprite":"network_rack","theme":2,"label":"WARNING DISPLAY","action":"Test display"},{"id":"usbquiz","x":10,"y":56,"w":2,"h":2,"sprite":"kvm_console","theme":2,"label":"CONTROL DIAGNOSTIC","action":"Check knowledge"},{"id":"finalEntry","x":7,"y":64,"w":1,"h":1,"sprite":"mini_box","theme":2,"label":"TRANSFER CHAMBER","action":"View transfer briefing","finale":"entry"},{"id":"vault","x":2,"y":16,"w":2,"h":2,"sprite":"orange_crate","theme":1,"label":"LAMP VAULT","action":"Solve puzzle"},{"id":"cache","x":10,"y":19,"w":1,"h":1,"sprite":"mini_box","theme":1,"label":"SPARE PART","action":"Collect spare"},{"id":"storeEnter","x":10,"y":23,"w":1,"h":1,"sprite":"mini_box","theme":1,"label":"EMERGENCY STORES","action":"Enter dungeon","portal":true},{"id":"scanner","x":2,"y":29,"w":2,"h":2,"sprite":"orange_crate","theme":4,"label":"SCANNER VAULT","action":"Solve puzzle"},{"id":"archiveEnter","x":10,"y":36,"w":1,"h":1,"sprite":"mini_box","theme":4,"label":"SIGNAL ARCHIVE","action":"Enter dungeon","portal":true},{"x":35,"y":2,"w":1,"h":1,"sprite":"mini_box","theme":5,"portal":true,"id":"storeReturn","label":"RETURN TO STATION","action":"Return"},{"x":38,"y":2,"w":2,"h":2,"sprite":"control_console","theme":5,"id":"storeConduit","label":"RESTORE CONDUIT","action":"Repair conduit"},{"x":43,"y":2,"w":2,"h":2,"sprite":"kvm_console","theme":5,"id":"storeLogic","label":"STOCK CONTROL","action":"Solve puzzle"},{"x":47,"y":2,"w":2,"h":2,"sprite":"battery_cabinet","theme":5},{"x":43,"y":11,"w":1,"h":1,"sprite":"motor_driver","theme":5},{"x":48,"y":10,"w":1,"h":1,"sprite":"mini_box","theme":5,"pickup":true,"id":"storeSpare","label":"SPARE FUSE","action":"Collect bonus"},{"x":54,"y":9,"w":2,"h":2,"sprite":"orange_crate","theme":5,"id":"storeReward","label":"FLOODLIGHT","action":"Claim reward"},{"x":56,"y":1,"w":2,"h":1,"sprite":"network_rack","theme":5},{"x":35,"y":9,"w":2,"h":2,"sprite":"soldering_station","theme":5},{"x":39,"y":10,"w":1,"h":1,"sprite":"mini_box","theme":5,"pickup":true,"id":"storeParts","label":"REPAIR TOKEN","action":"Collect token"},{"x":52,"y":9,"w":1,"h":1,"sprite":"tool_caddy","theme":5},{"x":52,"y":2,"w":2,"h":2,"sprite":"ups_cabinet","theme":5},{"x":35,"y":16,"w":1,"h":1,"sprite":"mini_box","theme":6,"portal":true,"id":"archiveReturn","label":"RETURN TO STATION","action":"Return"},{"x":38,"y":16,"w":2,"h":2,"sprite":"control_console","theme":6,"id":"archiveConduit","label":"RESTORE DATA LOCK","action":"Repair conduit"},{"x":43,"y":16,"w":2,"h":2,"sprite":"kvm_console","theme":6,"id":"archiveLogic","label":"SIGNAL LOGIC","action":"Solve puzzle"},{"x":47,"y":16,"w":2,"h":2,"sprite":"network_rack","theme":6},{"x":43,"y":25,"w":1,"h":1,"sprite":"tool_caddy","theme":6},{"x":48,"y":24,"w":1,"h":1,"sprite":"mini_box","theme":6,"pickup":true,"id":"archiveSpare","label":"DATA CRYSTAL","action":"Collect bonus"},{"x":54,"y":23,"w":2,"h":2,"sprite":"orange_crate","theme":6,"id":"archiveReward","label":"REMOTE REPAIR MODULE","action":"Claim reward"},{"x":56,"y":15,"w":2,"h":1,"sprite":"battery_cabinet","theme":6},{"x":35,"y":23,"w":2,"h":2,"sprite":"oscilloscope","theme":6},{"x":39,"y":24,"w":1,"h":1,"sprite":"mini_box","theme":6,"pickup":true,"id":"archiveParts","label":"SIGNAL TOKEN","action":"Collect token"},{"x":52,"y":23,"w":1,"h":1,"sprite":"motor_driver","theme":6},{"x":52,"y":16,"w":2,"h":2,"sprite":"control_console","theme":6},{"id":"finalHardware","x":1,"y":68,"w":2,"h":1,"sprite":"mini_box","label":"HARDWARE PANEL","action":"Review hardware","theme":3,"finale":"hardware"},{"id":"finalCode","x":8,"y":68,"w":2,"h":1,"sprite":"mini_box","label":"PROGRAM PANEL","action":"Review program","theme":3,"finale":"code"},{"id":"finalLogic","x":1,"y":70,"w":2,"h":1,"sprite":"mini_box","label":"LOGIC PANEL","action":"Solve logic lock","theme":3,"finale":"logic"},{"id":"finalMath","x":8,"y":70,"w":2,"h":1,"sprite":"mini_box","label":"MATHS PANEL","action":"Solve maths lock","theme":3,"finale":"math"},{"id":"exit","x":4,"y":75,"w":2,"h":1,"sprite":"mini_box","label":"TRANSMIT REPORT","action":"Finish chapter","theme":3,"finale":"exit"},{"x":5,"y":17,"w":2,"h":2,"sprite":"tool_caddy","theme":1},{"x":5,"y":21,"w":2,"h":2,"sprite":"orange_crate","theme":1},{"x":24,"y":18,"w":2,"h":2,"sprite":"oscilloscope","theme":2},{"x":24,"y":21,"w":2,"h":1,"sprite":"control_console","theme":2},{"x":25,"y":33,"w":2,"h":2,"sprite":"network_rack","theme":3},{"x":18,"y":47,"w":2,"h":2,"sprite":"motor_driver","theme":4},{"x":27,"y":47,"w":2,"h":2,"sprite":"network_rack","theme":4},{"x":3,"y":47,"w":2,"h":2,"sprite":"motor_driver","theme":3},{"x":9,"y":47,"w":2,"h":2,"sprite":"control_console","theme":3},{"x":5,"y":30,"w":2,"h":2,"sprite":"network_rack","theme":4}],"gates":[{"id":"selector","cells":[[22,25],[23,25]]},{"id":"reg","cells":[[22,38],[23,38]]},{"id":"target","cells":[[15,46],[15,47]]},{"id":"interface","cells":[[6,53],[7,53]]},{"id":"vault","cells":[[15,19],[15,20]]},{"id":"storeGate1","cells":[[41,3],[41,4]]},{"id":"storeGate2","cells":[[50,3],[50,4]]},{"id":"archiveGate1","cells":[[41,17],[41,18]]},{"id":"archiveGate2","cells":[[50,17],[50,18]]},{"id":"finalEntryGate","cells":[[7,65],[8,65]]},{"id":"finalDoor","cells":[[4,73],[5,73]]}],"start":[5,4],"bots":[{"id":"botA","label":"FAULTY INPUT ROVER","path":[[23,31],[24,31],[25,31],[25,32],[24,32],[23,32]],"theme":3},{"id":"botB","label":"FAULTY CONTROL BOT","path":[[23,45],[24,45],[25,45],[25,46],[24,46],[23,46]],"theme":4},{"id":"botC","label":"FAULTY DISPLAY BOT","path":[[6,60],[7,60],[8,60],[8,61],[7,61],[6,61]],"theme":2},{"id":"storeBot","label":"FAULTY STOCK BOT","path":[[43,9],[44,9],[45,9],[46,9],[47,9],[47,10],[46,10],[45,10],[44,10],[43,10]],"theme":5},{"id":"archiveBot","label":"FAULTY RELAY BOT","path":[[43,23],[44,23],[45,23],[46,23],[47,23],[47,24],[46,24],[45,24],[44,24],[43,24]],"theme":6}]};
if(IS_CONTROL)Object.assign(CFG,CHAPTER3_CFG);
const CHAPTER4_CFG={"cols":60,"rows":75,"floors":{"34,1":5,"35,1":5,"36,1":5,"37,1":5,"38,1":5,"39,1":5,"40,1":5,"34,2":5,"35,2":5,"36,2":5,"37,2":5,"38,2":5,"39,2":5,"40,2":5,"34,3":5,"35,3":5,"36,3":5,"37,3":5,"38,3":5,"39,3":5,"40,3":5,"34,4":5,"35,4":5,"36,4":5,"37,4":5,"38,4":5,"39,4":5,"40,4":5,"34,5":5,"35,5":5,"36,5":5,"37,5":5,"38,5":5,"39,5":5,"40,5":5,"34,6":5,"35,6":5,"36,6":5,"37,6":5,"38,6":5,"39,6":5,"40,6":5,"42,1":5,"43,1":5,"44,1":5,"45,1":5,"46,1":5,"47,1":5,"48,1":5,"49,1":5,"42,2":5,"43,2":5,"44,2":5,"45,2":5,"46,2":5,"47,2":5,"48,2":5,"49,2":5,"42,3":5,"43,3":5,"44,3":5,"45,3":5,"46,3":5,"47,3":5,"48,3":5,"49,3":5,"42,4":5,"43,4":5,"44,4":5,"45,4":5,"46,4":5,"47,4":5,"48,4":5,"49,4":5,"42,5":5,"43,5":5,"44,5":5,"45,5":5,"46,5":5,"47,5":5,"48,5":5,"49,5":5,"42,6":5,"43,6":5,"44,6":5,"45,6":5,"46,6":5,"47,6":5,"48,6":5,"49,6":5,"42,8":5,"43,8":5,"44,8":5,"45,8":5,"46,8":5,"47,8":5,"48,8":5,"49,8":5,"42,9":5,"43,9":5,"44,9":5,"45,9":5,"46,9":5,"47,9":5,"48,9":5,"49,9":5,"42,10":5,"43,10":5,"44,10":5,"45,10":5,"46,10":5,"47,10":5,"48,10":5,"49,10":5,"42,11":5,"43,11":5,"44,11":5,"45,11":5,"46,11":5,"47,11":5,"48,11":5,"49,11":5,"42,12":5,"43,12":5,"44,12":5,"45,12":5,"46,12":5,"47,12":5,"48,12":5,"49,12":5,"51,1":5,"52,1":5,"53,1":5,"54,1":5,"55,1":5,"56,1":5,"57,1":5,"51,2":5,"52,2":5,"53,2":5,"54,2":5,"55,2":5,"56,2":5,"57,2":5,"51,3":5,"52,3":5,"53,3":5,"54,3":5,"55,3":5,"56,3":5,"57,3":5,"51,4":5,"52,4":5,"53,4":5,"54,4":5,"55,4":5,"56,4":5,"57,4":5,"51,5":5,"52,5":5,"53,5":5,"54,5":5,"55,5":5,"56,5":5,"57,5":5,"51,6":5,"52,6":5,"53,6":5,"54,6":5,"55,6":5,"56,6":5,"57,6":5,"34,8":5,"35,8":5,"36,8":5,"37,8":5,"38,8":5,"39,8":5,"40,8":5,"34,9":5,"35,9":5,"36,9":5,"37,9":5,"38,9":5,"39,9":5,"40,9":5,"34,10":5,"35,10":5,"36,10":5,"37,10":5,"38,10":5,"39,10":5,"40,10":5,"34,11":5,"35,11":5,"36,11":5,"37,11":5,"38,11":5,"39,11":5,"40,11":5,"34,12":5,"35,12":5,"36,12":5,"37,12":5,"38,12":5,"39,12":5,"40,12":5,"51,8":5,"52,8":5,"53,8":5,"54,8":5,"55,8":5,"56,8":5,"57,8":5,"51,9":5,"52,9":5,"53,9":5,"54,9":5,"55,9":5,"56,9":5,"57,9":5,"51,10":5,"52,10":5,"53,10":5,"54,10":5,"55,10":5,"56,10":5,"57,10":5,"51,11":5,"52,11":5,"53,11":5,"54,11":5,"55,11":5,"56,11":5,"57,11":5,"51,12":5,"52,12":5,"53,12":5,"54,12":5,"55,12":5,"56,12":5,"57,12":5,"41,3":5,"41,4":5,"50,3":5,"50,4":5,"45,7":5,"46,7":5,"36,7":5,"37,7":5,"54,7":5,"55,7":5,"34,15":6,"35,15":6,"36,15":6,"37,15":6,"38,15":6,"39,15":6,"40,15":6,"34,16":6,"35,16":6,"36,16":6,"37,16":6,"38,16":6,"39,16":6,"40,16":6,"34,17":6,"35,17":6,"36,17":6,"37,17":6,"38,17":6,"39,17":6,"40,17":6,"34,18":6,"35,18":6,"36,18":6,"37,18":6,"38,18":6,"39,18":6,"40,18":6,"34,19":6,"35,19":6,"36,19":6,"37,19":6,"38,19":6,"39,19":6,"40,19":6,"34,20":6,"35,20":6,"36,20":6,"37,20":6,"38,20":6,"39,20":6,"40,20":6,"42,15":6,"43,15":6,"44,15":6,"45,15":6,"46,15":6,"47,15":6,"48,15":6,"49,15":6,"42,16":6,"43,16":6,"44,16":6,"45,16":6,"46,16":6,"47,16":6,"48,16":6,"49,16":6,"42,17":6,"43,17":6,"44,17":6,"45,17":6,"46,17":6,"47,17":6,"48,17":6,"49,17":6,"42,18":6,"43,18":6,"44,18":6,"45,18":6,"46,18":6,"47,18":6,"48,18":6,"49,18":6,"42,19":6,"43,19":6,"44,19":6,"45,19":6,"46,19":6,"47,19":6,"48,19":6,"49,19":6,"42,20":6,"43,20":6,"44,20":6,"45,20":6,"46,20":6,"47,20":6,"48,20":6,"49,20":6,"42,22":6,"43,22":6,"44,22":6,"45,22":6,"46,22":6,"47,22":6,"48,22":6,"49,22":6,"42,23":6,"43,23":6,"44,23":6,"45,23":6,"46,23":6,"47,23":6,"48,23":6,"49,23":6,"42,24":6,"43,24":6,"44,24":6,"45,24":6,"46,24":6,"47,24":6,"48,24":6,"49,24":6,"42,25":6,"43,25":6,"44,25":6,"45,25":6,"46,25":6,"47,25":6,"48,25":6,"49,25":6,"42,26":6,"43,26":6,"44,26":6,"45,26":6,"46,26":6,"47,26":6,"48,26":6,"49,26":6,"51,15":6,"52,15":6,"53,15":6,"54,15":6,"55,15":6,"56,15":6,"57,15":6,"51,16":6,"52,16":6,"53,16":6,"54,16":6,"55,16":6,"56,16":6,"57,16":6,"51,17":6,"52,17":6,"53,17":6,"54,17":6,"55,17":6,"56,17":6,"57,17":6,"51,18":6,"52,18":6,"53,18":6,"54,18":6,"55,18":6,"56,18":6,"57,18":6,"51,19":6,"52,19":6,"53,19":6,"54,19":6,"55,19":6,"56,19":6,"57,19":6,"51,20":6,"52,20":6,"53,20":6,"54,20":6,"55,20":6,"56,20":6,"57,20":6,"34,22":6,"35,22":6,"36,22":6,"37,22":6,"38,22":6,"39,22":6,"40,22":6,"34,23":6,"35,23":6,"36,23":6,"37,23":6,"38,23":6,"39,23":6,"40,23":6,"34,24":6,"35,24":6,"36,24":6,"37,24":6,"38,24":6,"39,24":6,"40,24":6,"34,25":6,"35,25":6,"36,25":6,"37,25":6,"38,25":6,"39,25":6,"40,25":6,"34,26":6,"35,26":6,"36,26":6,"37,26":6,"38,26":6,"39,26":6,"40,26":6,"51,22":6,"52,22":6,"53,22":6,"54,22":6,"55,22":6,"56,22":6,"57,22":6,"51,23":6,"52,23":6,"53,23":6,"54,23":6,"55,23":6,"56,23":6,"57,23":6,"51,24":6,"52,24":6,"53,24":6,"54,24":6,"55,24":6,"56,24":6,"57,24":6,"51,25":6,"52,25":6,"53,25":6,"54,25":6,"55,25":6,"56,25":6,"57,25":6,"51,26":6,"52,26":6,"53,26":6,"54,26":6,"55,26":6,"56,26":6,"57,26":6,"41,17":6,"41,18":6,"50,17":6,"50,18":6,"45,21":6,"46,21":6,"36,21":6,"37,21":6,"54,21":6,"55,21":6,"1,1":0,"1,2":0,"1,3":0,"1,4":0,"1,5":0,"1,6":0,"1,7":0,"1,8":0,"1,9":0,"2,1":0,"2,2":0,"2,3":0,"2,4":0,"2,5":0,"2,6":0,"2,7":0,"2,8":0,"2,9":0,"3,1":0,"3,2":0,"3,3":0,"3,4":0,"3,5":0,"3,6":0,"3,7":0,"3,8":0,"3,9":0,"4,1":0,"4,2":0,"4,3":0,"4,4":0,"4,5":0,"4,6":0,"4,7":0,"4,8":0,"4,9":0,"5,1":0,"5,2":0,"5,3":0,"5,4":0,"5,5":0,"5,6":0,"5,7":0,"5,8":0,"5,9":0,"6,1":0,"6,2":0,"6,3":0,"6,4":0,"6,5":0,"6,6":0,"6,7":0,"6,8":0,"6,9":0,"7,1":0,"7,2":0,"7,3":0,"7,4":0,"7,5":0,"7,6":0,"7,7":0,"7,8":0,"7,9":0,"8,1":0,"8,2":0,"8,3":0,"8,4":0,"8,5":0,"8,6":0,"8,7":0,"8,8":0,"8,9":0,"9,1":0,"9,2":0,"9,3":0,"9,4":0,"9,5":0,"9,6":0,"9,7":0,"9,8":0,"9,9":0,"10,1":0,"10,2":0,"10,3":0,"10,4":0,"10,5":0,"10,6":0,"10,7":0,"10,8":0,"10,9":0,"11,1":0,"11,2":0,"11,3":0,"11,4":0,"11,5":0,"11,6":0,"11,7":0,"11,8":0,"11,9":0,"12,1":0,"12,2":0,"12,3":0,"12,4":0,"12,5":0,"12,6":0,"12,7":0,"12,8":0,"12,9":0,"16,1":1,"16,2":1,"16,3":1,"16,4":1,"16,5":1,"16,6":1,"16,7":1,"16,8":1,"16,9":1,"17,1":1,"17,2":1,"17,3":1,"17,4":1,"17,5":1,"17,6":1,"17,7":1,"17,8":1,"17,9":1,"18,1":1,"18,2":1,"18,3":1,"18,4":1,"18,5":1,"18,6":1,"18,7":1,"18,8":1,"18,9":1,"19,1":1,"19,2":1,"19,3":1,"19,4":1,"19,5":1,"19,6":1,"19,7":1,"19,8":1,"19,9":1,"20,1":1,"20,2":1,"20,3":1,"20,4":1,"20,5":1,"20,6":1,"20,7":1,"20,8":1,"20,9":1,"21,1":1,"21,2":1,"21,3":1,"21,4":1,"21,5":1,"21,6":1,"21,7":1,"21,8":1,"21,9":1,"22,1":1,"22,2":1,"22,3":1,"22,4":1,"22,5":1,"22,6":1,"22,7":1,"22,8":1,"22,9":1,"23,1":1,"23,2":1,"23,3":1,"23,4":1,"23,5":1,"23,6":1,"23,7":1,"23,8":1,"23,9":1,"24,1":1,"24,2":1,"24,3":1,"24,4":1,"24,5":1,"24,6":1,"24,7":1,"24,8":1,"24,9":1,"25,1":1,"25,2":1,"25,3":1,"25,4":1,"25,5":1,"25,6":1,"25,7":1,"25,8":1,"25,9":1,"26,1":1,"26,2":1,"26,3":1,"26,4":1,"26,5":1,"26,6":1,"26,7":1,"26,8":1,"26,9":1,"27,1":1,"27,2":1,"27,3":1,"27,4":1,"27,5":1,"27,6":1,"27,7":1,"27,8":1,"27,9":1,"28,1":1,"28,2":1,"28,3":1,"28,4":1,"28,5":1,"28,6":1,"28,7":1,"28,8":1,"28,9":1,"29,1":1,"29,2":1,"29,3":1,"29,4":1,"29,5":1,"29,6":1,"29,7":1,"29,8":1,"29,9":1,"30,1":1,"30,2":1,"30,3":1,"30,4":1,"30,5":1,"30,6":1,"30,7":1,"30,8":1,"30,9":1,"16,13":2,"16,14":2,"16,15":2,"16,16":2,"16,17":2,"16,18":2,"16,19":2,"16,20":2,"16,21":2,"16,22":2,"16,23":2,"16,24":2,"17,13":2,"17,14":2,"17,15":2,"17,16":2,"17,17":2,"17,18":2,"17,19":2,"17,20":2,"17,21":2,"17,22":2,"17,23":2,"17,24":2,"18,13":2,"18,14":2,"18,15":2,"18,16":2,"18,17":2,"18,18":2,"18,19":2,"18,20":2,"18,21":2,"18,22":2,"18,23":2,"18,24":2,"19,13":2,"19,14":2,"19,15":2,"19,16":2,"19,17":2,"19,18":2,"19,19":2,"19,20":2,"19,21":2,"19,22":2,"19,23":2,"19,24":2,"20,13":2,"20,14":2,"20,15":2,"20,16":2,"20,17":2,"20,18":2,"20,19":2,"20,20":2,"20,21":2,"20,22":2,"20,23":2,"20,24":2,"21,13":2,"21,14":2,"21,15":2,"21,16":2,"21,17":2,"21,18":2,"21,19":2,"21,20":2,"21,21":2,"21,22":2,"21,23":2,"21,24":2,"22,13":2,"22,14":2,"22,15":2,"22,16":2,"22,17":2,"22,18":2,"22,19":2,"22,20":2,"22,21":2,"22,22":2,"22,23":2,"22,24":2,"23,13":2,"23,14":2,"23,15":2,"23,16":2,"23,17":2,"23,18":2,"23,19":2,"23,20":2,"23,21":2,"23,22":2,"23,23":2,"23,24":2,"24,13":2,"24,14":2,"24,15":2,"24,16":2,"24,17":2,"24,18":2,"24,19":2,"24,20":2,"24,21":2,"24,22":2,"24,23":2,"24,24":2,"25,13":2,"25,14":2,"25,15":2,"25,16":2,"25,17":2,"25,18":2,"25,19":2,"25,20":2,"25,21":2,"25,22":2,"25,23":2,"25,24":2,"26,13":2,"26,14":2,"26,15":2,"26,16":2,"26,17":2,"26,18":2,"26,19":2,"26,20":2,"26,21":2,"26,22":2,"26,23":2,"26,24":2,"27,13":2,"27,14":2,"27,15":2,"27,16":2,"27,17":2,"27,18":2,"27,19":2,"27,20":2,"27,21":2,"27,22":2,"27,23":2,"27,24":2,"28,13":2,"28,14":2,"28,15":2,"28,16":2,"28,17":2,"28,18":2,"28,19":2,"28,20":2,"28,21":2,"28,22":2,"28,23":2,"28,24":2,"29,13":2,"29,14":2,"29,15":2,"29,16":2,"29,17":2,"29,18":2,"29,19":2,"29,20":2,"29,21":2,"29,22":2,"29,23":2,"29,24":2,"30,13":2,"30,14":2,"30,15":2,"30,16":2,"30,17":2,"30,18":2,"30,19":2,"30,20":2,"30,21":2,"30,22":2,"30,23":2,"30,24":2,"1,13":3,"1,14":3,"1,15":3,"1,16":3,"1,17":3,"1,18":3,"1,19":3,"1,20":3,"1,21":3,"1,22":3,"1,23":3,"1,24":3,"2,13":3,"2,14":3,"2,15":3,"2,16":3,"2,17":3,"2,18":3,"2,19":3,"2,20":3,"2,21":3,"2,22":3,"2,23":3,"2,24":3,"3,13":3,"3,14":3,"3,15":3,"3,16":3,"3,17":3,"3,18":3,"3,19":3,"3,20":3,"3,21":3,"3,22":3,"3,23":3,"3,24":3,"4,13":3,"4,14":3,"4,15":3,"4,16":3,"4,17":3,"4,18":3,"4,19":3,"4,20":3,"4,21":3,"4,22":3,"4,23":3,"4,24":3,"5,13":3,"5,14":3,"5,15":3,"5,16":3,"5,17":3,"5,18":3,"5,19":3,"5,20":3,"5,21":3,"5,22":3,"5,23":3,"5,24":3,"6,13":3,"6,14":3,"6,15":3,"6,16":3,"6,17":3,"6,18":3,"6,19":3,"6,20":3,"6,21":3,"6,22":3,"6,23":3,"6,24":3,"7,13":3,"7,14":3,"7,15":3,"7,16":3,"7,17":3,"7,18":3,"7,19":3,"7,20":3,"7,21":3,"7,22":3,"7,23":3,"7,24":3,"8,13":3,"8,14":3,"8,15":3,"8,16":3,"8,17":3,"8,18":3,"8,19":3,"8,20":3,"8,21":3,"8,22":3,"8,23":3,"8,24":3,"9,13":3,"9,14":3,"9,15":3,"9,16":3,"9,17":3,"9,18":3,"9,19":3,"9,20":3,"9,21":3,"9,22":3,"9,23":3,"9,24":3,"10,13":3,"10,14":3,"10,15":3,"10,16":3,"10,17":3,"10,18":3,"10,19":3,"10,20":3,"10,21":3,"10,22":3,"10,23":3,"10,24":3,"11,13":3,"11,14":3,"11,15":3,"11,16":3,"11,17":3,"11,18":3,"11,19":3,"11,20":3,"11,21":3,"11,22":3,"11,23":3,"11,24":3,"12,13":3,"12,14":3,"12,15":3,"12,16":3,"12,17":3,"12,18":3,"12,19":3,"12,20":3,"12,21":3,"12,22":3,"12,23":3,"12,24":3,"1,28":4,"1,29":4,"1,30":4,"1,31":4,"1,32":4,"1,33":4,"1,34":4,"1,35":4,"1,36":4,"1,37":4,"1,38":4,"1,39":4,"1,40":4,"1,41":4,"2,28":4,"2,29":4,"2,30":4,"2,31":4,"2,32":4,"2,33":4,"2,34":4,"2,35":4,"2,36":4,"2,37":4,"2,38":4,"2,39":4,"2,40":4,"2,41":4,"3,28":4,"3,29":4,"3,30":4,"3,31":4,"3,32":4,"3,33":4,"3,34":4,"3,35":4,"3,36":4,"3,37":4,"3,38":4,"3,39":4,"3,40":4,"3,41":4,"4,28":4,"4,29":4,"4,30":4,"4,31":4,"4,32":4,"4,33":4,"4,34":4,"4,35":4,"4,36":4,"4,37":4,"4,38":4,"4,39":4,"4,40":4,"4,41":4,"5,28":4,"5,29":4,"5,30":4,"5,31":4,"5,32":4,"5,33":4,"5,34":4,"5,35":4,"5,36":4,"5,37":4,"5,38":4,"5,39":4,"5,40":4,"5,41":4,"6,28":4,"6,29":4,"6,30":4,"6,31":4,"6,32":4,"6,33":4,"6,34":4,"6,35":4,"6,36":4,"6,37":4,"6,38":4,"6,39":4,"6,40":4,"6,41":4,"7,28":4,"7,29":4,"7,30":4,"7,31":4,"7,32":4,"7,33":4,"7,34":4,"7,35":4,"7,36":4,"7,37":4,"7,38":4,"7,39":4,"7,40":4,"7,41":4,"8,28":4,"8,29":4,"8,30":4,"8,31":4,"8,32":4,"8,33":4,"8,34":4,"8,35":4,"8,36":4,"8,37":4,"8,38":4,"8,39":4,"8,40":4,"8,41":4,"9,28":4,"9,29":4,"9,30":4,"9,31":4,"9,32":4,"9,33":4,"9,34":4,"9,35":4,"9,36":4,"9,37":4,"9,38":4,"9,39":4,"9,40":4,"9,41":4,"10,28":4,"10,29":4,"10,30":4,"10,31":4,"10,32":4,"10,33":4,"10,34":4,"10,35":4,"10,36":4,"10,37":4,"10,38":4,"10,39":4,"10,40":4,"10,41":4,"11,28":4,"11,29":4,"11,30":4,"11,31":4,"11,32":4,"11,33":4,"11,34":4,"11,35":4,"11,36":4,"11,37":4,"11,38":4,"11,39":4,"11,40":4,"11,41":4,"12,28":4,"12,29":4,"12,30":4,"12,31":4,"12,32":4,"12,33":4,"12,34":4,"12,35":4,"12,36":4,"12,37":4,"12,38":4,"12,39":4,"12,40":4,"12,41":4,"16,28":3,"16,29":3,"16,30":3,"16,31":3,"16,32":3,"16,33":3,"16,34":3,"16,35":3,"16,36":3,"16,37":3,"16,38":3,"16,39":3,"16,40":3,"16,41":3,"17,28":3,"17,29":3,"17,30":3,"17,31":3,"17,32":3,"17,33":3,"17,34":3,"17,35":3,"17,36":3,"17,37":3,"17,38":3,"17,39":3,"17,40":3,"17,41":3,"18,28":3,"18,29":3,"18,30":3,"18,31":3,"18,32":3,"18,33":3,"18,34":3,"18,35":3,"18,36":3,"18,37":3,"18,38":3,"18,39":3,"18,40":3,"18,41":3,"19,28":3,"19,29":3,"19,30":3,"19,31":3,"19,32":3,"19,33":3,"19,34":3,"19,35":3,"19,36":3,"19,37":3,"19,38":3,"19,39":3,"19,40":3,"19,41":3,"20,28":3,"20,29":3,"20,30":3,"20,31":3,"20,32":3,"20,33":3,"20,34":3,"20,35":3,"20,36":3,"20,37":3,"20,38":3,"20,39":3,"20,40":3,"20,41":3,"21,28":3,"21,29":3,"21,30":3,"21,31":3,"21,32":3,"21,33":3,"21,34":3,"21,35":3,"21,36":3,"21,37":3,"21,38":3,"21,39":3,"21,40":3,"21,41":3,"22,28":3,"22,29":3,"22,30":3,"22,31":3,"22,32":3,"22,33":3,"22,34":3,"22,35":3,"22,36":3,"22,37":3,"22,38":3,"22,39":3,"22,40":3,"22,41":3,"23,28":3,"23,29":3,"23,30":3,"23,31":3,"23,32":3,"23,33":3,"23,34":3,"23,35":3,"23,36":3,"23,37":3,"23,38":3,"23,39":3,"23,40":3,"23,41":3,"24,28":3,"24,29":3,"24,30":3,"24,31":3,"24,32":3,"24,33":3,"24,34":3,"24,35":3,"24,36":3,"24,37":3,"24,38":3,"24,39":3,"24,40":3,"24,41":3,"25,28":3,"25,29":3,"25,30":3,"25,31":3,"25,32":3,"25,33":3,"25,34":3,"25,35":3,"25,36":3,"25,37":3,"25,38":3,"25,39":3,"25,40":3,"25,41":3,"26,28":3,"26,29":3,"26,30":3,"26,31":3,"26,32":3,"26,33":3,"26,34":3,"26,35":3,"26,36":3,"26,37":3,"26,38":3,"26,39":3,"26,40":3,"26,41":3,"27,28":3,"27,29":3,"27,30":3,"27,31":3,"27,32":3,"27,33":3,"27,34":3,"27,35":3,"27,36":3,"27,37":3,"27,38":3,"27,39":3,"27,40":3,"27,41":3,"28,28":3,"28,29":3,"28,30":3,"28,31":3,"28,32":3,"28,33":3,"28,34":3,"28,35":3,"28,36":3,"28,37":3,"28,38":3,"28,39":3,"28,40":3,"28,41":3,"29,28":3,"29,29":3,"29,30":3,"29,31":3,"29,32":3,"29,33":3,"29,34":3,"29,35":3,"29,36":3,"29,37":3,"29,38":3,"29,39":3,"29,40":3,"29,41":3,"30,28":3,"30,29":3,"30,30":3,"30,31":3,"30,32":3,"30,33":3,"30,34":3,"30,35":3,"30,36":3,"30,37":3,"30,38":3,"30,39":3,"30,40":3,"30,41":3,"16,45":2,"16,46":2,"16,47":2,"16,48":2,"16,49":2,"16,50":2,"16,51":2,"16,52":2,"16,53":2,"16,54":2,"16,55":2,"16,56":2,"17,45":2,"17,46":2,"17,47":2,"17,48":2,"17,49":2,"17,50":2,"17,51":2,"17,52":2,"17,53":2,"17,54":2,"17,55":2,"17,56":2,"18,45":2,"18,46":2,"18,47":2,"18,48":2,"18,49":2,"18,50":2,"18,51":2,"18,52":2,"18,53":2,"18,54":2,"18,55":2,"18,56":2,"19,45":2,"19,46":2,"19,47":2,"19,48":2,"19,49":2,"19,50":2,"19,51":2,"19,52":2,"19,53":2,"19,54":2,"19,55":2,"19,56":2,"20,45":2,"20,46":2,"20,47":2,"20,48":2,"20,49":2,"20,50":2,"20,51":2,"20,52":2,"20,53":2,"20,54":2,"20,55":2,"20,56":2,"21,45":2,"21,46":2,"21,47":2,"21,48":2,"21,49":2,"21,50":2,"21,51":2,"21,52":2,"21,53":2,"21,54":2,"21,55":2,"21,56":2,"22,45":2,"22,46":2,"22,47":2,"22,48":2,"22,49":2,"22,50":2,"22,51":2,"22,52":2,"22,53":2,"22,54":2,"22,55":2,"22,56":2,"23,45":2,"23,46":2,"23,47":2,"23,48":2,"23,49":2,"23,50":2,"23,51":2,"23,52":2,"23,53":2,"23,54":2,"23,55":2,"23,56":2,"24,45":2,"24,46":2,"24,47":2,"24,48":2,"24,49":2,"24,50":2,"24,51":2,"24,52":2,"24,53":2,"24,54":2,"24,55":2,"24,56":2,"25,45":2,"25,46":2,"25,47":2,"25,48":2,"25,49":2,"25,50":2,"25,51":2,"25,52":2,"25,53":2,"25,54":2,"25,55":2,"25,56":2,"26,45":2,"26,46":2,"26,47":2,"26,48":2,"26,49":2,"26,50":2,"26,51":2,"26,52":2,"26,53":2,"26,54":2,"26,55":2,"26,56":2,"27,45":2,"27,46":2,"27,47":2,"27,48":2,"27,49":2,"27,50":2,"27,51":2,"27,52":2,"27,53":2,"27,54":2,"27,55":2,"27,56":2,"28,45":2,"28,46":2,"28,47":2,"28,48":2,"28,49":2,"28,50":2,"28,51":2,"28,52":2,"28,53":2,"28,54":2,"28,55":2,"28,56":2,"29,45":2,"29,46":2,"29,47":2,"29,48":2,"29,49":2,"29,50":2,"29,51":2,"29,52":2,"29,53":2,"29,54":2,"29,55":2,"29,56":2,"30,45":2,"30,46":2,"30,47":2,"30,48":2,"30,49":2,"30,50":2,"30,51":2,"30,52":2,"30,53":2,"30,54":2,"30,55":2,"30,56":2,"1,45":1,"1,46":1,"1,47":1,"1,48":1,"1,49":1,"1,50":1,"1,51":1,"1,52":1,"1,53":1,"1,54":1,"1,55":1,"1,56":1,"2,45":1,"2,46":1,"2,47":1,"2,48":1,"2,49":1,"2,50":1,"2,51":1,"2,52":1,"2,53":1,"2,54":1,"2,55":1,"2,56":1,"3,45":1,"3,46":1,"3,47":1,"3,48":1,"3,49":1,"3,50":1,"3,51":1,"3,52":1,"3,53":1,"3,54":1,"3,55":1,"3,56":1,"4,45":1,"4,46":1,"4,47":1,"4,48":1,"4,49":1,"4,50":1,"4,51":1,"4,52":1,"4,53":1,"4,54":1,"4,55":1,"4,56":1,"5,45":1,"5,46":1,"5,47":1,"5,48":1,"5,49":1,"5,50":1,"5,51":1,"5,52":1,"5,53":1,"5,54":1,"5,55":1,"5,56":1,"6,45":1,"6,46":1,"6,47":1,"6,48":1,"6,49":1,"6,50":1,"6,51":1,"6,52":1,"6,53":1,"6,54":1,"6,55":1,"6,56":1,"7,45":1,"7,46":1,"7,47":1,"7,48":1,"7,49":1,"7,50":1,"7,51":1,"7,52":1,"7,53":1,"7,54":1,"7,55":1,"7,56":1,"8,45":1,"8,46":1,"8,47":1,"8,48":1,"8,49":1,"8,50":1,"8,51":1,"8,52":1,"8,53":1,"8,54":1,"8,55":1,"8,56":1,"9,45":1,"9,46":1,"9,47":1,"9,48":1,"9,49":1,"9,50":1,"9,51":1,"9,52":1,"9,53":1,"9,54":1,"9,55":1,"9,56":1,"10,45":1,"10,46":1,"10,47":1,"10,48":1,"10,49":1,"10,50":1,"10,51":1,"10,52":1,"10,53":1,"10,54":1,"10,55":1,"10,56":1,"11,45":1,"11,46":1,"11,47":1,"11,48":1,"11,49":1,"11,50":1,"11,51":1,"11,52":1,"11,53":1,"11,54":1,"11,55":1,"11,56":1,"12,45":1,"12,46":1,"12,47":1,"12,48":1,"12,49":1,"12,50":1,"12,51":1,"12,52":1,"12,53":1,"12,54":1,"12,55":1,"12,56":1,"1,60":4,"1,61":4,"1,62":4,"1,63":4,"1,64":4,"1,65":4,"1,66":4,"1,67":4,"1,68":4,"1,69":4,"2,60":4,"2,61":4,"2,62":4,"2,63":4,"2,64":4,"2,65":4,"2,66":4,"2,67":4,"2,68":4,"2,69":4,"3,60":4,"3,61":4,"3,62":4,"3,63":4,"3,64":4,"3,65":4,"3,66":4,"3,67":4,"3,68":4,"3,69":4,"4,60":4,"4,61":4,"4,62":4,"4,63":4,"4,64":4,"4,65":4,"4,66":4,"4,67":4,"4,68":4,"4,69":4,"5,60":4,"5,61":4,"5,62":4,"5,63":4,"5,64":4,"5,65":4,"5,66":4,"5,67":4,"5,68":4,"5,69":4,"6,60":4,"6,61":4,"6,62":4,"6,63":4,"6,64":4,"6,65":4,"6,66":4,"6,67":4,"6,68":4,"6,69":4,"7,60":4,"7,61":4,"7,62":4,"7,63":4,"7,64":4,"7,65":4,"7,66":4,"7,67":4,"7,68":4,"7,69":4,"8,60":4,"8,61":4,"8,62":4,"8,63":4,"8,64":4,"8,65":4,"8,66":4,"8,67":4,"8,68":4,"8,69":4,"9,60":4,"9,61":4,"9,62":4,"9,63":4,"9,64":4,"9,65":4,"9,66":4,"9,67":4,"9,68":4,"9,69":4,"10,60":4,"10,61":4,"10,62":4,"10,63":4,"10,64":4,"10,65":4,"10,66":4,"10,67":4,"10,68":4,"10,69":4,"11,60":4,"11,61":4,"11,62":4,"11,63":4,"11,64":4,"11,65":4,"11,66":4,"11,67":4,"11,68":4,"11,69":4,"12,60":4,"12,61":4,"12,62":4,"12,63":4,"12,64":4,"12,65":4,"12,66":4,"12,67":4,"12,68":4,"12,69":4,"16,60":3,"16,61":3,"16,62":3,"16,63":3,"16,64":3,"16,65":3,"16,66":3,"16,67":3,"16,68":3,"16,69":3,"17,60":3,"17,61":3,"17,62":3,"17,63":3,"17,64":3,"17,65":3,"17,66":3,"17,67":3,"17,68":3,"17,69":3,"18,60":3,"18,61":3,"18,62":3,"18,63":3,"18,64":3,"18,65":3,"18,66":3,"18,67":3,"18,68":3,"18,69":3,"19,60":3,"19,61":3,"19,62":3,"19,63":3,"19,64":3,"19,65":3,"19,66":3,"19,67":3,"19,68":3,"19,69":3,"20,60":3,"20,61":3,"20,62":3,"20,63":3,"20,64":3,"20,65":3,"20,66":3,"20,67":3,"20,68":3,"20,69":3,"21,60":3,"21,61":3,"21,62":3,"21,63":3,"21,64":3,"21,65":3,"21,66":3,"21,67":3,"21,68":3,"21,69":3,"22,60":3,"22,61":3,"22,62":3,"22,63":3,"22,64":3,"22,65":3,"22,66":3,"22,67":3,"22,68":3,"22,69":3,"23,60":3,"23,61":3,"23,62":3,"23,63":3,"23,64":3,"23,65":3,"23,66":3,"23,67":3,"23,68":3,"23,69":3,"24,60":3,"24,61":3,"24,62":3,"24,63":3,"24,64":3,"24,65":3,"24,66":3,"24,67":3,"24,68":3,"24,69":3,"25,60":3,"25,61":3,"25,62":3,"25,63":3,"25,64":3,"25,65":3,"25,66":3,"25,67":3,"25,68":3,"25,69":3,"26,60":3,"26,61":3,"26,62":3,"26,63":3,"26,64":3,"26,65":3,"26,66":3,"26,67":3,"26,68":3,"26,69":3,"27,60":3,"27,61":3,"27,62":3,"27,63":3,"27,64":3,"27,65":3,"27,66":3,"27,67":3,"27,68":3,"27,69":3,"28,60":3,"28,61":3,"28,62":3,"28,63":3,"28,64":3,"28,65":3,"28,66":3,"28,67":3,"28,68":3,"28,69":3,"29,60":3,"29,61":3,"29,62":3,"29,63":3,"29,64":3,"29,65":3,"29,66":3,"29,67":3,"29,68":3,"29,69":3,"30,60":3,"30,61":3,"30,62":3,"30,63":3,"30,64":3,"30,65":3,"30,66":3,"30,67":3,"30,68":3,"30,69":3,"20,72":3,"20,73":3,"21,72":3,"21,73":3,"22,72":3,"22,73":3,"23,72":3,"23,73":3,"24,72":3,"24,73":3,"13,4":0,"13,5":0,"14,4":0,"14,5":0,"15,4":0,"15,5":0,"22,10":0,"22,11":0,"22,12":0,"23,10":0,"23,11":0,"23,12":0,"13,18":0,"13,19":0,"14,18":0,"14,19":0,"15,18":0,"15,19":0,"6,25":0,"6,26":0,"6,27":0,"7,25":0,"7,26":0,"7,27":0,"13,34":0,"13,35":0,"14,34":0,"14,35":0,"15,34":0,"15,35":0,"22,42":0,"22,43":0,"22,44":0,"23,42":0,"23,43":0,"23,44":0,"13,50":0,"13,51":0,"14,50":0,"14,51":0,"15,50":0,"15,51":0,"6,57":0,"6,58":0,"6,59":0,"7,57":0,"7,58":0,"7,59":0,"22,57":0,"22,58":0,"22,59":0,"23,57":0,"23,58":0,"23,59":0,"22,70":0,"22,71":0,"23,70":0,"23,71":0},"rooms":[{"id":"maintenance","label":"RECOVERY AIRLOCK","r":[1,1,12,9],"theme":0,"short":"AIRLOCK"},{"id":"source","label":"DATA DISPATCH","r":[16,1,30,9],"theme":1,"short":"DISPATCH"},{"id":"training","label":"ARRAY GALLERY","r":[16,13,30,24],"theme":2,"short":"ARRAYS"},{"id":"diodes","label":"INDEX LIBRARY","r":[1,13,12,24],"theme":3,"short":"INDEX"},{"id":"reg","label":"ITERATION HALL","r":[1,28,12,41],"theme":4,"short":"ITERATE"},{"id":"target","label":"VOLATILE MEMORY BANK","r":[16,28,30,41],"theme":3,"short":"RAM"},{"id":"interface","label":"FLASH RECORD ARCHIVE","r":[16,45,30,56],"theme":2,"short":"FLASH"},{"id":"vault","label":"LAMP VAULT","r":[1,45,12,56],"theme":1,"short":"LAMP"},{"id":"scanner","label":"SCANNER VAULT","r":[1,60,12,69],"theme":4,"short":"SCANNER"},{"id":"finale","label":"TRANSFER CHAMBER","r":[16,60,30,69],"theme":3,"short":"TRANSFER"},{"id":"finalAirlock","label":"TRANSMISSION","r":[20,72,24,73],"theme":3,"short":"EXIT"},{"id":"storeDock","label":"EMERGENCY STORES","r":[34,1,40,6],"theme":5},{"id":"storeWorkshop","label":"FUSE WORKSHOP","r":[42,1,49,6],"theme":5},{"id":"storeAnnex","label":"SERVICE TUNNEL","r":[42,8,49,12],"theme":5},{"id":"storeTreasure","label":"SECURE STORAGE","r":[51,1,57,6],"theme":5},{"id":"storeSupply","label":"SPARE PARTS","r":[34,8,40,12],"theme":5},{"id":"storeReward","label":"FLOODLIGHT CACHE","r":[51,8,57,12],"theme":5},{"id":"archiveDock","label":"SIGNAL ARCHIVE","r":[34,15,40,20],"theme":6},{"id":"archiveWorkshop","label":"PATTERN LAB","r":[42,15,49,20],"theme":6},{"id":"archiveAnnex","label":"RELAY CHAMBER","r":[42,22,49,26],"theme":6},{"id":"archiveTreasure","label":"SIGNAL STORAGE","r":[51,15,57,20],"theme":6},{"id":"archiveSupply","label":"DATA WORKBENCH","r":[34,22,40,26],"theme":6},{"id":"archiveReward","label":"REMOTE REPAIR CACHE","r":[51,22,57,26],"theme":6}],"objects":[{"x":2,"y":2,"w":2,"h":2,"sprite":"tool_caddy","theme":0,"id":"toolkit","label":"REPAIR KIT","action":"Collect repair kit"},{"x":10,"y":3,"w":2,"h":2,"sprite":"control_console","theme":0,"id":"bridge","label":"AIRLOCK CONDUIT","action":"Repair conduit"},{"x":18,"y":2,"w":2,"h":2,"sprite":"kvm_console","theme":1,"id":"usb","label":"LIGHT RECORD MISSION","action":"Choose mission"},{"x":28,"y":7,"w":2,"h":2,"sprite":"kvm_console","theme":1,"id":"battery","label":"TEMPERATURE RECORD MISSION","action":"Choose mission"},{"x":23,"y":5,"w":2,"h":2,"sprite":"network_rack","theme":1},{"x":17,"y":14,"w":2,"h":2,"sprite":"kvm_console","theme":2,"id":"io","label":"ARRAY WORKBENCH","action":"Build a record"},{"x":27,"y":17,"w":2,"h":2,"sprite":"kvm_console","theme":2},{"x":24,"y":21,"w":2,"h":2,"sprite":"network_rack","theme":2},{"x":2,"y":14,"w":2,"h":2,"sprite":"kvm_console","theme":3,"id":"selector","label":"INDEX TERMINAL","action":"Read by index"},{"x":10,"y":14,"w":2,"h":2,"sprite":"network_rack","theme":3},{"x":4,"y":21,"w":2,"h":2,"sprite":"network_rack","theme":3},{"x":2,"y":29,"w":2,"h":2,"sprite":"kvm_console","theme":4,"id":"reg","label":"ITERATION ENGINE","action":"Step through data"},{"x":10,"y":31,"w":2,"h":2,"sprite":"kvm_console","theme":4},{"x":2,"y":38,"w":2,"h":2,"sprite":"kvm_console","theme":4},{"x":8,"y":38,"w":2,"h":2,"sprite":"control_console","theme":4,"id":"rail","label":"MEMORY ACCESS LOCK","action":"Repair conduit"},{"x":17,"y":29,"w":2,"h":2,"sprite":"kvm_console","theme":3,"id":"target","label":"RAM BENCH","action":"Test volatile memory"},{"x":28,"y":29,"w":2,"h":2,"sprite":"kvm_console","theme":3,"id":"quiz","label":"DATA DIAGNOSTIC","action":"Check knowledge"},{"x":23,"y":38,"w":2,"h":2,"sprite":"network_rack","theme":3},{"x":17,"y":46,"w":2,"h":2,"sprite":"kvm_console","theme":2,"id":"interface","label":"FLASH LOG BENCH","action":"Test stored data"},{"x":28,"y":46,"w":2,"h":2,"sprite":"kvm_console","theme":2,"id":"usbquiz","label":"MEMORY DIAGNOSTIC","action":"Check knowledge"},{"x":27,"y":53,"w":2,"h":2,"sprite":"kvm_console","theme":2},{"x":22,"y":56,"w":1,"h":1,"sprite":"mini_box","theme":2,"finale":"entry","id":"finalEntry","label":"TRANSFER CHAMBER","action":"View transfer briefing"},{"x":2,"y":46,"w":2,"h":2,"sprite":"orange_crate","theme":1,"id":"vault","label":"LAMP VAULT","action":"Solve puzzle"},{"x":10,"y":50,"w":1,"h":1,"sprite":"mini_box","theme":1,"id":"cache","label":"SPARE PART","action":"Collect spare"},{"x":26,"y":7,"w":1,"h":1,"sprite":"mini_box","theme":1,"portal":true,"id":"storeEnter","label":"EMERGENCY STORES","action":"Enter dungeon"},{"x":2,"y":61,"w":2,"h":2,"sprite":"orange_crate","theme":4,"id":"scanner","label":"SCANNER VAULT","action":"Solve puzzle"},{"x":26,"y":23,"w":1,"h":1,"sprite":"mini_box","theme":4,"portal":true,"id":"archiveEnter","label":"SIGNAL ARCHIVE","action":"Enter dungeon"},{"x":17,"y":61,"w":2,"h":1,"sprite":"mini_box","theme":3,"finale":"hardware","id":"finalHardware","label":"HARDWARE PANEL","action":"Review hardware"},{"x":28,"y":61,"w":2,"h":1,"sprite":"mini_box","theme":3,"finale":"code","id":"finalCode","label":"PROGRAM PANEL","action":"Review program"},{"x":17,"y":66,"w":2,"h":1,"sprite":"mini_box","theme":3,"finale":"logic","id":"finalLogic","label":"LOGIC PANEL","action":"Solve logic lock"},{"x":28,"y":66,"w":2,"h":1,"sprite":"mini_box","theme":3,"finale":"math","id":"finalMath","label":"MATHS PANEL","action":"Solve maths lock"},{"x":21,"y":73,"w":2,"h":1,"sprite":"mini_box","theme":3,"finale":"exit","id":"exit","label":"TRANSMIT REPORT","action":"Finish chapter"},{"x":19,"y":20,"w":2,"h":2,"sprite":"network_rack","theme":2},{"x":28,"y":22,"w":2,"h":2,"sprite":"network_rack","theme":2},{"x":3,"y":18,"w":2,"h":2,"sprite":"network_rack","theme":3},{"x":9,"y":21,"w":2,"h":2,"sprite":"network_rack","theme":3},{"x":4,"y":34,"w":2,"h":2,"sprite":"network_rack","theme":4},{"x":10,"y":35,"w":2,"h":2,"sprite":"network_rack","theme":4},{"x":18,"y":37,"w":2,"h":2,"sprite":"network_rack","theme":3},{"x":28,"y":38,"w":2,"h":2,"sprite":"network_rack","theme":3},{"x":19,"y":52,"w":2,"h":2,"sprite":"network_rack","theme":2},{"x":24,"y":48,"w":2,"h":2,"sprite":"network_rack","theme":2},{"x":5,"y":48,"w":2,"h":2,"sprite":"network_rack","theme":1},{"x":5,"y":63,"w":2,"h":2,"sprite":"network_rack","theme":4},{"x":35,"y":2,"w":1,"h":1,"sprite":"mini_box","theme":5,"portal":true,"id":"storeReturn","label":"RETURN TO STATION","action":"Return"},{"x":38,"y":2,"w":2,"h":2,"sprite":"control_console","theme":5,"id":"storeConduit","label":"RESTORE CONDUIT","action":"Repair conduit"},{"x":43,"y":2,"w":2,"h":2,"sprite":"kvm_console","theme":5,"id":"storeLogic","label":"STOCK CONTROL","action":"Solve puzzle"},{"x":47,"y":2,"w":2,"h":2,"sprite":"battery_cabinet","theme":5},{"x":43,"y":11,"w":1,"h":1,"sprite":"motor_driver","theme":5},{"x":48,"y":10,"w":1,"h":1,"sprite":"mini_box","theme":5,"pickup":true,"id":"storeSpare","label":"SPARE FUSE","action":"Collect bonus"},{"x":54,"y":9,"w":2,"h":2,"sprite":"orange_crate","theme":5,"id":"storeReward","label":"FLOODLIGHT","action":"Claim reward"},{"x":56,"y":1,"w":2,"h":1,"sprite":"network_rack","theme":5},{"x":35,"y":9,"w":2,"h":2,"sprite":"soldering_station","theme":5},{"x":39,"y":10,"w":1,"h":1,"sprite":"mini_box","theme":5,"pickup":true,"id":"storeParts","label":"REPAIR TOKEN","action":"Collect token"},{"x":52,"y":9,"w":1,"h":1,"sprite":"tool_caddy","theme":5},{"x":52,"y":2,"w":2,"h":2,"sprite":"ups_cabinet","theme":5},{"x":35,"y":16,"w":1,"h":1,"sprite":"mini_box","theme":6,"portal":true,"id":"archiveReturn","label":"RETURN TO STATION","action":"Return"},{"x":38,"y":16,"w":2,"h":2,"sprite":"control_console","theme":6,"id":"archiveConduit","label":"RESTORE DATA LOCK","action":"Repair conduit"},{"x":43,"y":16,"w":2,"h":2,"sprite":"kvm_console","theme":6,"id":"archiveLogic","label":"SIGNAL LOGIC","action":"Solve puzzle"},{"x":47,"y":16,"w":2,"h":2,"sprite":"network_rack","theme":6},{"x":43,"y":25,"w":1,"h":1,"sprite":"tool_caddy","theme":6},{"x":48,"y":24,"w":1,"h":1,"sprite":"mini_box","theme":6,"pickup":true,"id":"archiveSpare","label":"DATA CRYSTAL","action":"Collect bonus"},{"x":54,"y":23,"w":2,"h":2,"sprite":"orange_crate","theme":6,"id":"archiveReward","label":"REMOTE REPAIR MODULE","action":"Claim reward"},{"x":56,"y":15,"w":2,"h":1,"sprite":"battery_cabinet","theme":6},{"x":35,"y":23,"w":2,"h":2,"sprite":"oscilloscope","theme":6},{"x":39,"y":24,"w":1,"h":1,"sprite":"mini_box","theme":6,"pickup":true,"id":"archiveParts","label":"SIGNAL TOKEN","action":"Collect token"},{"x":52,"y":23,"w":1,"h":1,"sprite":"motor_driver","theme":6},{"x":52,"y":16,"w":2,"h":2,"sprite":"control_console","theme":6}],"gates":[{"id":"selector","cells":[[15,18],[15,19]]},{"id":"reg","cells":[[6,27],[7,27]]},{"id":"target","cells":[[15,34],[15,35]]},{"id":"interface","cells":[[22,43],[23,43]]},{"id":"vault","cells":[[15,50],[15,51]]},{"id":"finalEntryGate","cells":[[22,58],[23,58]]},{"id":"finalDoor","cells":[[22,71],[23,71]]},{"id":"storeGate1","cells":[[41,3],[41,4]]},{"id":"storeGate2","cells":[[50,3],[50,4]]},{"id":"archiveGate1","cells":[[41,17],[41,18]]},{"id":"archiveGate2","cells":[[50,17],[50,18]]}],"start":[5,4],"bots":[{"id":"botA","label":"FAULTY INDEX ROVER","path":[[7,17],[8,17],[8,18],[7,18]],"theme":3},{"id":"botB","label":"FAULTY ITERATOR BOT","path":[[6,33],[7,33],[7,34],[6,34]],"theme":4},{"id":"botC","label":"FAULTY ARCHIVE BOT","path":[[23,51],[24,51],[24,52],[23,52]],"theme":2},{"id":"storeBot","label":"FAULTY STOCK BOT","path":[[43,9],[44,9],[45,9],[46,9],[47,9],[47,10],[46,10],[45,10],[44,10],[43,10]],"theme":5},{"id":"archiveBot","label":"FAULTY RELAY BOT","path":[[43,23],[44,23],[45,23],[46,23],[47,23],[47,24],[46,24],[45,24],[44,24],[43,24]],"theme":6}]};
if(IS_MEMORY)Object.assign(CFG,CHAPTER4_CFG);
const SAVE_KEY=IS_MEMORY?'ttc-lostsignal-chapter4-v1':IS_CONTROL?'ttc-lostsignal-chapter3-v1':IS_PROCESSOR?'ttc-lostsignal-chapter2-v1':'ttc-lostsignal-chapter1-expanded-v2';
const FIELD_STATIONS=FIELD_PROFILES[chapterNo],FIELD_BY_ID=Object.fromEntries(FIELD_STATIONS.map(s=>[s.id,s]));
 // Activate existing decorative equipment; keep every floor and obstacle intact.
 for(let s of FIELD_STATIONS){let o=CFG.objects.find(o=>o.x===s.x&&o.y===s.y&&!o.id);if(!o)throw Error('Field station fixture missing: '+s.id);Object.assign(o,{id:s.id,field:true,label:s.label,action:'Field check'})}
const MATH_STATIONS=[
 {id:'mathTrail',wing:'store',tier:1,x:43,y:11,engine:'numbertrail',label:'NUMBER TRAIL',task:'Restore the fictional sequence of supply readings.'},
 {id:'mathPyramid',wing:'store',tier:2,x:56,y:1,engine:'pyramid',label:'NUMBER PYRAMID',task:'Rebuild the stacked numeric record by adding neighbouring values.'},
 {id:'mathMachine',wing:'archive',tier:1,x:43,y:25,engine:'functionmachine',label:'FUNCTION MACHINE',task:'Recover the input/output values in the archive transformation table.'},
 {id:'mathBalance',wing:'archive',tier:2,x:56,y:15,engine:'balance',label:'BALANCE THE EQUATION',task:'Restore equal totals on both sides of each fictional calibration record.'},
 {id:'mathTriangle',wing:'store',tier:2,x:52,y:9,engine:'arithmagon',label:'CONNECTION TRIANGLE',task:'Find the missing junction and link values in the fictional stores calibration record.'},
 {id:'mathSymbols',wing:'archive',tier:2,x:52,y:23,engine:'symbols',label:'SYMBOL DECODER',task:'Use the linked equations to recover the hidden values in a corrupted archive.'},
  {id:'mathCalculator',wing:'store',tier:1,x:36,y:5,engine:'brokencalc',label:'BROKEN CALCULATOR',task:'Recover target numbers with the remaining calculator keys.'},
  {id:'mathOperations',wing:'archive',tier:1,x:36,y:19,engine:'operationgrid',label:'OPERATION CODEBREAKER',task:'Restore the missing operation in each equation.'},
  {id:'mathDiamonds',wing:'archive',tier:1,x:39,y:19,engine:'numberwheels',label:'NUMBER CONNECTIONS',task:'Reconstruct three paired-number records: their product goes above and their sum below.'},
  {id:'mathGems',wing:'store',tier:1,x:39,y:5,engine:'mathsmines',label:'HIDDEN GEMS',task:'Find the missing crystal components from the neighbouring sensor readings.'}
];
const MATH_BY_ID=Object.fromEntries(MATH_STATIONS.map(s=>[s.id,s]));
for(let o of MATH_STATIONS.slice(-4))CFG.objects.push({x:o.x,y:o.y,w:1,h:1,sprite:'mini_box',theme:o.wing==='store'?5:6,pickup:true});
for(let s of MATH_STATIONS){let o=CFG.objects.find(o=>o.x===s.x&&o.y===s.y&&!o.id);if(!o)throw Error('Maths station fixture missing: '+s.id);Object.assign(o,{id:s.id,math:true,label:s.label,action:'Maths challenge'})}
// Replayable, optional experiments on existing equipment: no geometry or save changes.
const EXPERIMENT=IS_MEMORY?{id:'experimentMemory',x:2,y:38,gate:'reg',label:'ARRAY INSPECTOR',action:'Try the memory model'}:IS_CONTROL?{id:'experimentControl',x:27,y:41,gate:'reg',label:'DECISION SIMULATOR',action:'Try control program'}:IS_PROCESSOR?{id:'experimentTrace',x:28,y:8,gate:'reg',label:'STEP DEBUGGER',action:'Step through code'}:{id:'experimentPower',x:21,y:14,gate:'reg',label:'SUPPLY SWITCHBOARD',action:'Test power paths'};
const experimentFixture=CFG.objects.find(o=>o.x===EXPERIMENT.x&&o.y===EXPERIMENT.y&&!o.id);
if(!experimentFixture)throw Error('Experiment fixture missing');
Object.assign(experimentFixture,{id:EXPERIMENT.id,experiment:true,label:EXPERIMENT.label,action:EXPERIMENT.action});
// Optional replay stations reuse the existing decorative fixtures; no new collision cells.
const CONTROL_EVENT_STATIONS=[{id:'io',x:17,y:15,event:'A',label:'BUTTON A',action:'Press virtual A'},{id:'eventB',x:24,y:18,event:'B',label:'BUTTON B',action:'Press virtual B'},{id:'eventShake',x:24,y:21,event:'shake',label:'SHAKE',action:'Simulate shake'}];
if(IS_CONTROL)for(let station of CONTROL_EVENT_STATIONS){let fixture=CFG.objects.find(o=>o.x===station.x&&o.y===station.y&&(!o.id||o.id==='io'));if(!fixture)throw Error('Event gallery fixture missing: '+station.id);if(station.id==='io')Object.assign(fixture,{event:station.event,eventLabel:station.label,eventAction:station.action});else Object.assign(fixture,station)}
// Display labels only: save IDs, rewards, collisions and puzzle logic unchanged.
for(const o of CFG.objects){if(o.id==='archiveSpare')o.label='DATA MODULE';if(o.id==='storeParts'||o.id==='archiveParts'){o.label='ARCADE POWER CELL';o.action='Collect cell'}}
const objects=CFG.objects,byId=Object.fromEntries(objects.filter(o=>o.id).map(o=>[o.id,o])),floors=new Set(Object.keys(CFG.floors)),gateByCell=new Map(),blocked=new Set();
for(let g of CFG.gates)for(let [x,y] of g.cells)gateByCell.set(key(x,y),g.id);for(let o of objects.filter(o=>o.id!=='cache'&&!o.pickup))for(let i=0;i<o.w;i++)for(let j=0;j<o.h;j++)blocked.add(key(o.x+i,o.y+j));
const DUNGEON_PUZZLES={"storeLogic":{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[3,1,2,4],[1,2,4,3],[4,3,1,2],[2,4,3,1]],"cages":[{"cells":[[1,0],[2,0]],"op":"+","target":5},{"cells":[[2,1],[1,1],[3,1]],"op":"+","target":9},{"cells":[[2,3],[2,2]],"op":"+","target":3},{"cells":[[0,1],[0,2]],"op":"+","target":3},{"cells":[[3,3],[3,2]],"op":"+","target":4},{"cells":[[0,0]],"op":"=","target":3},{"cells":[[1,3],[0,3]],"op":"+","target":7},{"cells":[[3,0]],"op":"=","target":2},{"cells":[[1,2]],"op":"=","target":4}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-1-8","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[3,0,0,0],[0,0,4,0],[0,0,0,0],[2,0,0,0]]},"archiveLogic":{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"easy","size":4,"solutionGrid":[[2,4,3,1],[3,1,4,2],[1,3,2,4],[4,2,1,3]],"displayGrid":[[0,0,3,0],[3,0,0,0],[1,3,2,0],[0,0,0,3]],"hSigns":[["<","",""],["","<",""],["","",""],[">",">","<"]],"vSigns":[["","","","^"],["","","v","^"],["","v","","v"]],"givens":[{"r":2,"c":2,"v":2},{"r":1,"c":0,"v":3},{"r":2,"c":0,"v":1},{"r":0,"c":2,"v":3},{"r":2,"c":1,"v":3},{"r":3,"c":3,"v":3}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-dungeons-futoshiki-0","options":{"difficulty":"easy","gridSize":"4","signLevel":"more","givenLevel":"more","operations":"add","cageSize":"balanced"}}};
const FINALE_LOGIC_POOLS=[[{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[3,2,4,1],[1,4,2,3],[4,3,1,2],[2,1,3,4]],"displayGrid":[[3,0,0,1],[1,0,0,0],[0,3,0,2],[0,0,3,0]],"hSigns":[["","<",""],["","",""],["",">","<"],["","<","<"]],"vSigns":[["","","","^"],["^","v","",""],["v","","","^"]],"givens":[{"r":3,"c":2,"v":3},{"r":0,"c":0,"v":3},{"r":0,"c":3,"v":1},{"r":2,"c":1,"v":3},{"r":1,"c":0,"v":1},{"r":2,"c":3,"v":2}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final1-14","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[3,2,1,4],[2,4,3,1],[4,1,2,3],[1,3,4,2]],"displayGrid":[[0,0,1,0],[0,4,0,1],[4,0,0,0],[1,0,4,0]],"hSigns":[["",">","<"],["<","",">"],["","",""],["","<",""]],"vSigns":[["v","","^",""],["^","","","^"],["v","","",""]],"givens":[{"r":3,"c":2,"v":4},{"r":1,"c":3,"v":1},{"r":1,"c":1,"v":4},{"r":2,"c":0,"v":4},{"r":0,"c":2,"v":1},{"r":3,"c":0,"v":1}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final1-62","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[1,4,3,2],[3,1,2,4],[4,2,1,3],[2,3,4,1]],"displayGrid":[[0,4,3,0],[0,0,0,4],[4,0,0,0],[2,3,0,0]],"hSigns":[["",">",""],["","<","<"],["",">",""],["<","",""]],"vSigns":[["","","v",""],["","^","v","v"],["","","","v"]],"givens":[{"r":0,"c":1,"v":4},{"r":3,"c":1,"v":3},{"r":3,"c":0,"v":2},{"r":2,"c":0,"v":4},{"r":0,"c":2,"v":3},{"r":1,"c":3,"v":4}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final1-67","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[1,3,2,4],[2,1,4,3],[3,4,1,2],[4,2,3,1]],"displayGrid":[[0,3,2,0],[0,0,0,3],[3,0,0,0],[0,2,3,0]],"hSigns":[["<","","<"],[">","",""],["<","",""],["","",">"]],"vSigns":[["^","v","",""],["","^","","v"],["","","","v"]],"givens":[{"r":0,"c":2,"v":2},{"r":3,"c":2,"v":3},{"r":1,"c":3,"v":3},{"r":0,"c":1,"v":3},{"r":2,"c":0,"v":3},{"r":3,"c":1,"v":2}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final1-100","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[1,2,3,4],[4,3,1,2],[2,1,4,3],[3,4,2,1]],"displayGrid":[[0,0,0,4],[4,0,0,0],[2,0,4,0],[0,4,2,0]],"hSigns":[["","<",""],[">",">","<"],["","",">"],["","",""]],"vSigns":[["^","","v",""],["v","","^",""],["","","v",""]],"givens":[{"r":1,"c":0,"v":4},{"r":2,"c":2,"v":4},{"r":0,"c":3,"v":4},{"r":3,"c":2,"v":2},{"r":2,"c":0,"v":2},{"r":3,"c":1,"v":4}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final1-109","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[1,2,3,4],[4,3,2,1],[3,1,4,2],[2,4,1,3]],"displayGrid":[[1,0,0,0],[4,0,0,1],[0,0,4,0],[0,0,1,3]],"hSigns":[["<","","<"],["","",""],[">","<",""],["",">",""]],"vSigns":[["","^","",""],["v","","^",""],["","^","","^"]],"givens":[{"r":2,"c":2,"v":4},{"r":3,"c":3,"v":3},{"r":3,"c":2,"v":1},{"r":1,"c":0,"v":4},{"r":1,"c":3,"v":1},{"r":0,"c":0,"v":1}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final1-124","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[3,4,2,1],[2,3,1,4],[1,2,4,3],[4,1,3,2]],"displayGrid":[[3,0,0,0],[0,3,0,4],[1,0,0,3],[0,1,0,0]],"hSigns":[["","",">"],["<",">",""],["","<",""],["","",">"]],"vSigns":[["","","","^"],["v","","^",""],["","v","v",""]],"givens":[{"r":2,"c":3,"v":3},{"r":0,"c":0,"v":3},{"r":1,"c":3,"v":4},{"r":3,"c":1,"v":1},{"r":1,"c":1,"v":3},{"r":2,"c":0,"v":1}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final1-154","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[2,1,3,4],[1,2,4,3],[4,3,2,1],[3,4,1,2]],"displayGrid":[[0,1,3,0],[0,2,4,0],[0,0,0,1],[0,0,0,2]],"hSigns":[[">","","<"],["","",""],[">",">",""],["","","<"]],"vSigns":[["v","^","",""],["","^","","v"],["","","v",""]],"givens":[{"r":3,"c":3,"v":2},{"r":2,"c":3,"v":1},{"r":0,"c":2,"v":3},{"r":1,"c":1,"v":2},{"r":0,"c":1,"v":1},{"r":1,"c":2,"v":4}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final1-161","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[1,3,2,4],[2,4,1,3],[4,1,3,2],[3,2,4,1]],"displayGrid":[[0,0,0,0],[0,4,0,3],[0,1,3,0],[0,0,4,1]],"hSigns":[["",">",""],["<","","<"],["","<",">"],["","",""]],"vSigns":[["","","v","v"],["^","v","",""],["","^","",""]],"givens":[{"r":3,"c":2,"v":4},{"r":1,"c":1,"v":4},{"r":3,"c":3,"v":1},{"r":2,"c":2,"v":3},{"r":2,"c":1,"v":1},{"r":1,"c":3,"v":3}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final1-169","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[4,1,2,3],[2,3,4,1],[1,2,3,4],[3,4,1,2]],"displayGrid":[[4,0,0,0],[0,0,0,1],[0,0,3,4],[0,4,0,0]],"hSigns":[[">","<",""],["","",""],["<","",""],["<",">",""]],"vSigns":[["","^","^",""],["","","v","^"],["","","","v"]],"givens":[{"r":0,"c":0,"v":4},{"r":1,"c":3,"v":1},{"r":3,"c":1,"v":4},{"r":2,"c":3,"v":4},{"r":2,"c":2,"v":3}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final1-174","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"balanced"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[1,3,4,2],[3,1,2,4],[4,2,3,1],[2,4,1,3]],"displayGrid":[[1,0,0,2],[0,1,0,0],[0,0,3,1],[0,0,1,0]],"hSigns":[["","",">"],[">","","<"],["","<",""],["",">",""]],"vSigns":[["","","",""],["^","^","","v"],["","^","v",""]],"givens":[{"r":2,"c":3,"v":1},{"r":0,"c":0,"v":1},{"r":2,"c":2,"v":3},{"r":1,"c":1,"v":1},{"r":0,"c":3,"v":2},{"r":3,"c":2,"v":1}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final1-206","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[4,1,3,2],[2,4,1,3],[1,3,2,4],[3,2,4,1]],"displayGrid":[[4,0,3,0],[0,4,0,3],[0,0,0,4],[0,2,0,0]],"hSigns":[["","",""],["","","<"],["",">","<"],["","<",">"]],"vSigns":[["","","",""],["v","","^","^"],["","v","","v"]],"givens":[{"r":1,"c":3,"v":3},{"r":3,"c":1,"v":2},{"r":1,"c":1,"v":4},{"r":0,"c":0,"v":4},{"r":0,"c":2,"v":3},{"r":2,"c":3,"v":4}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final1-259","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}}],[{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[1,3,4,2],[4,1,2,3],[2,4,3,1],[3,2,1,4]],"displayGrid":[[0,0,0,2],[0,1,2,0],[0,0,0,1],[3,0,1,0]],"hSigns":[["","<",">"],["","","<"],["<",">",""],["","",""]],"vSigns":[["","","v","^"],["","","",""],["^","v","","^"]],"givens":[{"r":2,"c":3,"v":1},{"r":3,"c":0,"v":3},{"r":0,"c":3,"v":2},{"r":1,"c":1,"v":1},{"r":1,"c":2,"v":2},{"r":3,"c":2,"v":1}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final2-61","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[2,4,3,1],[3,1,4,2],[4,2,1,3],[1,3,2,4]],"displayGrid":[[2,4,0,0],[0,0,4,2],[0,2,1,0],[0,0,0,0]],"hSigns":[["<","",">"],["","<",""],["","","<"],["",">",""]],"vSigns":[["^","","^",""],["","","v",""],["","","^","^"]],"givens":[{"r":2,"c":1,"v":2},{"r":1,"c":2,"v":4},{"r":0,"c":0,"v":2},{"r":2,"c":2,"v":1},{"r":1,"c":3,"v":2},{"r":0,"c":1,"v":4}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final2-64","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[3,4,1,2],[1,2,3,4],[4,1,2,3],[2,3,4,1]],"displayGrid":[[0,0,1,0],[1,0,3,0],[0,1,0,3],[2,0,0,0]],"hSigns":[["<","",""],["<","<",""],["","<","<"],["","",""]],"vSigns":[["","","^","^"],["","","v","v"],["v","","",""]],"givens":[{"r":1,"c":0,"v":1},{"r":0,"c":2,"v":1},{"r":2,"c":1,"v":1},{"r":3,"c":0,"v":2},{"r":2,"c":3,"v":3},{"r":1,"c":2,"v":3}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final2-106","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[4,1,3,2],[2,3,1,4],[1,2,4,3],[3,4,2,1]],"displayGrid":[[0,0,0,0],[2,0,0,4],[0,2,4,0],[3,0,0,1]],"hSigns":[[">","",""],["<","","<"],["","",">"],["","",">"]],"vSigns":[["","^","","^"],["","","","v"],["","^","","v"]],"givens":[{"r":1,"c":3,"v":4},{"r":3,"c":0,"v":3},{"r":2,"c":1,"v":2},{"r":2,"c":2,"v":4},{"r":3,"c":3,"v":1},{"r":1,"c":0,"v":2}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final2-124","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[4,1,2,3],[1,4,3,2],[2,3,1,4],[3,2,4,1]],"displayGrid":[[0,1,0,3],[1,4,0,0],[0,0,1,0],[0,0,0,1]],"hSigns":[[">","","<"],["",">",">"],["","","<"],["","",""]],"vSigns":[["v","","",""],["","","v","^"],["^","","^",""]],"givens":[{"r":0,"c":1,"v":1},{"r":1,"c":0,"v":1},{"r":3,"c":3,"v":1},{"r":1,"c":1,"v":4},{"r":2,"c":2,"v":1},{"r":0,"c":3,"v":3}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final2-133","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[4,1,3,2],[3,2,1,4],[2,3,4,1],[1,4,2,3]],"displayGrid":[[0,0,3,0],[0,2,0,0],[2,0,0,1],[0,0,2,3]],"hSigns":[["","<",""],[">","",""],["","",">"],["<","","<"]],"vSigns":[["","^","","^"],["","^","^",""],["","^","",""]],"givens":[{"r":2,"c":3,"v":1},{"r":1,"c":1,"v":2},{"r":3,"c":3,"v":3},{"r":2,"c":0,"v":2},{"r":3,"c":2,"v":2},{"r":0,"c":2,"v":3}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final2-154","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[1,3,2,4],[2,1,4,3],[4,2,3,1],[3,4,1,2]],"displayGrid":[[0,0,0,4],[2,0,0,0],[4,2,0,0],[0,4,0,2]],"hSigns":[["<",">",""],[">","",""],["","",">"],["<","",""]],"vSigns":[["","v","","v"],["","","v","v"],["","","v",""]],"givens":[{"r":2,"c":1,"v":2},{"r":3,"c":3,"v":2},{"r":2,"c":0,"v":4},{"r":1,"c":0,"v":2},{"r":0,"c":3,"v":4},{"r":3,"c":1,"v":4}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final2-155","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[2,1,4,3],[3,2,1,4],[4,3,2,1],[1,4,3,2]],"displayGrid":[[0,0,0,0],[0,2,0,0],[4,0,2,0],[1,0,3,0]],"hSigns":[[">","<",""],["","",""],[">","",""],["<",">",""]],"vSigns":[["","","v",""],["^","","^","v"],["v","","",""]],"givens":[{"r":2,"c":0,"v":4},{"r":3,"c":0,"v":1},{"r":3,"c":2,"v":3},{"r":2,"c":2,"v":2},{"r":1,"c":1,"v":2}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final2-162","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"balanced"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[1,3,4,2],[3,1,2,4],[4,2,3,1],[2,4,1,3]],"displayGrid":[[0,0,4,2],[0,0,2,0],[0,2,0,1],[0,4,0,0]],"hSigns":[["<","",">"],[">","<",""],["","",""],["",">",""]],"vSigns":[["^","v","",""],["^","","",""],["v","","v",""]],"givens":[{"r":0,"c":3,"v":2},{"r":1,"c":2,"v":2},{"r":3,"c":1,"v":4},{"r":0,"c":2,"v":4},{"r":2,"c":3,"v":1},{"r":2,"c":1,"v":2}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final2-170","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[3,2,1,4],[2,4,3,1],[4,1,2,3],[1,3,4,2]],"displayGrid":[[0,0,1,4],[0,4,0,0],[0,0,0,0],[1,0,4,0]],"hSigns":[["","",""],["<","",""],[">","<","<"],["","",">"]],"vSigns":[["v","","^",""],["^","","",""],["v","","^",""]],"givens":[{"r":3,"c":2,"v":4},{"r":1,"c":1,"v":4},{"r":0,"c":3,"v":4},{"r":0,"c":2,"v":1},{"r":3,"c":0,"v":1}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final2-174","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"balanced"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[1,4,3,2],[2,3,4,1],[4,2,1,3],[3,1,2,4]],"displayGrid":[[0,0,3,2],[2,0,4,0],[0,0,0,3],[3,0,0,0]],"hSigns":[["","",">"],["<","<",">"],["",">",""],["","",""]],"vSigns":[["^","","",""],["","v","","^"],["v","","^",""]],"givens":[{"r":2,"c":3,"v":3},{"r":1,"c":2,"v":4},{"r":1,"c":0,"v":2},{"r":0,"c":3,"v":2},{"r":3,"c":0,"v":3},{"r":0,"c":2,"v":3}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final2-232","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[3,2,1,4],[1,4,3,2],[2,1,4,3],[4,3,2,1]],"displayGrid":[[0,2,1,0],[0,0,3,2],[0,0,0,3],[0,3,0,0]],"hSigns":[[">",">",""],["","",">"],["","",""],[">",">",""]],"vSigns":[["","^","^","v"],["","","^",""],["","","v",""]],"givens":[{"r":0,"c":2,"v":1},{"r":0,"c":1,"v":2},{"r":2,"c":3,"v":3},{"r":1,"c":2,"v":3},{"r":1,"c":3,"v":2},{"r":3,"c":1,"v":3}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-final2-245","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}}]];
const FINALE_MATH_SPEC={id:'finalMath',engine:IS_PROCESSOR?'functionmachine':'numbertrail',label:'TRANSFER CALIBRATION',task:IS_PROCESSOR?'Calibrate the report conversion table.':'Reconstruct the fictional transfer sequence.'};
function finalLogicPuzzle(seed){let pool=FINALE_LOGIC_POOLS[IS_PROCESSOR?1:0];return pool[Math.abs(Number(seed)||0)%pool.length]}
function restoreFinale(raw,seed){
 let p=finalLogicPuzzle(seed),g=raw?.logicGrid,logic=raw?.logic===true,seen=[...new Set(Array.isArray(raw?.math?.seen)?raw.math.seen.filter(v=>typeof v==='string'&&v.length<=900):[])].slice(0,1024);
 let logicGrid=(logic?p.solutionGrid:p.displayGrid).map(a=>[...a]);
 if(!logic&&raw?.logicSeed===p.seed&&Array.isArray(g)&&g.length===4&&g.every(a=>Array.isArray(a)&&a.length===4))logicGrid=g.map((a,r)=>a.map((v,x)=>p.displayGrid[r][x]||Math.max(0,Math.min(4,Math.floor(Number(v)||0)))));
 return {entered:raw?.entered===true,logic,logicSeed:p.seed,logicGrid,math:{seen,won:raw?.math?.won===true}};
}
function finalReady(){return state.complete||coreCount()===13}
function finalPanelDone(kind){return kind==='hardware'||kind==='code'?finalReady():kind==='logic'?state.finale.logic:kind==='math'?state.finale.math.won:kind==='entry'?state.finale.entered:state.complete}
function finalCount(){return ['hardware','code','logic','math'].filter(finalPanelDone).length}
function finalBonus(){return state.finale.logic&&state.finale.math.won?25:0}
function finalDoorOpen(){return state.complete||finalReady()&&finalCount()>=3}
const DUNGEONS={store:{name:"Emergency Stores",enter:[36,3],back:[16,1],reward:"Floodlight",theme:5},archive:{name:"Signal Archive",enter:[36,17],back:[16,22],reward:"Remote repair module",theme:6}};
const GROUPS={io:['w1-q2','w1-q5'],quiz:['w1-q1','w1-q9','w1-q6'],usbquiz:['w1-q10','w1-q7']},QMAP=Object.fromEntries(QUESTIONS.map(q=>[q.id,q]));
const CHAPTER2_GROUPS={"io":["w1-q9","w1-q3"],"quiz":["w2-q1","w2-q3","w1-q11"],"usbquiz":["w4-q1","w4-q2","w4-q6"]};
const CHAPTER4_GROUPS={"io":["w10-q1","w10-q2","w10-q3"],"quiz":["w10-q5","w10-q6","w5-q2","w8-q3"],"usbquiz":["w9-q7","w10-q12","w4-q1"]};
const CHAPTER3_GROUPS={"io":["w1-q8","w2-q7","w2-q8"],"quiz":["w3-q1","w3-q4","w3-q8"],"usbquiz":["w4-q3","w4-q8","w4-q9","w3-q12"]};
const ACTIVE_GROUPS=IS_MEMORY?CHAPTER4_GROUPS:IS_CONTROL?CHAPTER3_GROUPS:IS_PROCESSOR?CHAPTER2_GROUPS:GROUPS;
const MAIN_QUESTION_IDS=new Set(Object.values(ACTIVE_GROUPS).flat());
function fieldPool(spec){return spec.pool.filter(id=>!MAIN_QUESTION_IDS.has(id)&&['multiple-choice','drag-drop','order','block-choice','led-grid'].includes(QMAP[id]?.type))}
function fieldOrder(spec,seed){
 let n=Number.isSafeInteger(seed)?seed:1;for(let ch of spec.id)n=(n*31+ch.charCodeAt(0))%2147483647;n=n||1;
 let ids=fieldPool(spec).slice();for(let i=ids.length-1;i>0;i--){n=n*48271%2147483647;let k=n%(i+1);[ids[i],ids[k]]=[ids[k],ids[i]]}return ids
}
function restoreField(raw,seed){
 let out={};for(let spec of FIELD_STATIONS){
  let pool=fieldPool(spec),before=raw?.[spec.id],ids=[...new Set(Array.isArray(before?.ids)?before.ids.filter(id=>pool.includes(id)):[])].slice(0,2);
  for(let id of fieldOrder(spec,seed))if(ids.length<2&&!ids.includes(id))ids.push(id);
  let answered=[...new Set(Array.isArray(before?.answered)?before.answered.filter(id=>ids.includes(id)):[])],practice=[...new Set(Array.isArray(before?.practice)?before.practice.filter(id=>pool.includes(id)&&!ids.includes(id)):[])];out[spec.id]={ids,answered,practice}
 }return out
}

// Optional maths pilot: original Studio generators, fresh layouts per entry.
const MATH_HISTORY_LIMIT=1024,MATH_REWARD=25;
function restoreMath(raw){
 let out={};for(let spec of MATH_STATIONS){let old=raw?.[spec.id],seen=[...new Set(Array.isArray(old?.seen)?old.seen.filter(x=>typeof x==='string'&&x.length<=900):[])].slice(0,MATH_HISTORY_LIMIT);out[spec.id]={seen,won:old?.won===true}}return out
}
function mathProfile(spec,chapter){
 if(spec.engine==='mathsmines')return {minYear:chapter===1?3:5,maxYear:chapter===1?3:5,engineSettings:{mathsmines:{gridSize:'5',gemCount:chapter===1?'4':chapter===2?'6':'8',difficulty:chapter===1?'easy':chapter===2?'standard':'challenge'}}};
 if(spec.engine==="brokencalc")return {minYear:4,maxYear:4,engineSettings:{brokencalc:{difficulty:"standard",targets:"3",keyLevel:"auto"}}};
 if(spec.engine==="operationgrid")return {minYear:4,maxYear:4,engineSettings:{operationgrid:{difficulty:"standard",rowCount:"5",operations:"four"}}};
 if(spec.engine==="numberwheels")return {minYear:chapter===1?2:4,maxYear:chapter===1?2:4,engineSettings:{numberwheels:{difficulty:chapter>=3?"challenge":"standard",style:"diamond",itemCount:"3"}}};
 let advanced=chapter>1;
 if(spec.engine==='arithmagon')return {minYear:chapter===1?2:3,maxYear:chapter===1?2:3,engineSettings:{arithmagon:{difficulty:'standard',shape:'triangle',operation:chapter>=3?'multiply':'add',connections:'sides',missing:'balanced'}}};
 if(spec.engine==='symbols')return {minYear:6,maxYear:6,engineSettings:{symbols:{difficulty:chapter===1?'easy':'standard',symbolCount:chapter===1?'2':'3',equationStyle:chapter>=3?'coefficients':'additive'}}};
 if(spec.engine==='numbertrail')return {minYear:advanced?4:2,maxYear:advanced?4:2,engineSettings:{numbertrail:{difficulty:advanced?'standard':'easy',length:'12',ruleMode:advanced?'alternating':'constant',clueLevel:'more'}}};
 if(spec.engine==='pyramid')return {minYear:2,maxYear:advanced?3:2,engineSettings:{pyramid:{difficulty:advanced?'standard':'easy',levels:advanced?'4':'3',clueLevel:'more'}}};
 if(spec.engine==='functionmachine')return {minYear:3,maxYear:advanced?5:3,engineSettings:{functionmachine:{difficulty:advanced?'standard':'easy',stages:advanced?'2':'1',rowCount:'4',direction:advanced?'auto':'forward'}}};
 return {minYear:3,maxYear:advanced?5:3,engineSettings:{balance:{difficulty:advanced?'challenge':'easy',rowCount:'5',style:advanced?'auto':'number'}}}
}
function localPyramid(p){
 const v=p.rows.map((row,r)=>row.map((n,c)=>p.missingSet.includes(r+':'+c)?null:n));let changed=true;
 while(changed){changed=false;for(let r=0;r<v.length-1;r++)for(let c=0;c<v[r].length;c++){
  let a=v[r][c],b=v[r+1][c],d=v[r+1][c+1];
  if(a===null&&b!==null&&d!==null){v[r][c]=b+d;changed=true}
  else if(b===null&&a!==null&&d!==null){v[r+1][c]=a-d;changed=true}
  else if(d===null&&a!==null&&b!==null){v[r+1][c+1]=a-b;changed=true}
 }}
 return v.every((row,r)=>row.every((n,c)=>n===p.rows[r][c]))
}
// Safe expression evaluator for the original Studio Broken Calculator. No eval;
// enforce working keys, normal multiplication precedence and bounded integer arithmetic.
function calculatorValue(expr,keys){
 let t=String(expr).replace(/\s+/g,'').replace(/=$/,'').replace(/−/g,'-');
 if(!t||t.length>48||![...t].every(c=>keys.includes(c))||!/^\d+(?:[+×-]\d+)+$/.test(t))return null;
 let tokens=t.match(/\d+|[+×-]/g),sum=0,term=Number(tokens[0]),sign=1;
 if(!Number.isSafeInteger(term))return null;
 for(let i=1;i<tokens.length;i+=2){let op=tokens[i],n=Number(tokens[i+1]);if(op==='×')term*=n;else{sum+=sign*term;sign=op==='-'?-1:1;term=n}if(!Number.isSafeInteger(sum)||!Number.isSafeInteger(term)||Math.abs(sum)>1e9||Math.abs(term)>1e9)return null}
 return sum+sign*term
}

function equationValue(s){
 let m=String(s).trim().match(/^(\d+)\s*([+×])\s*(\d+)$/);
 if(m)return m[2]==='+'?+m[1]+(+m[3]):+m[1]*(+m[3]);return /^\d+$/.test(String(s).trim())?+s:NaN
}
function mathValid(spec,p,chapter){
 if(!p||p.error||p.engineId!==spec.engine)return false;
 const A=globalThis.TT99ArithmeticGames;
 if(p.engineId==='pyramid'){
  return p.rows.length===(chapter>1?4:3)&&p.missing.length>=2&&p.rows[0][0]<=(chapter>1?500:55)&&p.rows.slice(0,-1).every((row,r)=>row.every((n,c)=>n===p.rows[r+1][c]+p.rows[r+1][c+1]))&&localPyramid(p)
 }
 if(p.engineId==='mathsmines'){const N=globalThis.TT99NumberLogicGames;return p.size===5&&p.gemCount===(chapter===1?4:chapter===2?6:8)&&p.solutionGems.length===p.gemCount&&new Set(p.solutionGems).size===p.gemCount&&p.solutionGems.every(k=>/^[0-4]:[0-4]$/.test(k)&&!Object.hasOwn(p.clues,k))&&!!N?.V140?.MINES?.validate(p)?.ok;}
 if(!A?.validate(p)?.ok)return false;
 if(p.engineId==='brokencalc')return p.targets.length===3&&new Set(p.targets.map(t=>t.target)).size===3&&p.targets.every(t=>Number.isInteger(t.target)&&t.target>0&&t.target<1000&&!String(t.target).split('').every(v=>p.keys.includes(v))&&calculatorValue(t.solution,p.keys)===t.target);
 if(p.engineId==='operationgrid')return p.rows.length===5&&p.rows.every(r=>r.c===undefined&&Number.isInteger(r.result)&&A._operationSolutions(r,['+','-','×','÷']).length===1);
 if(p.engineId==='numberwheels'){
  return p.style==='diamond'&&p.items.length===3&&p.items.every(d=>{
   const valid=['left','right','top','bottom'],h=d.hidden;
   return d.style==='diamond'&&Number.isInteger(d.left)&&Number.isInteger(d.right)&&d.left>0&&d.right>0&&d.left<=20&&d.right<=20&&d.top===d.left*d.right&&d.bottom===d.left+d.right&&h.length>=1&&h.length<=2&&new Set(h).size===h.length&&h.every(k=>valid.includes(k))&&
    (chapter>=3?h.length===2&&h.includes('left')&&h.includes('right')&&d.orderIrrelevant:!(h.includes('left')&&h.includes('right'))&&!(h.includes('top')&&h.includes('bottom')));
  })
 }
 if(p.engineId==='arithmagon'){
  if(p.shape!=='triangle'||p.links.length!==3||p.displayCorners.filter(v=>v===null).length!==1||p.displayLinks.filter(v=>v===null).length<1)return false;
  const missing=p.displayCorners.indexOf(null);
  return p.links.some((l,i)=>p.displayLinks[i]!==null&&(l.a===missing||l.b===missing)&&p.displayCorners[l.a===missing?l.b:l.a]>0)&&p.corners.every(n=>Number.isInteger(n)&&n>0&&n<=60)&&p.links.every(l=>l.value<=180&&l.operation===(chapter>=3?'multiply':'add'))
 }
 if(p.engineId==='symbols'){
  const [a,b,c]=p.values,n=chapter===1?2:3,co=chapter>=3;
  const expected=[co?'2A = '+(2*a):'A + A = '+(2*a),'A + B = '+(a+b)];
  if(n===3)expected.push(co?'B + 2C = '+(b+2*c):'B + C = '+(b+c));
  return p.values.length===n&&p.values.every(v=>Number.isInteger(v)&&v>=2&&v<=15)&&p.names.join('')===(n===2?'AB':'ABC')&&p.equations.map(e=>e.text).join('|')===expected.join('|')
 }
 if(p.engineId==='numbertrail')return p.displayValues.length===12&&p.displayValues.filter(x=>x===null).length>=3&&p.values.every(n=>Number.isInteger(n)&&n>=0&&n<=200);
 if(p.engineId==='functionmachine')return p.rows.length===4&&p.operations.length===(chapter>1?2:1)&&p.rows.every(r=>r.input>=0&&r.output>=0&&r.output<=(chapter>1?300:180))&&(chapter===1||new Set(p.rows.map(r=>r.hide)).size===2);
 if(p.engineId==='balance')return p.rows.length===5&&p.rows.every(r=>{let [a,b]=r.display.replace('□',String(r.answer)).split('=');return Number.isInteger(r.answer)&&r.answer>=0&&equationValue(a)===equationValue(b)})&&(chapter===1||p.rows.some(r=>r.display.includes('×'))&&p.rows.some(r=>r.display.includes('+')));
 return false
}
function mathSignature(p){
 if(p.engineId==='mathsmines')return JSON.stringify([p.engineId,p.size,p.gemCount,Object.entries(p.clues).sort(([a],[b])=>a.localeCompare(b))]);
 if(p.engineId==='brokencalc')return JSON.stringify([p.engineId,p.keys,p.targets.map(t=>t.target)]);
 if(p.engineId==='operationgrid')return JSON.stringify([p.engineId,p.rows.map(r=>r.text)]);
 if(p.engineId==='numberwheels')return JSON.stringify([p.engineId,p.items.map(d=>['top','left','right','bottom'].map(k=>d.hidden.includes(k)?null:d[k]))]);
 if(p.engineId==='arithmagon')return JSON.stringify([p.engineId,p.operation,p.displayCorners,p.displayLinks]);
 if(p.engineId==='symbols')return JSON.stringify([p.engineId,p.equations.map(e=>e.text)]);
 if(p.engineId==='numbertrail')return JSON.stringify([p.engineId,p.rule.label,p.displayValues]);
 if(p.engineId==='pyramid')return JSON.stringify([p.engineId,p.rows.map((row,r)=>row.map((v,c)=>p.missingSet.includes(r+':'+c)?null:v))]);
 if(p.engineId==='functionmachine')return JSON.stringify([p.engineId,p.operations,p.rows.map(r=>[r.hide==='input'?null:r.input,r.hide==='output'?null:r.output])]);
 return JSON.stringify([p.engineId,p.rows.map(r=>r.display)])
}
// Simultaneous visible deductions, not generator iteration order or hidden answer.
function gemLogicProfile(p){
 const keys=Array.from({length:p.size*p.size},(_,i)=>Math.floor(i/p.size)+':'+i%p.size),
 unknown=keys.filter(k=>!Object.hasOwn(p.clues,k)),state=new Map(unknown.map(k=>[k,-1]));
 const around=(a,b)=>{const [r,c]=a.split(':').map(Number),[x,y]=b.split(':').map(Number);return a!==b&&Math.abs(r-x)<=1&&Math.abs(c-y)<=1};
 const constraints=Object.entries(p.clues).map(([k,n])=>[unknown.filter(u=>around(k,u)),n]);
 let rounds=0,localRounds=0;
 while([...state.values()].includes(-1)){
  let pending=new Map(),local=false,contradiction=false;
  const infer=(cells,target,isLocal)=>{
   const free=cells.filter(k=>state.get(k)===-1),need=target-cells.filter(k=>state.get(k)===1).length;
   if(need<0||need>free.length){contradiction=true;return}
   if(!free.length||need!==0&&need!==free.length)return;
   const value=need===0?0:1;
   for(const k of free){if(pending.has(k)&&pending.get(k)!==value)contradiction=true;pending.set(k,value)}
   if(isLocal)local=true;
  };
  for(const [cells,target] of constraints)infer(cells,target,true);
  infer(unknown,p.gemCount,false);
  if(contradiction||!pending.size)return {solved:false,rounds,localRounds};
  for(const [k,v] of pending)state.set(k,v);
  rounds++;if(local)localRounds++;
 }
 return {solved:true,rounds,localRounds};
}

function gemDifficultyOK(p,chapter){
 const emptyBlanks=p.size*p.size-p.gemCount-Object.keys(p.clues).length;
 const q=gemLogicProfile(p);
 const [minBlanks,minRounds,maxRounds]=chapter===1?[3,2,4]:chapter===2?[5,3,6]:[6,4,7];
 return q.solved&&emptyBlanks>=minBlanks&&q.rounds>=minRounds&&q.rounds<=maxRounds&&q.localRounds>=minRounds-1;
}

function nextMathPuzzle(spec,chapter,seed,record){
 const A=globalThis.TT99ArithmeticGames,G=globalThis.TT99Games;
 if(!A||!G)throw Error('Maths engines not loaded. Reopen online.');
 if(record.seen.length>=MATH_HISTORY_LIMIT)throw Error('All 1,024 saved challenge slots here have been used. Try a different station.');
 let seen=new Set(record.seen),settings=mathProfile(spec,chapter);
 for(let attempt=0;attempt<180;attempt++){
  let key='studio-maths-v1:'+chapter+':'+seed+':'+spec.id+':'+record.seen.length+':'+attempt;
  let p=spec.engine==='pyramid'?G.generateNumberPyramid(settings,key):spec.engine==='mathsmines'?globalThis.TT99NumberLogicGames.V140.MINES.generate(settings,key):A.generate(spec.engine,settings,key);
  if(!mathValid(spec,p,chapter)||p.engineId==='mathsmines'&&!gemDifficultyOK(p,chapter))continue;let signature=mathSignature(p);if(seen.has(signature))continue;
  record.seen.push(signature);return p
 }throw Error('No new validated puzzle could be selected. Try another station.')
}
function mathRecord(id){return state.math?.[id]}
function mathDone(id){return mathRecord(id)?.won===true}
function mathCount(wing){return MATH_STATIONS.filter(s=>(!wing||s.wing===wing)&&mathDone(s.id)).length}
function mathUnlocked(id){let s=MATH_BY_ID[id];return !!s&&!!state[s.wing+'Conduit']&&(s.tier===1||!!state[s.wing+'Logic']&&!!state[s.wing+'Bot'])}
function mathTargetValues(p){
 if(p.engineId==='mathsmines')return p.solutionGems;
 if(p.engineId==='brokencalc')return p.targets.map(t=>t.solution);
 if(p.engineId==='operationgrid')return p.code;
 if(p.engineId==='numberwheels')return p.items.flatMap(d=>['top','left','right','bottom'].filter(k=>d.hidden.includes(k)).map(k=>d[k]));
 if(p.engineId==='arithmagon')return [...p.corners.filter((_,i)=>p.displayCorners[i]===null),...p.links.filter((_,i)=>p.displayLinks[i]===null).map(l=>l.value)];
 if(p.engineId==='symbols')return p.values;
 if(p.engineId==='numbertrail')return p.values.filter((v,i)=>p.displayValues[i]===null);
 if(p.engineId==='pyramid')return p.rows.flatMap((row,r)=>row.filter((_,c)=>p.missingSet.includes(r+':'+c)));
 if(p.engineId==='functionmachine')return p.rows.map(r=>r[r.hide]);
 return p.rows.map(r=>r.answer)
}
function mathPassed(p,values){if(p.engineId==='mathsmines')return values.length===p.gemCount&&new Set(values).size===p.gemCount&&values.every(k=>p.solutionGems.includes(k));if(p.engineId==='brokencalc')return values.length===p.targets.length&&values.every((x,i)=>calculatorValue(x,p.keys)===p.targets[i].target);if(p.engineId==='operationgrid')return values.length===p.code.length&&values.every((x,i)=>x===p.code[i]);if(p.engineId==='numberwheels'){
 let i=0;
 const ok=p.items.every(d=>{let a={};for(let k of ['top','left','right','bottom']){if(d.hidden.includes(k)){let v=values[i++];if(!(/^\d+$/.test(String(v))))return false;a[k]=Number(v)}else a[k]=d[k]}return a.left>0&&a.right>0&&a.left*a.right===a.top&&a.left+a.right===a.bottom});
 return ok&&i===values.length
 }let expected=mathTargetValues(p);return values.length===expected.length&&values.every((v,i)=>(typeof v==='number'&&Number.isInteger(v)||typeof v==='string'&&/^\d+$/.test(v))&&Number(v)===expected[i])}
function fieldRecord(id){return state.field?.[id]}
function fieldDone(id){let r=fieldRecord(id);return !!r&&r.ids.length>0&&r.ids.every(q=>r.answered.includes(q))}
function fieldRemaining(id){let r=fieldRecord(id),spec=FIELD_BY_ID[id];return r&&spec?fieldOrder(spec,state.arc.seed).filter(q=>!r.ids.includes(q)&&!r.practice.includes(q)).sort((a,b)=>Number(isCodingCheck(QMAP[b]))-Number(isCodingCheck(QMAP[a]))):[]}
function fieldCount(){return FIELD_STATIONS.filter(s=>fieldDone(s.id)).length}
function fieldXP(){return 10*FIELD_STATIONS.reduce((a,s)=>a+(fieldRecord(s.id)?.answered.length||0),0)}
function fieldUnlocked(id){let s=FIELD_BY_ID[id],r=fieldRecord(id);return !!s&&!!state[s.gate]&&!!r&&r.ids.length>0}

const CHAPTER2_PUZZLES={"storeLogic":{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[4,1,2,3],[1,2,3,4],[2,3,4,1],[3,4,1,2]],"cages":[{"cells":[[1,1],[1,0]],"op":"+","target":3},{"cells":[[2,3],[2,2],[2,1]],"op":"+","target":8},{"cells":[[3,2],[3,3]],"op":"+","target":3},{"cells":[[0,1],[0,0],[0,2]],"op":"+","target":7},{"cells":[[3,1],[3,0],[2,0]],"op":"+","target":9},{"cells":[[1,2],[1,3]],"op":"+","target":7},{"cells":[[0,3]],"op":"=","target":3}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-2-0","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0]]},"archiveLogic":{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[4,3,2,1],[3,2,1,4],[1,4,3,2],[2,1,4,3]],"displayGrid":[[4,0,2,0],[0,0,1,4],[1,0,0,2],[0,0,0,0]],"hSigns":[["",">",">"],["","",""],["<","",""],[">","",">"]],"vSigns":[["v","v","",""],["v","","^",""],["","","","^"]],"givens":[{"r":1,"c":2,"v":1},{"r":1,"c":3,"v":4},{"r":2,"c":0,"v":1},{"r":0,"c":0,"v":4},{"r":0,"c":2,"v":2},{"r":2,"c":3,"v":2}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-archive2-14","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},"vault":{"engineId":"numberpath","title":"Number Path","difficulty":"easy","size":4,"solutionGrid":[[1,8,9,16],[2,7,10,15],[3,6,11,14],[4,5,12,13]],"displayGrid":[[1,0,9,16],[2,7,10,0],[3,0,0,14],[0,5,12,0]],"givens":[{"r":0,"c":0,"v":1},{"r":1,"c":0,"v":2},{"r":2,"c":0,"v":3},{"r":3,"c":1,"v":5},{"r":1,"c":1,"v":7},{"r":0,"c":2,"v":9},{"r":1,"c":2,"v":10},{"r":3,"c":2,"v":12},{"r":2,"c":3,"v":14},{"r":0,"c":3,"v":16}],"instruction":"Fill the missing numbers from 1 to 16. Consecutive numbers must touch along an edge \u2014 up, down, left or right.","seed":"processor-core-numberpath-0","options":{"difficulty":"easy","gridSize":"4","clueLevel":"auto","givenLevel":"more","operationMode":"add"}},"scanner":{"engineId":"nonogram","title":"Nonogram \u00b7 Number Picture","difficulty":"standard","size":5,"solutionGrid":[[0,0,1,0,0],[0,1,1,1,0],[1,1,0,1,1],[1,0,1,0,1],[1,0,0,0,1]],"rowClues":[[1],[3],[2,2],[1,1,1],[1,1]],"colClues":[[3],[2],[2,1],[2],[3]],"pictureStyle":"random","instruction":"Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.","seed":"lost-signal-scanner-v2-3","options":{"difficulty":"standard","gridSize":"5","pictureStyle":"random"}}};
if(IS_PROCESSOR){Object.assign(PUZZLE,CHAPTER2_PUZZLES.vault);Object.assign(NONOGRAM,CHAPTER2_PUZZLES.scanner);Object.assign(DUNGEON_PUZZLES,{storeLogic:CHAPTER2_PUZZLES.storeLogic,archiveLogic:CHAPTER2_PUZZLES.archiveLogic});DUNGEONS.store.back=[18,23];DUNGEONS.archive.back=[18,4]}
if(IS_MEMORY){DUNGEONS.store.back=[25,7];DUNGEONS.archive.back=[25,23]}
if(IS_CONTROL){DUNGEONS.store.back=[9,23];DUNGEONS.archive.back=[9,36]}
// Stock workshop profiles generated and validated by the original 99 Studio engine.
const CAGE_VARIANTS=[[{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[3,1,2,4],[1,2,4,3],[4,3,1,2],[2,4,3,1]],"cages":[{"cells":[[1,0],[2,0]],"op":"+","target":5},{"cells":[[2,1],[1,1],[3,1]],"op":"+","target":9},{"cells":[[2,3],[2,2]],"op":"+","target":3},{"cells":[[0,1],[0,2]],"op":"+","target":3},{"cells":[[3,3],[3,2]],"op":"+","target":4},{"cells":[[0,0]],"op":"=","target":3},{"cells":[[1,3],[0,3]],"op":"+","target":7},{"cells":[[3,0]],"op":"=","target":2},{"cells":[[1,2]],"op":"=","target":4}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-1-8","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[3,0,0,0],[0,0,4,0],[0,0,0,0],[2,0,0,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[4,3,1,2],[2,1,3,4],[3,2,4,1],[1,4,2,3]],"cages":[{"cells":[[2,0],[3,0]],"op":"+","target":4},{"cells":[[3,1],[3,2],[2,2]],"op":"+","target":10},{"cells":[[1,0],[0,0],[1,1]],"op":"+","target":7},{"cells":[[1,3],[1,2],[2,3]],"op":"+","target":8},{"cells":[[2,1]],"op":"=","target":2},{"cells":[[0,3],[0,2]],"op":"+","target":3},{"cells":[[3,3]],"op":"=","target":3},{"cells":[[0,1]],"op":"=","target":3}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-1-10","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,3,0,0],[0,0,0,0],[0,2,0,0],[0,0,0,3]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[3,4,2,1],[2,1,3,4],[4,2,1,3],[1,3,4,2]],"cages":[{"cells":[[0,1],[0,2],[1,1]],"op":"+","target":7},{"cells":[[1,0],[2,0]],"op":"+","target":6},{"cells":[[2,3],[2,2]],"op":"+","target":4},{"cells":[[1,2],[1,3]],"op":"+","target":7},{"cells":[[3,0],[3,1]],"op":"+","target":4},{"cells":[[3,3],[3,2]],"op":"+","target":6},{"cells":[[0,0]],"op":"=","target":3},{"cells":[[2,1]],"op":"=","target":2},{"cells":[[0,3]],"op":"=","target":1}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-1-22","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[3,0,0,1],[0,0,0,0],[0,2,0,0],[0,0,0,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[2,1,3,4],[1,2,4,3],[4,3,2,1],[3,4,1,2]],"cages":[{"cells":[[2,3],[1,3]],"op":"+","target":4},{"cells":[[0,0],[1,0]],"op":"+","target":3},{"cells":[[3,3],[3,2]],"op":"+","target":3},{"cells":[[1,1],[2,1]],"op":"+","target":5},{"cells":[[3,1],[3,0]],"op":"+","target":7},{"cells":[[0,1],[0,2],[1,2]],"op":"+","target":8},{"cells":[[2,0]],"op":"=","target":4},{"cells":[[0,3]],"op":"=","target":4},{"cells":[[2,2]],"op":"=","target":2}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-1-35","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,4],[0,0,0,0],[4,0,2,0],[0,0,0,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[1,4,3,2],[2,1,4,3],[3,2,1,4],[4,3,2,1]],"cages":[{"cells":[[3,2],[3,1],[2,1]],"op":"+","target":7},{"cells":[[0,1],[0,2]],"op":"+","target":7},{"cells":[[1,3],[2,3]],"op":"+","target":7},{"cells":[[1,2],[2,2]],"op":"+","target":5},{"cells":[[0,0],[1,0],[2,0]],"op":"+","target":6},{"cells":[[0,3]],"op":"=","target":2},{"cells":[[3,0]],"op":"=","target":4},{"cells":[[3,3]],"op":"=","target":1},{"cells":[[1,1]],"op":"=","target":1}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-1-36","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,2],[0,1,0,0],[0,0,0,0],[4,0,0,1]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[1,2,4,3],[4,3,2,1],[3,4,1,2],[2,1,3,4]],"cages":[{"cells":[[2,3],[2,2]],"op":"+","target":3},{"cells":[[3,2],[3,1]],"op":"+","target":4},{"cells":[[0,0],[1,0]],"op":"+","target":5},{"cells":[[0,3],[0,2],[1,2]],"op":"+","target":9},{"cells":[[1,1],[2,1]],"op":"+","target":7},{"cells":[[1,3]],"op":"=","target":1},{"cells":[[0,1]],"op":"=","target":2},{"cells":[[3,0],[2,0]],"op":"+","target":5},{"cells":[[3,3]],"op":"=","target":4}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-1-53","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,2,0,0],[0,0,0,1],[0,0,0,0],[0,0,0,4]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[3,1,4,2],[2,3,1,4],[4,2,3,1],[1,4,2,3]],"cages":[{"cells":[[1,1],[1,2]],"op":"+","target":4},{"cells":[[0,0],[0,1]],"op":"+","target":4},{"cells":[[2,1],[2,2],[2,3]],"op":"+","target":6},{"cells":[[1,0],[2,0]],"op":"+","target":6},{"cells":[[0,3],[1,3]],"op":"+","target":6},{"cells":[[3,2],[3,1]],"op":"+","target":6},{"cells":[[0,2]],"op":"=","target":4},{"cells":[[3,3]],"op":"=","target":3},{"cells":[[3,0]],"op":"=","target":1}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-1-68","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,4,0],[0,0,0,0],[0,0,0,0],[1,0,0,3]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[2,1,4,3],[3,2,1,4],[1,4,3,2],[4,3,2,1]],"cages":[{"cells":[[1,0],[0,0],[0,1]],"op":"+","target":6},{"cells":[[2,3],[1,3],[3,3]],"op":"+","target":7},{"cells":[[3,0],[3,1]],"op":"+","target":7},{"cells":[[1,2],[0,2]],"op":"+","target":5},{"cells":[[2,0],[2,1],[2,2]],"op":"+","target":8},{"cells":[[1,1]],"op":"=","target":2},{"cells":[[0,3]],"op":"=","target":3},{"cells":[[3,2]],"op":"=","target":2}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-1-73","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,3],[0,2,0,0],[0,0,0,0],[0,0,2,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[4,1,2,3],[1,4,3,2],[2,3,1,4],[3,2,4,1]],"cages":[{"cells":[[2,3],[1,3]],"op":"+","target":6},{"cells":[[1,0],[2,0]],"op":"+","target":3},{"cells":[[3,2],[3,1]],"op":"+","target":6},{"cells":[[0,0],[0,1],[1,1]],"op":"+","target":9},{"cells":[[1,2],[2,2]],"op":"+","target":4},{"cells":[[3,0]],"op":"=","target":3},{"cells":[[0,2],[0,3]],"op":"+","target":5},{"cells":[[2,1]],"op":"=","target":3},{"cells":[[3,3]],"op":"=","target":1}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-1-75","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,0],[0,0,0,0],[0,3,0,0],[3,0,0,1]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[3,4,1,2],[2,1,4,3],[4,2,3,1],[1,3,2,4]],"cages":[{"cells":[[2,0],[2,1]],"op":"+","target":6},{"cells":[[3,0],[3,1],[3,2]],"op":"+","target":6},{"cells":[[1,1],[1,0]],"op":"+","target":3},{"cells":[[1,2],[2,2]],"op":"+","target":7},{"cells":[[0,1],[0,2]],"op":"+","target":5},{"cells":[[1,3],[2,3]],"op":"+","target":4},{"cells":[[0,3]],"op":"=","target":2},{"cells":[[3,3]],"op":"=","target":4},{"cells":[[0,0]],"op":"=","target":3}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-1-79","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[3,0,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,4]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[3,4,2,1],[2,3,1,4],[1,2,4,3],[4,1,3,2]],"cages":[{"cells":[[1,1],[2,1]],"op":"+","target":5},{"cells":[[3,2],[3,3]],"op":"+","target":5},{"cells":[[2,2],[2,3],[1,3]],"op":"+","target":11},{"cells":[[0,1],[0,2]],"op":"+","target":6},{"cells":[[1,0],[2,0]],"op":"+","target":3},{"cells":[[0,3]],"op":"=","target":1},{"cells":[[1,2]],"op":"=","target":1},{"cells":[[0,0]],"op":"=","target":3},{"cells":[[3,1],[3,0]],"op":"+","target":5}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-1-81","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[3,0,0,1],[0,0,1,0],[0,0,0,0],[0,0,0,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[3,2,4,1],[2,3,1,4],[1,4,3,2],[4,1,2,3]],"cages":[{"cells":[[3,1],[3,2]],"op":"+","target":3},{"cells":[[2,1],[1,1]],"op":"+","target":7},{"cells":[[0,1],[0,0]],"op":"+","target":5},{"cells":[[2,3],[1,3]],"op":"+","target":6},{"cells":[[3,0],[2,0]],"op":"+","target":5},{"cells":[[3,3]],"op":"=","target":3},{"cells":[[0,3],[0,2],[1,2]],"op":"+","target":6},{"cells":[[1,0]],"op":"=","target":2},{"cells":[[2,2]],"op":"=","target":3}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-1-83","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,0],[2,0,0,0],[0,0,3,0],[0,0,0,3]]}],[{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[4,1,2,3],[1,2,3,4],[2,3,4,1],[3,4,1,2]],"cages":[{"cells":[[1,1],[1,0]],"op":"+","target":3},{"cells":[[2,3],[2,2],[2,1]],"op":"+","target":8},{"cells":[[3,2],[3,3]],"op":"+","target":3},{"cells":[[0,1],[0,0],[0,2]],"op":"+","target":7},{"cells":[[3,1],[3,0],[2,0]],"op":"+","target":9},{"cells":[[1,2],[1,3]],"op":"+","target":7},{"cells":[[0,3]],"op":"=","target":3}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-2-0","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[1,3,2,4],[4,1,3,2],[2,4,1,3],[3,2,4,1]],"cages":[{"cells":[[1,2],[2,2],[1,1]],"op":"+","target":5},{"cells":[[3,1],[3,2],[3,3]],"op":"+","target":7},{"cells":[[2,1],[2,0]],"op":"+","target":6},{"cells":[[0,3],[0,2],[1,3]],"op":"+","target":8},{"cells":[[2,3]],"op":"=","target":3},{"cells":[[0,1],[0,0],[1,0]],"op":"+","target":8},{"cells":[[3,0]],"op":"=","target":3}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-2-2","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,0],[0,0,0,0],[0,0,0,3],[3,0,0,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[1,2,3,4],[4,3,2,1],[3,1,4,2],[2,4,1,3]],"cages":[{"cells":[[3,3],[3,2]],"op":"+","target":4},{"cells":[[2,3],[2,2]],"op":"+","target":6},{"cells":[[1,0],[1,1],[2,0]],"op":"+","target":10},{"cells":[[0,3],[0,2],[1,2]],"op":"+","target":9},{"cells":[[1,3]],"op":"=","target":1},{"cells":[[2,1],[3,1]],"op":"+","target":5},{"cells":[[3,0]],"op":"=","target":2},{"cells":[[0,0],[0,1]],"op":"+","target":3}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-2-3","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,0],[0,0,0,1],[0,0,0,0],[2,0,0,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[2,1,3,4],[1,4,2,3],[4,3,1,2],[3,2,4,1]],"cages":[{"cells":[[1,0],[0,0],[1,1]],"op":"+","target":7},{"cells":[[2,0],[3,0]],"op":"+","target":7},{"cells":[[0,3],[1,3]],"op":"+","target":7},{"cells":[[2,1],[3,1]],"op":"+","target":5},{"cells":[[3,2],[3,3]],"op":"+","target":5},{"cells":[[1,2],[2,2]],"op":"+","target":3},{"cells":[[0,2],[0,1]],"op":"+","target":4},{"cells":[[2,3]],"op":"=","target":2}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-2-4","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,0],[0,0,0,0],[0,0,0,2],[0,0,0,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[2,4,1,3],[4,3,2,1],[1,2,3,4],[3,1,4,2]],"cages":[{"cells":[[0,1],[0,2],[1,2]],"op":"+","target":7},{"cells":[[3,1],[2,1]],"op":"+","target":3},{"cells":[[0,0],[1,0]],"op":"+","target":6},{"cells":[[0,3],[1,3],[2,3]],"op":"+","target":8},{"cells":[[2,0],[3,0]],"op":"+","target":4},{"cells":[[3,3],[3,2],[2,2]],"op":"+","target":9},{"cells":[[1,1]],"op":"=","target":3}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-2-6","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,0],[0,3,0,0],[0,0,0,0],[0,0,0,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[4,1,2,3],[2,3,1,4],[3,2,4,1],[1,4,3,2]],"cages":[{"cells":[[2,3],[3,3]],"op":"+","target":3},{"cells":[[3,2],[3,1]],"op":"+","target":7},{"cells":[[2,1],[2,0],[1,1]],"op":"+","target":8},{"cells":[[1,3],[1,2],[0,3]],"op":"+","target":8},{"cells":[[1,0],[0,0]],"op":"+","target":6},{"cells":[[0,1],[0,2]],"op":"+","target":3},{"cells":[[3,0]],"op":"=","target":1},{"cells":[[2,2]],"op":"=","target":4}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-2-8","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,0],[0,0,0,0],[0,0,4,0],[1,0,0,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[3,4,2,1],[2,1,3,4],[4,2,1,3],[1,3,4,2]],"cages":[{"cells":[[2,3],[1,3]],"op":"+","target":7},{"cells":[[3,3],[3,2]],"op":"+","target":6},{"cells":[[0,2],[1,2],[1,1]],"op":"+","target":6},{"cells":[[2,0],[3,0]],"op":"+","target":5},{"cells":[[0,0],[0,1]],"op":"+","target":7},{"cells":[[2,1],[2,2],[3,1]],"op":"+","target":6},{"cells":[[1,0]],"op":"=","target":2},{"cells":[[0,3]],"op":"=","target":1}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-2-9","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,1],[2,0,0,0],[0,0,0,0],[0,0,0,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[3,4,1,2],[1,3,2,4],[4,2,3,1],[2,1,4,3]],"cages":[{"cells":[[0,0],[1,0]],"op":"+","target":4},{"cells":[[2,1],[3,1]],"op":"+","target":3},{"cells":[[0,2],[0,3],[1,2]],"op":"+","target":5},{"cells":[[2,2],[2,3]],"op":"+","target":4},{"cells":[[3,2],[3,3]],"op":"+","target":7},{"cells":[[1,3]],"op":"=","target":4},{"cells":[[3,0],[2,0]],"op":"+","target":6},{"cells":[[0,1],[1,1]],"op":"+","target":7}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-2-10","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,0],[0,0,0,4],[0,0,0,0],[0,0,0,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[3,1,4,2],[4,2,1,3],[1,3,2,4],[2,4,3,1]],"cages":[{"cells":[[0,2],[0,3],[0,1]],"op":"+","target":7},{"cells":[[2,1],[2,2]],"op":"+","target":5},{"cells":[[2,3],[1,3]],"op":"+","target":7},{"cells":[[3,0],[2,0]],"op":"+","target":3},{"cells":[[0,0],[1,0],[1,1]],"op":"+","target":9},{"cells":[[1,2]],"op":"=","target":1},{"cells":[[3,2],[3,3]],"op":"+","target":4},{"cells":[[3,1]],"op":"=","target":4}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-2-11","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,0],[0,0,1,0],[0,0,0,0],[0,4,0,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[4,3,1,2],[3,4,2,1],[2,1,4,3],[1,2,3,4]],"cages":[{"cells":[[0,3],[1,3],[0,2]],"op":"+","target":4},{"cells":[[0,1],[1,1],[0,0]],"op":"+","target":11},{"cells":[[3,1],[3,2]],"op":"+","target":5},{"cells":[[1,2],[2,2],[2,3]],"op":"+","target":9},{"cells":[[1,0],[2,0],[2,1]],"op":"+","target":6},{"cells":[[3,0]],"op":"=","target":1},{"cells":[[3,3]],"op":"=","target":4}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-2-13","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,0,0,4]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[1,2,4,3],[3,1,2,4],[4,3,1,2],[2,4,3,1]],"cages":[{"cells":[[2,0],[2,1]],"op":"+","target":7},{"cells":[[3,0],[3,1]],"op":"+","target":6},{"cells":[[2,2],[2,3]],"op":"+","target":3},{"cells":[[3,2],[3,3]],"op":"+","target":4},{"cells":[[0,0],[0,1],[1,0]],"op":"+","target":6},{"cells":[[0,2],[0,3]],"op":"+","target":7},{"cells":[[1,1],[1,2]],"op":"+","target":3},{"cells":[[1,3]],"op":"=","target":4}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-2-14","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,0],[0,0,0,4],[0,0,0,0],[0,0,0,0]]},{"engineId":"arithmeticcages","title":"Arithmetic Cages","difficulty":"standard","size":4,"solutionGrid":[[4,2,1,3],[3,1,4,2],[2,4,3,1],[1,3,2,4]],"cages":[{"cells":[[2,2],[2,3],[3,3]],"op":"+","target":8},{"cells":[[2,0],[1,0]],"op":"+","target":5},{"cells":[[0,0],[0,1]],"op":"+","target":6},{"cells":[[3,1],[3,2]],"op":"+","target":5},{"cells":[[3,0]],"op":"=","target":1},{"cells":[[0,2],[1,2],[1,3]],"op":"+","target":7},{"cells":[[0,3]],"op":"=","target":3},{"cells":[[2,1],[1,1]],"op":"+","target":5}],"instruction":"Fill the grid with 1\u20134, using each number once in every row and column. Each outlined cage must make its target using the operation shown.","seed":"lost-signal-cages-v2-2-15","options":{"difficulty":"standard","gridSize":"4","operations":"add","cageSize":"larger"},"displayGrid":[[0,0,0,3],[0,0,0,0],[0,0,0,0],[1,0,0,0]]}]];
const PROCESSOR_ARCHIVE_POOL=[{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[4,3,2,1],[3,2,1,4],[1,4,3,2],[2,1,4,3]],"displayGrid":[[4,0,2,0],[0,0,1,4],[1,0,0,2],[0,0,0,0]],"hSigns":[["",">",">"],["","",""],["<","",""],[">","",">"]],"vSigns":[["v","v","",""],["v","","^",""],["","","","^"]],"givens":[{"r":1,"c":2,"v":1},{"r":1,"c":3,"v":4},{"r":2,"c":0,"v":1},{"r":0,"c":0,"v":4},{"r":0,"c":2,"v":2},{"r":2,"c":3,"v":2}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-archive2-14","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[4,2,3,1],[1,3,4,2],[3,1,2,4],[2,4,1,3]],"displayGrid":[[0,2,0,1],[1,3,0,0],[0,0,0,0],[2,0,0,3]],"hSigns":[[">","<",""],["<","",""],["","<","<"],["","",""]],"vSigns":[["","","^",""],["^","v","",""],["","^","","v"]],"givens":[{"r":3,"c":3,"v":3},{"r":0,"c":3,"v":1},{"r":1,"c":0,"v":1},{"r":3,"c":0,"v":2},{"r":0,"c":1,"v":2},{"r":1,"c":1,"v":3}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-archive2-16","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[4,3,2,1],[2,1,4,3],[1,4,3,2],[3,2,1,4]],"displayGrid":[[0,3,0,0],[0,1,0,0],[1,0,3,0],[3,0,1,0]],"hSigns":[[">",">",""],["","<",""],["<","",""],["",">",""]],"vSigns":[["","","","^"],["v","","v",""],["^","","","^"]],"givens":[{"r":0,"c":1,"v":3},{"r":3,"c":0,"v":3},{"r":2,"c":0,"v":1},{"r":2,"c":2,"v":3},{"r":1,"c":1,"v":1},{"r":3,"c":2,"v":1}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-archive2-38","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[4,2,1,3],[3,1,4,2],[2,4,3,1],[1,3,2,4]],"displayGrid":[[4,0,0,0],[0,1,0,2],[2,4,0,0],[0,0,0,4]],"hSigns":[["",">","<"],["","",">"],["","",""],["",">","<"]],"vSigns":[["","","^",""],["","","v","v"],["v","","","^"]],"givens":[{"r":1,"c":1,"v":1},{"r":0,"c":0,"v":4},{"r":1,"c":3,"v":2},{"r":2,"c":0,"v":2},{"r":2,"c":1,"v":4},{"r":3,"c":3,"v":4}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-archive2-46","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[4,1,3,2],[1,2,4,3],[2,3,1,4],[3,4,2,1]],"displayGrid":[[0,1,3,0],[1,0,0,3],[0,0,1,0],[0,0,0,1]],"hSigns":[[">","",">"],["<","",">"],["","","<"],["","",""]],"vSigns":[["","","","^"],["^","^","",""],["","^","^",""]],"givens":[{"r":1,"c":3,"v":3},{"r":2,"c":2,"v":1},{"r":3,"c":3,"v":1},{"r":0,"c":2,"v":3},{"r":1,"c":0,"v":1},{"r":0,"c":1,"v":1}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-archive2-52","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[3,1,2,4],[1,4,3,2],[4,2,1,3],[2,3,4,1]],"displayGrid":[[3,0,0,0],[1,0,0,0],[0,0,1,3],[0,3,0,1]],"hSigns":[["","",""],["",">",""],[">",">",""],["","<",">"]],"vSigns":[["","^","",""],["","","","^"],["v","^","^",""]],"givens":[{"r":0,"c":0,"v":3},{"r":1,"c":0,"v":1},{"r":2,"c":3,"v":3},{"r":2,"c":2,"v":1},{"r":3,"c":3,"v":1},{"r":3,"c":1,"v":3}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-archive2-58","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[2,3,4,1],[4,1,3,2],[3,2,1,4],[1,4,2,3]],"displayGrid":[[0,3,0,1],[0,0,3,0],[0,2,0,4],[0,0,2,0]],"hSigns":[["<","<",">"],["","<",""],["","",""],["<","",""]],"vSigns":[["","v","",""],["","^","","^"],["","^","^",""]],"givens":[{"r":1,"c":2,"v":3},{"r":0,"c":1,"v":3},{"r":0,"c":3,"v":1},{"r":2,"c":3,"v":4},{"r":3,"c":2,"v":2},{"r":2,"c":1,"v":2}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-archive2-94","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[4,1,2,3],[2,4,3,1],[3,2,1,4],[1,3,4,2]],"displayGrid":[[4,1,0,0],[0,0,0,1],[0,2,0,4],[1,0,0,0]],"hSigns":[[">","",""],["","",""],["",">","<"],["","<",">"]],"vSigns":[["","^","","v"],["","","",""],["v","","^","v"]],"givens":[{"r":2,"c":3,"v":4},{"r":0,"c":1,"v":1},{"r":2,"c":1,"v":2},{"r":1,"c":3,"v":1},{"r":3,"c":0,"v":1},{"r":0,"c":0,"v":4}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-archive2-121","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[2,1,3,4],[4,2,1,3],[3,4,2,1],[1,3,4,2]],"displayGrid":[[0,0,3,4],[0,2,0,0],[3,0,0,1],[0,3,0,0]],"hSigns":[["","<",""],["","","<"],["",">",""],["<","",">"]],"vSigns":[["","","v","v"],["","^","^",""],["","v","",""]],"givens":[{"r":2,"c":3,"v":1},{"r":3,"c":1,"v":3},{"r":0,"c":2,"v":3},{"r":0,"c":3,"v":4},{"r":2,"c":0,"v":3},{"r":1,"c":1,"v":2}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-archive2-128","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[3,2,4,1],[4,1,2,3],[1,4,3,2],[2,3,1,4]],"displayGrid":[[3,2,0,0],[0,1,0,3],[1,0,0,2],[0,0,0,0]],"hSigns":[["","<",">"],["","",""],["","",">"],["<",">",""]],"vSigns":[["","v","","^"],["","^","^",""],["","","","^"]],"givens":[{"r":2,"c":0,"v":1},{"r":2,"c":3,"v":2},{"r":0,"c":1,"v":2},{"r":1,"c":1,"v":1},{"r":1,"c":3,"v":3},{"r":0,"c":0,"v":3}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-archive2-146","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[4,3,2,1],[3,2,1,4],[2,1,4,3],[1,4,3,2]],"displayGrid":[[4,0,0,1],[0,0,1,0],[0,1,4,0],[1,0,0,0]],"hSigns":[["",">",">"],["","","<"],[">","<",""],["","",""]],"vSigns":[["v","v","v",""],["","v","",""],["","^","",""]],"givens":[{"r":1,"c":2,"v":1},{"r":0,"c":3,"v":1},{"r":3,"c":0,"v":1},{"r":2,"c":1,"v":1},{"r":2,"c":2,"v":4},{"r":0,"c":0,"v":4}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-archive2-158","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}},{"engineId":"futoshiki","title":"Futoshiki \u00b7 Inequality Grid","difficulty":"standard","size":4,"solutionGrid":[[4,2,1,3],[3,1,2,4],[1,4,3,2],[2,3,4,1]],"displayGrid":[[4,0,0,3],[3,0,0,4],[0,4,3,0],[0,0,0,0]],"hSigns":[[">","",""],["","<","<"],["<","",">"],["","",""]],"vSigns":[["v","v","",""],["","","","v"],["^","v","",""]],"givens":[{"r":2,"c":1,"v":4},{"r":1,"c":3,"v":4},{"r":0,"c":0,"v":4},{"r":1,"c":0,"v":3},{"r":0,"c":3,"v":3},{"r":2,"c":2,"v":3}],"instruction":"Fill the 4 \u00d7 4 grid with 1\u20134. Use each number once in every row and column. The point of each inequality sign faces the smaller number.","seed":"lost-signal-inequality-v3-archive2-173","options":{"difficulty":"standard","gridSize":"4","signLevel":"more","givenLevel":"more"}}];
const PROCESSOR_SCANNER_POOL=[{"engineId":"nonogram","title":"Nonogram \u00b7 Number Picture","difficulty":"standard","size":5,"solutionGrid":[[0,0,1,0,0],[0,1,1,1,0],[1,1,0,1,1],[1,0,1,0,1],[1,0,0,0,1]],"rowClues":[[1],[3],[2,2],[1,1,1],[1,1]],"colClues":[[3],[2],[2,1],[2],[3]],"pictureStyle":"random","instruction":"Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.","seed":"lost-signal-scanner-v2-3","options":{"difficulty":"standard","gridSize":"5","pictureStyle":"random"}},{"engineId":"nonogram","title":"Nonogram \u00b7 Number Picture","difficulty":"standard","size":5,"solutionGrid":[[0,0,0,0,0],[1,1,0,1,0],[0,0,1,0,0],[1,1,1,1,0],[0,1,0,0,0]],"rowClues":[[0],[2,1],[1],[4],[1]],"colClues":[[1,1],[1,2],[2],[1,1],[0]],"pictureStyle":"random","instruction":"Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.","seed":"lost-signal-scanner-v2-4","options":{"difficulty":"standard","gridSize":"5","pictureStyle":"random"}},{"engineId":"nonogram","title":"Nonogram \u00b7 Number Picture","difficulty":"standard","size":5,"solutionGrid":[[1,0,0,0,1],[0,0,0,0,0],[0,1,1,1,0],[1,0,1,0,1],[1,1,0,1,1]],"rowClues":[[1,1],[0],[3],[1,1,1],[2,2]],"colClues":[[1,2],[1,1],[2],[1,1],[1,2]],"pictureStyle":"random","instruction":"Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.","seed":"lost-signal-scanner-v2-5","options":{"difficulty":"standard","gridSize":"5","pictureStyle":"random"}},{"engineId":"nonogram","title":"Nonogram \u00b7 Number Picture","difficulty":"standard","size":5,"solutionGrid":[[0,0,1,0,1],[0,0,1,0,1],[1,0,0,1,0],[1,0,0,0,1],[1,1,1,0,1]],"rowClues":[[1,1],[1,1],[1,1],[1,1],[3,1]],"colClues":[[3],[1],[2,1],[1],[2,2]],"pictureStyle":"random","instruction":"Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.","seed":"lost-signal-scanner-v2-8","options":{"difficulty":"standard","gridSize":"5","pictureStyle":"random"}},{"engineId":"nonogram","title":"Nonogram \u00b7 Number Picture","difficulty":"standard","size":5,"solutionGrid":[[1,0,0,0,0],[1,0,1,1,1],[0,0,0,1,0],[0,0,0,1,0],[1,1,0,1,1]],"rowClues":[[1],[1,3],[1],[1],[2,2]],"colClues":[[2,1],[1],[1],[4],[1,1]],"pictureStyle":"random","instruction":"Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.","seed":"lost-signal-scanner-v2-10","options":{"difficulty":"standard","gridSize":"5","pictureStyle":"random"}},{"engineId":"nonogram","title":"Nonogram \u00b7 Number Picture","difficulty":"standard","size":5,"solutionGrid":[[1,1,0,0,1],[0,0,0,1,0],[0,0,0,1,1],[0,1,1,1,0],[1,1,1,1,1]],"rowClues":[[2,1],[1],[2],[3],[5]],"colClues":[[1,1],[1,2],[2],[4],[1,1,1]],"pictureStyle":"random","instruction":"Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.","seed":"lost-signal-scanner-v2-16","options":{"difficulty":"standard","gridSize":"5","pictureStyle":"random"}},{"engineId":"nonogram","title":"Nonogram \u00b7 Number Picture","difficulty":"standard","size":5,"solutionGrid":[[1,0,1,0,1],[0,0,0,0,0],[0,1,0,1,0],[1,1,0,1,1],[0,0,1,0,0]],"rowClues":[[1,1,1],[0],[1,1],[2,2],[1]],"colClues":[[1,1],[2],[1,1],[2],[1,1]],"pictureStyle":"random","instruction":"Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.","seed":"lost-signal-scanner-v2-17","options":{"difficulty":"standard","gridSize":"5","pictureStyle":"random"}},{"engineId":"nonogram","title":"Nonogram \u00b7 Number Picture","difficulty":"standard","size":5,"solutionGrid":[[0,1,1,1,0],[0,0,0,1,0],[0,1,0,1,0],[0,1,0,0,1],[0,1,1,0,0]],"rowClues":[[3],[1],[1,1],[1,1],[2]],"colClues":[[0],[1,3],[1,1],[3],[1]],"pictureStyle":"random","instruction":"Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.","seed":"lost-signal-scanner-v2-19","options":{"difficulty":"standard","gridSize":"5","pictureStyle":"random"}},{"engineId":"nonogram","title":"Nonogram \u00b7 Number Picture","difficulty":"standard","size":5,"solutionGrid":[[0,1,0,1,0],[0,1,1,1,0],[0,0,0,0,0],[0,1,1,1,0],[0,0,1,0,0]],"rowClues":[[1,1],[3],[0],[3],[1]],"colClues":[[0],[2,1],[1,2],[2,1],[0]],"pictureStyle":"random","instruction":"Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.","seed":"lost-signal-scanner-v2-21","options":{"difficulty":"standard","gridSize":"5","pictureStyle":"random"}},{"engineId":"nonogram","title":"Nonogram \u00b7 Number Picture","difficulty":"standard","size":5,"solutionGrid":[[1,1,0,1,0],[0,1,0,0,0],[0,1,0,1,0],[1,0,1,1,0],[0,0,1,0,0]],"rowClues":[[2,1],[1],[1,1],[1,2],[1]],"colClues":[[1,1],[3],[2],[1,2],[0]],"pictureStyle":"random","instruction":"Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.","seed":"lost-signal-scanner-v2-23","options":{"difficulty":"standard","gridSize":"5","pictureStyle":"random"}},{"engineId":"nonogram","title":"Nonogram \u00b7 Number Picture","difficulty":"standard","size":5,"solutionGrid":[[0,1,0,0,1],[0,0,0,1,1],[1,0,0,0,0],[1,1,1,0,1],[0,0,0,0,0]],"rowClues":[[1,1],[2],[1],[3,1],[0]],"colClues":[[2],[1,1],[1],[1],[2,1]],"pictureStyle":"random","instruction":"Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.","seed":"lost-signal-scanner-v2-25","options":{"difficulty":"standard","gridSize":"5","pictureStyle":"random"}},{"engineId":"nonogram","title":"Nonogram \u00b7 Number Picture","difficulty":"standard","size":5,"solutionGrid":[[0,1,0,1,0],[1,0,1,0,1],[1,0,0,0,1],[0,1,1,1,0],[1,0,1,0,1]],"rowClues":[[1,1],[1,1,1],[1,1],[3],[1,1,1]],"colClues":[[2,1],[1,1],[1,2],[1,1],[2,1]],"pictureStyle":"random","instruction":"Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.","seed":"lost-signal-scanner-v2-27","options":{"difficulty":"standard","gridSize":"5","pictureStyle":"random"}}];
function scannerPuzzle(seed){return IS_PROCESSOR?PROCESSOR_SCANNER_POOL[Math.abs(Number(seed)||0)%PROCESSOR_SCANNER_POOL.length]:NONOGRAM}
function dungeonPuzzle(id,seed){if(id==='archiveLogic'&&IS_PROCESSOR)return PROCESSOR_ARCHIVE_POOL[Math.abs(Number(seed)||0)%PROCESSOR_ARCHIVE_POOL.length];if(id!=='storeLogic')return DUNGEON_PUZZLES[id];let pool=CAGE_VARIANTS[IS_PROCESSOR?1:0];return pool[Math.abs(Number(seed)||0)%pool.length]}
const ROUTES={storeConduit:{"n":4,"masks":[0,0,0,0,0,6,12,0,10,9,5,0,0,0,3,10],"start":[8,8],"ends":[[15,2,"LOCK"]],"scramble":[0,0,0,0,0,0,1,0,3,0,1,0,0,0,1,2],"title":"Emergency shutter conduit"},archiveConduit:{"n":5,"masks":[0,0,6,10,10,0,0,5,0,0,10,10,13,0,0,0,0,3,12,0,0,0,0,3,10],"start":[10,8],"ends":[[4,2,"A"],[24,2,"B"]],"scramble":[0,0,1,0,3,0,0,0,0,0,1,0,3,0,0,0,0,2,1,0,0,0,0,0,3],"title":"Archive dual lock"},
 bridge:{n:4,masks:[6,10,12,0,9,5,3,12,0,3,5,3,0,10,0,0],start:[4,8],ends:[[11,2,'OUT']],scramble:[1,1,2,0,2,1,3,1,0,1,2,3,0,1,0,0],title:'Auxiliary conduit'},
 rail:{n:5,masks:[0,0,6,10,10,0,3,5,12,0,10,10,13,0,0,0,6,5,0,0,0,0,3,10,10],start:[10,8],ends:[[4,2,'U2'],[24,2,'U5']],scramble:[0,0,1,1,1,0,1,1,2,0,1,0,3,0,0,0,2,1,0,0,0,0,2,1,0],title:'Dual-rail monitor'}
};
const rotate=(m,r=1)=>{for(let i=0;i<(r%4+4)%4;i++)m=(m<<1&15)|(m>>3&1);return m};
const bits=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]];
function evaluateRoute(def,rot){let m=def.masks.map((v,i)=>rotate(v,rot[i]||0)),seen=new Set(),hits=new Set(),leaks=0;let [start,edge]=def.start;if(!(m[start]&edge))return {pass:false,seen,hits,leaks:1};let queue=[start];seen.add(start);for(let k=0;k<queue.length;k++){let i=queue[k],x=i%def.n,y=Math.floor(i/def.n);for(let [dx,dy,b,op] of bits){if(!(m[i]&b))continue;let nx=x+dx,ny=y+dy;if(nx<0||nx>=def.n||ny<0||ny>=def.n){if(i===start&&b===edge)continue;let end=def.ends.find(([a,e])=>a===i&&e===b);if(end)hits.add(end[2]);else leaks++;continue}let j=ny*def.n+nx;if(!(m[j]&op)){leaks++;continue}if(!seen.has(j)){seen.add(j);queue.push(j)}}}return {pass:leaks===0&&hits.size===def.ends.length,seen,hits,leaks}}
if(IS_PROCESSOR){ROUTES.bridge.title='Depot access conduit';ROUTES.rail.title='Processor chamber access';ROUTES.rail.ends=ROUTES.rail.ends.map((a,i)=>[a[0],a[1],i?'RAM':'CPU'])}
const colors=['#e1a65d' ,'#c9a282','#86d3b6','#6fc6df','#97cbe0','#f0bd72','#76d0ed'];

// Optional salvage only. Existing fixtures keep their footprints, including on legacy saves.
if(IS_PROCESSOR)colors.splice(0,5,'#9fb4eb','#c19be6','#76d5ed','#9dacef','#70e4bb');
const wings=['store','archive'],titles=['Star Invaders','Vault Runner','Ion Drift','Prism Break','Coil Garden','Rush Relay','Cargo Shift','Lunar Courier'];
function newRun(){return {seed:1+Math.floor(Math.random()*2147483646),pool:8,cleared:[0,0],fitted:[0,0],online:[false,false]}}
function restoreRun(a){
 if(!a||!Number.isSafeInteger(a.seed)||a.seed<1)return newRun();
 return {seed:a.seed,pool:a.pool===8?8:a.pool===7?7:a.pool===6?6:3,cleared:wings.map((_,i)=>Math.min(3,Math.max(0,a.cleared?.[i]|0))),fitted:wings.map((_,i)=>(a.fitted?.[i]|0)&7),online:wings.map((_,i)=>a.online?.[i]===true)}
}
function plans(seed,pool=8){
 let n=seed;function pick(m){n=n*48271%2147483647;return Math.floor(n/2147483647*m)}
 let first=pick(pool),second=(first+1+pick(pool-1))%pool;
 return wings.map((k,i)=>({k,i,game:i?second:first,slot:pick(3),lane:pick(2),token:pick(3),chip:pick(2),pad:pick(2),tune:[pick(5),pick(5),pick(5)]}))
}
let bays=[],session=null;
function configure(){
 state.field=restoreField(state.field,state.arc.seed);state.math=restoreMath(state.math);bays=plans(state.arc.seed,state.arc.pool);
 for(let b of bays){
  let {k,i,slot,token,lane}=b,dy=i*14;
  let fixtures=[[35,9],[47,2],[52,2]].map(([x,y])=>objects.find(o=>o.x===x&&o.y===y+dy));
  for(let f of fixtures)if(f.arcade){delete f.id;delete f.arcade;delete f.action;delete f.label}
  let f=fixtures[slot];Object.assign(f,{id:k+'Cab',arcade:b,label:'RETRO CABINET',action:'Inspect cabinet'});byId[f.id]=f;b.fixture=f;
  for(let room of CFG.rooms.filter(r=>r.id.startsWith(k))){
   room.original??=room.label;room.label=room.original;
   if(room.label===roomAt(f))b.room=room
  }
  b.room.label=i?'PIXEL LOUNGE':'RETRO WORKSHOP';
  let [x,y]=[[39,10],[37,11],[39,8]][token];Object.assign(byId[k+'Parts'],{x,y:y+dy});
  // A service door links the lower rooms. It shares the existing gate prerequisites.
  for(let x of [41,50])for(let y of [9,10]){
   let cell=key(x,y+dy);floors.delete(cell);gateByCell.delete(cell)
  }
  let sx=lane?50:41;b.door={id:k+(lane?'Gate2':'Gate1'),cells:[[sx,9+dy],[sx,10+dy]]};
  for(let [x,y] of b.door.cells){floors.add(key(x,y));gateByCell.set(key(x,y),b.door.id)}
 }
 stamps.delete('deck:dungeon-background');stamps.delete('processor:deck:dungeon')
}
function salvage(b){
 let k=b.k;
 return [['Power cell','Parts','Find the arcade power cell in '+roomAt(byId[k+'Parts'])],
 ['Memory chip',b.chip?'Logic':'Conduit',b.chip?'Solve the workshop grid':'Repair the entrance conduit'],
 ['Control pad',b.pad?'Spare':'Bot',b.pad?'Collect the spare after fixing the bot':'Repair the patrol robot']]
}
function cabinet(b){
 let mask=state.arc.fitted[b.i],online=state.arc.online[b.i];
 return stamp('arcade'+b.i+mask+online,64,64,({c,p,plate,cut,oval})=>{
  const owned=ownedArcadeKey(b.i,k=>!!local[k]&&!!img[k]);if(owned){c.drawImage(img[owned],0,0,64,64);p(9,52,46,9,'#0d1926');for(let i=0;i<3;i++){p(13+i*10,54,7,5,mask&(1<<i)?mint:'#a25054')}p(46,54,6,5,online?mint:'#ffc766');return}
  let hue=b.i?'#77deff':'#ffac55';
  oval(33,58,25,5,'#030a129e');plate(12,4,40,56,4,hue,'#564675','#1a1d34');
  plate(9,2,46,10,3,'#ffddf7','#af538f',deep);
  for(let i=0;i<5;i++)p(17+7*i,5,3,3,online?mint:hue);
  cut(15,13,34,23,3,ink);cut(18,15,28,17,2,online?'#194667':'#101724');
  if(online){for(let i=0;i<5;i++)p(24+i*3,19+Math.abs(i-2)*2,4,5,mint)}
  else {p(30,18,4,7,hue);p(30,27,4,3,hue)}
  plate(8,35,48,11,2,silver,'#626884',deep);p(19,33,2,8,silver);oval(20,33,3,3,'#ff685f');
  for(let x of [36,43])p(x,38,4,3,hue);
  for(let i=0;i<3;i++){p(19+i*9,49,7,6,ink);p(20+i*9,50,5,4,mask&(1<<i)?mint:'#a25054')}
 })
}
function rack(b,atCab){
 let {i,k}=b,a=state.arc,c=$('content'),list=salvage(b);
 openPanel('repair',b.room.label);let face=elem('div',undefined,'retro');
 let picture=elem('img');picture.src=cabinet(b).toDataURL();picture.alt='Retro cabinet with three module indicators';
 face.append(picture,elem('b',a.online[i]?titles[b.game]:'Mystery cartridge · '+list.filter((_,j)=>a.fitted[i]&(1<<j)).length+'/3 fitted'));c.append(face);
 if(a.online[i]&&atCab){playBay(b);return}
 c.append(elem('p','Optional fictional console. Recover its three modules to reveal the game. Your micro:bit stays unchanged.','faint'));
 list.forEach(([part,id,how],j)=>{
  let bit=1<<j,has=state[k+id],installed=a.fitted[i]&bit;
  let row=elem('div',undefined,'module'),icon=elem('span',['▥','▦','✚'][j]);row.append(icon,elem('div',part+' · '+(installed?'Fitted':has?'Ready':how)));
  if(!installed&&has&&atCab)row.append(button('Fit '+part,()=>{a.fitted[i]|=bit;save();rack(b,true)}));
  c.append(row)
 });
 if(!atCab){
  let path=toObject(b.fixture);
  c.append(path?button('Walk to cabinet',()=>{closePanel();goTo(b.fixture)}):elem('p','Open the dungeon shutters to reach this room.'))
 }else if(a.fitted[i]===7){
  let values=b.tune.map((v,j)=>(v+j+1)%5),row=elem('div',undefined,'tune');
  c.append(elem('p','Sync the screen. Match each left number to its target on the right. Tap to add 1 to this dial and the next. After 4 comes 0. Start on the left.'),row);
  function paint(){for(let j=0;j<3;j++){row.children[j].textContent=values[j]+' → '+b.tune[j]+(values[j]===b.tune[j]?' ✓':'');row.children[j].setAttribute('aria-label','Dial '+(j+1)+', now '+values[j]+', target '+b.tune[j])}}
  for(let j=0;j<3;j++)row.append(button('',()=>{$('feedback').textContent='';values[j]=(values[j]+1)%5;if(j<2)values[j+1]=(values[j+1]+1)%5;paint()}));
  paint();c.append(button('Boot cartridge',()=>{if(!values.every((v,j)=>v===b.tune[j]))return feedback('Match each left number to the target beside it. Earlier dials affect later ones.',false);
   a.online[i]=true;save();playBay(b)}))
 }
}
function stopArc(){if(session){session.dispose();session=null}}

// 260 x 220 logical pixels. All physics use fixed 40 ms steps.
function cartridge(mode,s){
 const lanes=[2,3,4,6,7,8],dir=[[1,0],[0,1],[-1,0],[0,-1]],eq=(a,b)=>a.x===b.x&&a.y===b.y;
 let v={s,mode,t:0,hp:3,points:0,goal:[(s+1)*7,0,4+s,7+s*3,2+s,s][mode],got:0,flash:0,shield:0,dx:0,dy:0,
  foes:[],items:[],shots:[],trail:[],walls:[],speed:1,won:false,wait:0};
 let p=v.p={x:130,y:198},A=v.foes,B=v.items,T=v.trail,W=v.walls;
 function reset(){
  p.x=130;p.y=198;v.dx=v.dy=0;v.turn=null;
  if(mode===1||mode>=4){p.x=6;p.y=10}
  if(mode===1)A.forEach((a,i)=>{a.x=i*12;a.y=0});
  if(mode===2)B.splice(0);
  if(mode===3)Object.assign(p,{x:130,y:202,bx:130,by:194,vx:2.1,vy:-2.8-s*.5});
  if(mode===4){p.y=5;T.splice(0,T.length,{x:6,y:5},{x:5,y:5},{x:4,y:5});v.dx=1}
 }
 function fruit(){
  let n=v.got*37+s*23;
  for(let j=0;j<143;j++){
   let z=(n+j)%143,q={x:z%13,y:~~(z/13)};
   if(!T.some(a=>eq(q,a))&&!W.some(a=>eq(q,a))){B[0]=q;break}
  }
 }
 if(mode===0)for(let j=0;j<=s;j++)for(let i=0;i<7;i++)A.push({x:30+i*29,y:22+j*19,row:j});
 if(mode===1){
  for(let y=0;y<11;y++)for(let x=0;x<13;x++){
   let wall=y%2&&x%2||y%2&&[2,10].includes(x)&&y!==s*2-1||[4,8].includes(x)&&y===2*s;
   if(wall)W.push({x,y});else if((x+y)%2===0&&!(x===6&&y===10))B.push({x,y})
  }
  v.goal=B.length;A.push({});if(s>1)A.push({})
 }
 if(mode===3)for(let j=0;j<s+2;j++)for(let i=0;i<9;i++)B.push({x:14+i*26,y:21+j*13,row:j});
 if(mode===4&&s>1)for(let y of [2,8])for(let x=4;x<=s+2;x++)W.push({x,y});
 if(mode===5)for(let y of lanes)for(let i=0;i<(s===3&&[4,7].includes(y)?3:2);i++)A.push({x:(i*(s===3&&[4,7].includes(y)?100:150)+y*47)%300-20,y,vx:(y%2?1:-1)*(1+s*.23+y%3*.32)});
 reset();if(mode===4)fruit();
 function hit(){
  if(v.shield)return;
  v.hp--;v.flash=6;v.shield=mode===5?12:48;v.wait=15;reset();
 }
 function point(){
  v.points+=10*s;v.got++;v.flash=3;
  if(v.got>=v.goal){v.won=true;v.points+=v.hp*25+Math.max(0,100-~~(v.t/10))}
 }
 function valid(x,y){return x>=0&&y>=0&&x<13&&y<11&&!W.some(a=>a.x===x&&a.y===y)}
 function traffic(){return A.some(a=>a.y===p.y&&Math.abs(a.x-p.x*20-10)<19)}
 v.input=(x,y)=>{
  if(v.wait||!v.hp||v.won)return;
  if(mode===5){
   if(valid(p.x+x,p.y+y)){p.x+=x;p.y+=y;if(traffic())hit();else if(!p.y){point();reset();v.wait=10}}
  }else if(mode===1||mode===4){
   if(mode===1||x!==-v.dx||y!==-v.dy)v.turn=[x,y]
  }else{let r=mode===3?30:10;p.x=Math.max(r,Math.min(260-r,p.x+x*9));v.dx=x}
 };
 v.step=()=>{
  if(!v.hp||v.won)return;
  if(v.flash)v.flash--;if(v.wait){v.wait--;return}
  let t=++v.t;if(v.shield)v.shield--;
  if(mode===0){
   if(t%(10-2*s)===0){
    if(A.some(a=>Math.abs(a.x+v.speed*5-130)>118)){v.speed*=-1;for(let a of A)a.y+=7}
    for(let a of A){a.x+=v.speed*5;if(a.y>=187){v.hp=0;return}}
   }
   if(t%8===1)v.shots.push({x:p.x,y:190});
   if(t%(37-s*6)===0){let a=A[(t*7+~~(t/(37-s*6)))%A.length];B.push({x:a.x,y:a.y})}
   v.shots=v.shots.filter(q=>{
    q.y-=6;let i=A.findIndex(a=>Math.abs(a.x-q.x)<=10&&Math.abs(a.y-q.y)<9);
    if(i<0)return q.y>0;A.splice(i,1);point();return false
   });
   for(let q of B)if((q.y+=2+s*.45)>218)q.y=500;else if(!v.won&&Math.abs(q.x-p.x)<10&&Math.abs(q.y-p.y)<10){q.y=500;hit()}
   while(B[0]?.y>220)B.shift()
  }else if(mode===1){
   if(t%5===0){
    if(v.turn&&valid(p.x+v.turn[0],p.y+v.turn[1])){[v.dx,v.dy]=v.turn;v.turn=null}
    if(valid(p.x+v.dx,p.y+v.dy)){p.x+=v.dx;p.y+=v.dy}
    if(A.some(a=>eq(a,p))&&!v.shield)return hit();
    let i=B.findIndex(a=>eq(a,p));if(i>=0){B.splice(i,1);point()}
   }
   if(!v.won&&t%(13-s*2)===0)for(let [i,a] of A.entries()){
    let moves=dir.map(([x,y])=>({x:a.x+x,y:a.y+y})).filter(q=>valid(q.x,q.y));
    let d=q=>Math.abs(q.x-p.x)+Math.abs(q.y-p.y);
    Object.assign(a,t%3===0?moves[(t+i)%moves.length]:moves.sort((a,b)=>d(a)-d(b))[0]);
    if(eq(p,a)&&!v.shield)return hit()
   }
  }else if(mode===2){
   let gap=23-3*s;
   if(t%gap===1){
    let n=~~(t/gap),x=22+(n*89+s*29)%212;
    B.push({x,y:-10,star:n%2===0},{x:(x+113)%220+20,y:-10})
   }
   for(let a of B){
    a.y+=1.9+s*.42;
    if(Math.abs(a.y-p.y)<14&&Math.abs(a.x-p.x)<16){a.y=500;if(a.star){point();if(v.won)return}else if(!v.shield)return hit()}
   }
   for(let j=B.length-1;j>=0;j--)if(B[j].y>235)B.splice(j,1)
  }else if(mode===3){
   let old=p.by;p.bx+=p.vx;p.by+=p.vy;
   if(p.bx<4||p.bx>256){p.vx*=-1;p.bx=Math.max(4,Math.min(256,p.bx))}
   if(p.by<4)p.vy=Math.abs(p.vy);
   let i=B.findIndex(a=>Math.abs(a.x+12-p.bx)<15&&Math.abs(a.y+5-p.by)<8);
   if(i>=0){let a=B.splice(i,1)[0];if(old<=a.y-2||old>=a.y+12)p.vy*=-1;else p.vx*=-1;point()}
   if(p.vy>0&&old<198&&p.by>=198&&Math.abs(p.bx-p.x)<=33){p.vy*=-1;p.vx=Math.sign(p.bx-p.x||1)*Math.max(.85,Math.abs(p.bx-p.x)*.13)}
   if(p.by>224)hit()
  }else if(mode===4&&t%(9-s)===0){
   if(v.turn){[v.dx,v.dy]=v.turn;v.turn=null}
   let x=p.x+v.dx,y=p.y+v.dy,eat=eq({x,y},B[0]);
   if(!valid(x,y)||T.slice(0,T.length-1).some(a=>eq(a,{x,y})))return hit();
   p.x=x;p.y=y;T.unshift({x,y});if(eat){point();fruit()}else T.pop()
  }else if(mode===5){
   for(let a of A)a.x=(a.x+a.vx+320)%300-20;
   if(traffic())hit()
  }
 };
 return v
}

function tube(g,v,banner){
 const {mode:m,t,p,foes:A,items:B}=v,ice='#53faff',pink='#ff527a',gold='#ffdb53',lime='#69ff94',white='#f5ffff',black='#030412',colors=[pink,'#ff914d',gold,lime,ice];
 function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function pix(x,y,rows,c){
  rows.forEach((n,j)=>{for(let i=0;i<9;i++)if(n&1<<i)r(x+i*2-9,y+j*2-7,2,2,c)})
 }
 function line(x,y,rot,points,c){
  g.save();g.translate(x,y);g.rotate(rot);g.strokeStyle=c;g.lineWidth=1.6;g.beginPath();
  points.forEach(([u,w])=>g.lineTo(u,w));g.closePath();g.stroke();g.restore()
 }
 r(0,0,260,220,black);
 if(m===0||m===2||m===3)for(let i=0;i<85;i++)r(i*157%260,(i*83+~~(t/(i%4+2)))%220,1,i%4===0?2:1,i%5?'#343868':'#8a8dc5');
 if(m===0){
  for(let a of A){
   pix(a.x,a.y,[[56,124,254,403,511,170,257],[130,68,254,471,254,68,130],[16,186,511,325,254,170,68],[198,108,254,443,511,40,68]][a.row].map((n,i)=>i===6&&t%16<8?40:n),colors[a.row]);
   r(a.x-4,a.y-1,2,2,white);r(a.x+2,a.y-1,2,2,white)
  }
  for(let q of B){r(q.x-2,q.y-6,4,8,pink);r(q.x-1,q.y,2,3,gold)}
  for(let q of v.shots)r(q.x-1,q.y,2,7,ice);
  pix(p.x,p.y,[16,16,56,186,511,495,387],lime);r(p.x-1,p.y-1,2,5,white);r(p.x-3,p.y+6,6,3+t%4,gold)
 }else if(m===1||m===4){
  if(m===4)for(let y=0;y<11;y++)for(let x=0;x<13;x++)r(20*x,20*y,19,19,(x+y)%2?'#0c1f29':'#0c1921');
  for(let a of v.walls){
   let x=a.x*20,y=a.y*20;r(x,y,20,20,m===1?'#475bff':'#ad62fc');r(x+2,y+2,16,16,'#10113a');r(x+4,y+3,11,1,'#5c68f9')
  }
  if(m===1){
   for(let a of B)r(a.x*20+8,a.y*20+8,4,4,'#ffdeae');
   for(let [i,a] of A.entries()){
    let x=a.x*20+10,y=a.y*20+10;pix(x,y,[56,254,511,257,511,254,t%10<5?198:108],i?ice:pink);r(x-5,y-1,10,2,white);r(x-1,y-1,2,2,black)
   }
   pix(p.x*20+10,p.y*20+10,[16,56,124,238,124,56,16],gold)
  }else{
   v.trail.forEach(({x,y},i)=>{r(x*20+1,y*20+1,18,18,i?lime:gold);r(x*20+3,y*20+3,14,3,white);if(i===0)for(let j of [4,12])r(x*20+j,y*20+8,4,5,black)});
   let x=B[0].x*20+10,y=B[0].y*20+10;pix(x,y,[0,108,254,254,254,124,108],pink);r(x,y-9,6,4,lime);r(x-4,y-2,3,3,white)
  }
 }else if(m===2){
  for(let a of B)if(a.star)pix(a.x,a.y,[16,56,511,254,124,238,130],gold);
  else line(a.x,a.y,t*.042+a.x,[[2,-10],[9,-7],[7,-2],[12,3],[5,11],[-3,8],[-9,10],[-12,-2],[-6,-9]],white);
  line(p.x,p.y,v.dx*.22,[[0,-14],[-10,10],[0,5],[10,10]],ice);line(p.x,p.y,v.dx*.22,[[-3,9],[0,15+t%4],[3,9]],pink)
 }else if(m===3){
  for(let {x,y,row} of B){r(x,y,24,10,colors[row]);r(x,y,24,2,'#ffffff99');r(x,y+8,24,2,'#00000066')}
  r(p.x-30,202,60,8,ice);for(let x of [-30,22])r(p.x+x,202,8,8,pink);r(p.x-29,202,58,2,white);
  r(p.bx-3,p.by-3,7,7,white)
 }else{
  for(let y of [0,1,5,9,10]){r(0,y*20,260,20,y?'#124034':'#0d8063');for(let i=0;i<24;i++)r(i*37%260,y*20+i*13%18,4,2,'#237c59')}
  for(let x=0;x<260;x+=10)r(x,x%20?0:10,10,10,white);
  for(let y of [3,4,7,8])for(let x=0;x<260;x+=22)r(x,y*20,11,1,'#76869c');
  for(let {x,y,vx} of A){y=y*20+10;let d=Math.sign(vx);r(x-13,y-8,26,16,'#354160');r(x-14,y-6,28,12,colors[~~(y/20)%5]);r(x-9,y-5,17,10,black);r(x-6,y-5,9,10,'#5880ad');for(let j of [-5,3])r(x+d*12-1,y+j,3,3,white)}
  pix(p.x*20+10,p.y*20+10,[56,124,198,254,56,238,198],gold)
 }
 if(v.shield&&t%6<4){g.strokeStyle=ice;g.strokeRect((m===1||m>=4?p.x*20+10:p.x)-10,(m===1||m>=4?p.y*20+10:p.y)-10,20,20)}
 for(let y=1;y<220;y+=2)r(0,y,260,1,'#00000019');
 if(v.flash){g.strokeStyle=v.wait?pink:gold;g.lineWidth=3;g.strokeRect(1,1,258,218);g.lineWidth=1}
 if(banner){r(12,90,236,39,'#101230fa');r(12,90,236,2,ice);r(12,127,236,2,pink);g.fillStyle=gold;g.font='bold 15px monospace';g.textAlign='center';g.fillText(banner,130,115)}
}

function thumbDirection(x,y,r,sideways){
 if(!(r>0))return [0,0];const threshold=r*.20;
 if(sideways)return Math.abs(x)<threshold?[0,0]:[Math.sign(x),0];
 if(Math.hypot(x,y)<threshold)return [0,0];
 return Math.abs(x)>=Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)];
}
function arcadeRepeat(mode,ticks){return [0,2,3].includes(mode)?ticks>3:mode===5&&ticks>=6&&ticks%6===0}
function thumbStick(sideways,onDirection){
 const root=elem('div',undefined,'arc-stick '+(sideways?'horizontal':'four-way')),knob=elem('div',undefined,'arc-knob');let pointer=null;
 root.setAttribute('role','group');root.setAttribute('aria-label',sideways?'Thumbstick: drag left or right':'Thumbstick: drag up, down, left or right');
 for(let [label,cls] of [['◀','west'],['▶','east'],['▲','north'],['▼','south']])if(!sideways||cls==='west'||cls==='east')root.append(elem('span',label,'arc-mark '+cls));
 root.append(knob);
 function center(){pointer=null;knob.style.transform='translate(-50%,-50%)';root.classList.remove('pressed');onDirection(0,0)}
 function drag(e){
  const r=root.getBoundingClientRect(),radius=Math.min(r.width,r.height)*.5,x=e.clientX-r.left-r.width/2,y=sideways?0:e.clientY-r.top-r.height/2,clamp=Math.min(1,radius*.62/(Math.hypot(x,y)||1));
  knob.style.transform='translate(calc(-50% + '+Math.round(x*clamp)+'px),calc(-50% + '+Math.round(y*clamp)+'px))';
  onDirection(...thumbDirection(x,y,radius,sideways))
 }
 root.onpointerdown=e=>{if(pointer!==null)return;e.preventDefault();pointer=e.pointerId;root.setPointerCapture?.(pointer);root.classList.add('pressed');drag(e)};
 root.onpointermove=e=>{if(e.pointerId===pointer){e.preventDefault();drag(e)}};
 root.onpointerup=root.onpointercancel=root.onlostpointercapture=e=>{if(e.pointerId===pointer)center()};
 return {root,center}
}
// Original, untimed cargo-pushing cartridge: every stage has an authored solution.
const CARGO_LEVELS=[["#########","#       #","#  @    #","#  $    #","#       #","#  .    #","#########"],["#########","#       #","# . # . #","#   #   #","# $ $   #","#  @    #","#       #","#########"],["#########","#  . .  #","# #   # #","#   $   #","# #$#   #","# @ $   #","#    .  #","#########"]];
function cargoStage(stage){
 const map=CARGO_LEVELS[stage-1],w=map[0].length,h=map.length,walls=new Set(),targets=new Set(),boxes=new Set(),history=[];let p=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=map[y][x],n=y*w+x;if(c==='#')walls.add(n);if(c==='.')targets.add(n);if(c==='$')boxes.add(n);if(c==='@')p=n}
 let v={stage,w,h,walls,targets,boxes,p,moves:0,pushes:0,won:false,points:0,got:0,goal:targets.size};
 function sync(){v.got=[...boxes].filter(x=>targets.has(x)).length;v.won=v.got===v.goal;v.points=v.won?stage*100+Math.max(0,60-v.moves):0}
 function step(x,y){if(v.won||Math.abs(x)+Math.abs(y)!==1)return false;let a=v.p+x+y*w,b=a+x+y*w;if(walls.has(a)||boxes.has(a)&&(walls.has(b)||boxes.has(b)))return false;
  history.push({p:v.p,boxes:[...boxes],moves:v.moves,pushes:v.pushes});if(boxes.has(a)){boxes.delete(a);boxes.add(b);v.pushes++}v.p=a;v.moves++;sync();return true}
 function undo(){if(v.won||!history.length)return false;let a=history.pop();v.p=a.p;boxes.clear();for(let n of a.boxes)boxes.add(n);v.moves=a.moves;v.pushes=a.pushes;sync();return true}
 Object.assign(v,{step,undo,canUndo:()=>history.length>0});sync();return v
}
function drawCargo(g,v){
 const unit=Math.min(Math.floor(250/v.w),Math.floor(208/v.h)),ox=Math.floor((260-v.w*unit)/2),oy=Math.floor((220-v.h*unit)/2);
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 r(0,0,260,220,'#07121b');
 for(let i=0;i<v.w*v.h;i++){let x=ox+i%v.w*unit,y=oy+Math.floor(i/v.w)*unit;
  r(x,y,unit-1,unit-1,'#183746');
  if(v.walls.has(i)){r(x,y,unit,unit,'#526574');r(x+2,y+2,unit-4,unit-5,'#354958');r(x+3,y+3,unit-6,2,'#9ab1bb');r(x+2,y+unit-3,unit-4,2,'#122332');continue}
  if(v.targets.has(i)){r(x+3,y+3,unit-7,unit-7,'#2a6173');g.strokeStyle='#83e6ef';g.lineWidth=2;g.strokeRect(x+4,y+4,unit-9,unit-9);r(x+unit/2-3,y+unit/2-3,6,6,'#aef9fa')}
  if(v.boxes.has(i)){const on=v.targets.has(i);r(x+3,y+3,unit-7,unit-7,on?'#3d9d79':'#bb7740');r(x+5,y+5,unit-11,3,on?'#a1fad5':'#ffdf8c');r(x+6,y+10,unit-13,unit-14,on?'#226d56':'#8b512c');g.strokeStyle=on?'#b4ffda':'#e5ba7c';g.lineWidth=2;g.beginPath();if(on){g.moveTo(x+unit*.30,y+unit*.54);g.lineTo(x+unit*.43,y+unit*.67);g.lineTo(x+unit*.71,y+unit*.35)}else{g.moveTo(x+7,y+8);g.lineTo(x+unit-8,y+unit-8);g.moveTo(x+unit-8,y+8);g.lineTo(x+7,y+unit-8)}g.stroke()}
  if(i===v.p){r(x+5,y+5,unit-11,unit-11,'#eadf96');r(x+7,y+6,unit-15,4,'#fff4bd');r(x+8,y+unit/2-3,unit-17,5,'#163c4b');r(x+7,y+unit-7,4,3,'#82979a');r(x+unit-11,y+unit-7,4,3,'#82979a')}
 }
}
function playCargo(b,practice=false){
 stopArc();let a=state.arc,i=b.i,stage=practice?1:Math.min(3,a.cleared[i]+1),v=cargoStage(stage),best=0;
 try{best=Number(localStorage.getItem('ttc-lostsignal-best-6'))||0}catch{}
 openPanel('retro','Cargo Shift',true);let c=$('content'),hud=elem('div',undefined,'marquee'),screen=elem('canvas'),g=screen.getContext('2d'),pad=elem('div',undefined,'cargo-pad'),bar=elem('div',undefined,'tune');
 screen.width=260;screen.height=220;screen.className='crt';screen.setAttribute('aria-label','Cargo Shift warehouse map');
 const instructions=elem('div','Push the amber crates onto the marked cyan bays. One crate at a time; you cannot pull. Take your time.','arcHint');
 const status=elem('div',undefined,'cargo-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 let next=button('Next stage',()=>{stage=stage%3+1;v=cargoStage(stage);draw('New bay ready.')});next.hidden=true;
 let undo=button('Undo',()=>{if(v.undo())draw('Move undone.')});let restart=button('Restart',()=>{v=cargoStage(stage);draw('Stage restarted.')});
 function draw(note=''){drawCargo(g,v);hud.textContent='STAGE '+stage+'/3   '+v.got+'/'+v.goal+' DOCKED\nMOVES '+v.moves+'   BEST '+best;undo.disabled=v.won||!v.canUndo();next.hidden=!v.won;next.textContent=stage===3?'Replay':'Next stage';status.textContent=note|| (v.won?'STAGE CLEAR':'Dock all crates to clear the stage.')}
 function move(x,y){if(v.won)return;let moved=v.step(x,y);if(v.won){let reward=!practice&&stage===3&&a.cleared[i]<3;if(!practice){a.cleared[i]=Math.max(stage,a.cleared[i]);save()}if(v.points>best){best=v.points;try{localStorage.setItem('ttc-lostsignal-best-6',best)}catch{}}draw(stage===3?(reward?'CHAMPION · +75 XP':'CHAMPION'): 'STAGE CLEAR')}else draw(moved?'':'Blocked. Undo or try another route.')}
 for(let [label,aria,x,y] of [['◀','Left',-1,0],['▲','Up',0,-1],['▼','Down',0,1],['▶','Right',1,0]]){let btn=button(label,()=>move(x,y));btn.setAttribute('aria-label',aria);pad.append(btn)}
 bar.append(undo,restart,next,button(practice?'Back to cartridge':'Exit',practice?()=>playBay(b):closePanel));c.append(hud,instructions,screen,pad,bar,status);if(practice)c.append(elem('div','Practice cartridge · no extra XP or cabinet progress.','arcHint'));else c.append(button('Try Lunar Courier',()=>playCourier(b,true)));
 function keyDown(e){if(e.repeat)return;let d=DIRS[keys[e.key]];if(d){e.preventDefault();move(...d)}else if(e.key.toLowerCase()==='z'){e.preventDefault();if(!undo.disabled)undo.click()}}window.addEventListener('keydown',keyDown);session={dispose(){window.removeEventListener('keydown',keyDown)}};draw();
}

// Original turn-based lunar delivery cartridge: fictional game units, no real-flight model.
const COURIER_LEVELS=[
 {name:'Tranquil Plain',x:13,h:19,pad:13,half:3,fuel:10},
 {name:'Crater Outpost',x:7,h:24,pad:19,half:2,fuel:12},
 {name:'Far Side Relay',x:21,h:28,pad:5,half:1,fuel:13}
];
function courierStage(stage){const d=COURIER_LEVELS[stage-1];return {...d,stage,vx:0,vy:0,turn:0,won:false,lost:false,last:'',message:'Land on pad. Speed ≤2, drift ≤1.'}}
function courierStep(v,action){
 if(v.won||v.lost||!['left','right','brake','coast'].includes(action))return v;
 if(action!=='coast'&&!v.fuel)return {...v,message:'No fuel left for thrusters. Coast or restart.'};
 let n={...v,turn:v.turn+1,last:action,vy:Math.min(8,v.vy+1),message:''};
 if(action!=='coast')n.fuel--;
 if(action==='left')n.vx=Math.max(-3,v.vx-1);if(action==='right')n.vx=Math.min(3,v.vx+1);
 if(action==='brake')n.vy=Math.max(-1,n.vy-3);
 n.x+=n.vx;n.h=Math.min(34,n.h-n.vy);
 if(n.x<1||n.x>25){n.lost=true;n.x=Math.max(1,Math.min(25,n.x));n.message='Drifted out of the flight area. Restart and counter the sideways drift.'}
 else if(n.h<=0){n.h=0;n.won=Math.abs(n.x-n.pad)<=n.half&&n.vy<=2&&Math.abs(n.vx)<=1;n.lost=!n.won;n.message=n.won?'Soft landing!':Math.abs(n.x-n.pad)>n.half?'Missed the pad. Adjust sideways earlier.':n.vy>2?'Touchdown too fast. Brake earlier.':'Sideways drift too high. Counter with the opposite thruster.'}
 else n.message=n.vy>2&&n.h<=n.vy+3?'Surface approaching! Brake before touchdown.':'';
 return n
}
function drawCourier(g,v){
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 r(0,0,260,220,'#070d20');for(let i=0;i<68;i++){let x=(i*73+31)%260,y=(i*i*13+17)%176;r(x,y,i%6===0?2:1,i%6===0?2:1,i%5===0?'#b5c5e9':'#53668a')}
 const earth=g.createRadialGradient(199,26,2,208,36,25);earth.addColorStop(0,'#b9efff');earth.addColorStop(.7,'#527fb1');earth.addColorStop(1,'#183956');
 g.fillStyle=earth;g.beginPath();g.arc(208,36,25,0,Math.PI*2);g.fill();r(191,26,10,6,'#78ae9e');r(202,45,14,5,'#9ce1cc');
 const ridge=(ys,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,220);ys.forEach(([x,y])=>g.lineTo(x,y));g.lineTo(260,220);g.closePath();g.fill()};
 ridge([[0,171],[35,144],[67,169],[98,149],[126,173],[170,136],[209,165],[240,146],[260,164]],'#202d49');
 ridge([[0,186],[34,179],[72,185],[102,170],[141,185],[180,175],[211,186],[260,177]],'#42516d');
 r(0,194,260,26,'#57617b');r(0,194,260,3,'#919aac');for(let i=0;i<32;i++)r((i*41)%260,201+i%14,4+i%6,2,'#3f4c63');
 let px=10*v.pad,pw=(v.half*2+1)*10;r(px-pw/2,191,pw,5,'#b3f8e4');r(px-pw/2,196,pw,5,'#236d6d');
 for(let x=px-pw/2+3;x<px+pw/2-2;x+=8)r(x,193,3,2,'#18384d');
 r(px-pw/2,184,3,7,'#8bf6d7');r(px+pw/2-3,184,3,7,'#8bf6d7');
 let x=v.x*10,y=180-v.h*4.8;g.strokeStyle='#a2cde936';g.setLineDash([3,5]);g.beginPath();g.moveTo(x,y+12);g.lineTo(x,191);g.stroke();g.setLineDash([]);
 r(x-9,y-9,18,17,'#d9dce8');r(x-7,y-7,14,5,'#61b6e6');r(x-6,y-6,7,2,'#cdf4ff');r(x-10,y+4,20,4,'#788ca8');r(x-12,y+8,5,3,'#c2c8d9');r(x+7,y+8,5,3,'#c2c8d9');r(x-4,y+8,8,3,'#75889f');
 if(!v.lost&&!v.won&&v.last==='brake'){r(x-4,y+11,8,7,'#efb451');r(x-2,y+12,4,10,'#fff1a2')}
 if(!v.lost&&!v.won&&['left','right'].includes(v.last)){let s=v.last==='left'?1:-1;r(x+s*10-3,y,6,4,'#ecb75d')}
 if(v.lost){g.strokeStyle='#ff987e';g.lineWidth=2;g.strokeRect(x-14,y-12,28,26)}
 if(v.won){g.strokeStyle='#a5ffe2';g.lineWidth=2;g.strokeRect(x-14,y-12,28,26)}
}
function playCourier(b,practice=false){
 stopArc();const a=state.arc,i=b.i;let stage=practice?1:Math.min(3,a.cleared[i]+1),v=courierStage(stage),prize=false,best=0;
 try{best=Number(localStorage.getItem('ttc-lostsignal-best-7'))||0}catch{}
 openPanel('retro','Lunar Courier',true);
 const c=$('content'),hud=elem('div',undefined,'marquee'),screen=elem('canvas'),g=screen.getContext('2d'),pad=elem('div',undefined,'courier-pad'),bar=elem('div',undefined,'tune'),status=elem('div',undefined,'cargo-status');
 screen.width=260;screen.height=220;screen.className='crt';screen.setAttribute('aria-label','Lunar Courier delivery lander and marked landing pad');
 status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const instructions=elem('div','One tap = one flight step. Coast falls faster; Brake slows descent. Left/right change drift; opposite thrust slows it. No timer.','arcHint');
 const buttons=[];
 function draw(){
  drawCourier(g,v);
  hud.textContent='STAGE '+stage+'/3 · '+v.name.toUpperCase()+'\nHEIGHT '+v.h+'  FUEL '+v.fuel+'\nDESCENT '+(v.vy<0?'↑ '+-v.vy:'↓ '+v.vy)+'  DRIFT '+(v.vx<0?'← '+-v.vx:v.vx>0?'→ '+v.vx:'0')+'\nPAD '+v.pad+'  LANDER '+v.x+'  BEST '+best;
  status.textContent=v.won?(stage===3?(prize?'CHAMPION · +75 XP':'CHAMPION'):'STAGE CLEAR'):(v.message||'Land on pad. Speed ≤2, drift ≤1.');
  next.hidden=!v.won;next.textContent=stage===3?'Replay':'Next stage';buttons.forEach(([btn,act])=>btn.disabled=v.won||v.lost||(!v.fuel&&act!=='coast'));
 }
 function step(act){
  if(v.won||v.lost)return;v=courierStep(v,act);
  if(v.won){prize=!practice&&stage===3&&a.cleared[i]<3;if(!practice){a.cleared[i]=Math.max(a.cleared[i],stage);save()}const score=stage*100+v.fuel;if(score>best){best=score;try{localStorage.setItem('ttc-lostsignal-best-7',best)}catch{}}}
  draw();
 }
 function restart(n){stage=n;v=courierStage(n);prize=false;draw()}
 const next=button('Next stage',()=>restart(stage%3+1));next.hidden=true;
 for(const [label,act] of [['← Left','left'],['Brake ↑','brake'],['Coast ↓','coast'],['Right →','right']]){let btn=button(label,()=>step(act));buttons.push([btn,act]);pad.append(btn)}
 bar.append(button('Restart',()=>restart(stage)),next,button(practice?'Back to cartridge':'Exit',practice?()=>playBay(b):closePanel));
 c.append(hud,screen,pad,status,bar,instructions);if(practice)c.append(elem('div','Practice cartridge · no extra XP or cabinet progress.','arcHint'));else c.append(button('Try Cargo Shift',()=>playCargo(b,true)));
 function keyDown(e){if(e.repeat||e.target?.tagName==='INPUT')return;const act={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'brake',ArrowDown:'coast'}[e.key];if(act){e.preventDefault();step(act)}}
 window.addEventListener('keydown',keyDown);session={dispose(){window.removeEventListener('keydown',keyDown)}};draw();
}

function playBay(b){
 if(b.game===7)return playCourier(b);
 if(b.game===6)return playCargo(b);
 stopArc();let m=b.game,a=state.arc,i=b.i,stage=Math.min(3,a.cleared[i]+1),v=cartridge(m,stage),run=false,axis=[0,0],heldTicks=0;
 openPanel('retro',titles[m],true);
 const c=$('content'),screen=elem('canvas'),g=screen.getContext('2d'),hud=elem('div',undefined,'marquee'),pad=elem('div',undefined,'arcade-controls'),bar=elem('div',undefined,'tune');
 screen.width=260;screen.height=220;screen.className='crt';screen.setAttribute('aria-label',titles[m]+' game screen');
 const info=elem('div',['Dodge fire and clear the fleet with your auto-cannon.','Collect every dot and evade the sentries.','Steer between rocks to catch the gold stars.','Bounce the ball to smash the target number of bricks.','Eat the fruit and avoid walls and your tail.','Cross to the flags between passing cars.'][m],'arcHint');
 let bestKey='ttc-lostsignal-best-'+m,best=0,wonPrize=false;
 try{best=Number(localStorage.getItem(bestKey))||0}catch{}
 function record(){if(v.points>best){best=v.points;try{localStorage.setItem(bestKey,best)}catch{}}}
 function draw(){
  let msg=v.won?(stage<3?'STAGE CLEAR':wonPrize?'CHAMPION  +75 XP':'CHAMPION'):!v.hp?'GAME OVER':run?'':v.t?'PAUSED':'PRESS START';
  toggle.textContent=v.won?(stage<3?'Next':'Replay'):!v.hp?'Retry':run?'Pause':v.t?'Resume':'Start';
  hud.textContent='STAGE '+stage+'/3   ♥ ×'+v.hp+'   '+v.got+'/'+v.goal+'\nSCORE '+v.points+'   BEST '+Math.max(best,v.points);
  tube(g,v,msg)
 }
 function pause(){axis=[0,0];stick.center();if(run){run=false;record();draw()}}
 function start(n){record();axis=[0,0];stick.center();stage=n;v=cartridge(m,n);wonPrize=false;run=true;draw()}
 const toggle=button('Start',()=>{
  if(v.won)return start(stage%3+1);
  if(!v.hp)return start(stage);
  if(run)return pause();run=true;draw()
 });
 function moveArc(x,y){
  if(!run)return;v.input(x,y);check();draw()
 }
 function check(){
  if(v.won||!v.hp){
   run=false;axis=[0,0];stick.center();record();
   if(v.won){wonPrize=stage===3&&a.cleared[i]<3;a.cleared[i]=Math.max(stage,a.cleared[i]);save()}
  }
 }
 const sideways=[0,2,3].includes(m);
 function setArcDirection(x,y){
  if(sideways)y=0;if(!run){axis=[0,0];return}
  if(axis[0]===x&&axis[1]===y)return;
  axis=[x,y];heldTicks=0;if(x||y)moveArc(x,y);else if(sideways)v.dx=0
 }
 const stick=thumbStick(sideways,setArcDirection),fallback=elem('details',undefined,'arc-arrow-fallback'),arrows=elem('div',undefined,'tune');
 fallback.append(elem('summary','Arrow controls'),arrows);
 for(let [label,x,y] of [['◀',-1,0],['▲',0,-1],['▼',0,1],['▶',1,0]])if(x||!sideways){
  let btn=button(label,()=>{});btn.setAttribute('aria-label',x<0?'Left':x?'Right':y<0?'Up':'Down');
  btn.onpointerdown=e=>{if(!run)return;e.preventDefault();btn.setPointerCapture(e.pointerId);setArcDirection(x,y)};
  btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=()=>setArcDirection(0,0);
  btn.onclick=e=>{if(!e.detail)moveArc(x,y)};arrows.append(btn)
 }
 pad.append(stick.root,elem('div',sideways?'Drag to steer left or right':'Drag in any of four directions','arc-stick-label'),fallback);
 bar.append(toggle,button('Restart',()=>start(stage)),button('Exit',closePanel));c.append(hud,screen,pad,bar,info,button('Try Cargo Shift',()=>playCargo(b,true)),button('Try Lunar Courier',()=>playCourier(b,true)));toggle.focus({preventScroll:true});
 function keyDown(e){let d=DIRS[keys[e.key]];if(d){e.preventDefault();if(e.repeat||!run||sideways&&!d[0])return;setArcDirection(...d)}else if(e.key.toLowerCase()==='p'&&!e.repeat&&v.hp&&!v.won)toggle.click()}
 function keyUp(e){let d=DIRS[keys[e.key]];if(d&&axis[0]===d[0]&&axis[1]===d[1])setArcDirection(0,0)}
 let timer=setInterval(()=>{
  if(!run)return;
  if((axis[0]||axis[1])&&arcadeRepeat(m,++heldTicks))v.input(...axis);else if(!axis[0]&&sideways)v.dx=0;
  v.step();check();draw()
 },40);
 window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);window.addEventListener('blur',pause);document.addEventListener('visibilitychange',pause);
 session={dispose(){run=false;stick.center();record();clearInterval(timer);window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',pause)}};draw()
}

const CONTROL_GEOMETRY=2;
const CONTROL_V1_ROOMS={"maintenance":[1,1,10,6],"source":[1,8,10,15],"training":[12,8,20,15],"diodes":[12,1,20,6],"reg":[22,1,30,10],"target":[22,12,30,17],"interface":[22,19,30,23],"vault":[1,17,10,23],"scanner":[12,17,20,23],"finale":[22,26,30,31],"finalAirlock":[24,33,27,34]};
// The new graph is traversed using the saved repair facts, before runtime state exists.
function geometryGateOpen(id,v){
 let core=['toolkit','bridge','source','io','botA','selector','reg','botB','rail','target','quiz','interface','usbquiz'].every(k=>!!v[k]),final=!!v.complete||core;
 if(id==='finalEntryGate')return final&&(!!v.finale?.entered||!!v.complete);
 if(id==='finalDoor')return !!v.complete||final&&(!!v.finale?.logic||!!v.finale?.math?.won);
 if(id==='selector')return !!v.source&&!!v.io;if(id==='vault')return !!v.source;
 if(id==='reg')return !!v.selector;return !!v.reg&&!!v.rail
}
function migrateControlGeometry(v){
 if(!IS_CONTROL||!v||v.geometryVersion===CONTROL_GEOMETRY)return v;
 if(!Number.isInteger(v.x)||!Number.isInteger(v.y))return v;
 const valid=(x,y)=>x<32&&floors.has(key(x,y))&&!blocked.has(key(x,y))&&(!gateByCell.has(key(x,y))||geometryGateOpen(gateByCell.get(key(x,y)),v));
 let reachable=new Set(),q=[CFG.start];reachable.add(key(...CFG.start));
 for(let i=0;i<q.length;i++)for(let [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){let [x,y]=q[i],u=x+dx,w=y+dy,k=key(u,w);if(valid(u,w)&&!reachable.has(k)){reachable.add(k);q.push([u,w])}}
 const dist=(x,y,r)=>Math.max(r[0]-x,0,x-r[2])+Math.max(r[1]-y,0,y-r[3]);
 function movePoint(a){
  if(!Array.isArray(a)||a.length!==2||!a.every(Number.isInteger))return null;
  let [x,y]=a;if(x>=32)return a.slice();
  let nearest=Object.entries(CONTROL_V1_ROOMS).sort((a,b)=>dist(x,y,a[1])-dist(x,y,b[1]));
  for(let [id,r] of nearest){let n=CFG.rooms.find(z=>z.id===id)?.r;if(!n)continue;
   let px=n[0]+Math.round(Math.max(0,Math.min(1,(x-r[0])/Math.max(1,r[2]-r[0])))*(n[2]-n[0])),py=n[1]+Math.round(Math.max(0,Math.min(1,(y-r[1])/Math.max(1,r[3]-r[1])))*(n[3]-n[1]));
   let safe=q.filter(([u,w])=>dist(u,w,n)===0&&!CFG.bots.some(b=>b.path.some(([a,b])=>Math.abs(a-u)+Math.abs(b-w)<=2)));
   safe.sort((a,b)=>Math.abs(a[0]-px)+Math.abs(a[1]-py)-Math.abs(b[0]-px)-Math.abs(b[1]-py));if(safe.length)return safe[0].slice()
  }return CFG.start.slice()
 }
 let raw=v.explore||{},walked=Array.isArray(raw.walked)?raw.walked:[],seen=Array.isArray(raw.seen)?raw.seen:[],priorRooms=Object.entries(CONTROL_V1_ROOMS).filter(([id,r])=>walked.some(k=>{let a=String(k).split(',').map(Number);return a.every(Number.isInteger)&&dist(...a,r)===0})||seen.filter(k=>{let a=String(k).split(',').map(Number);return a.every(Number.isInteger)&&dist(...a,r)===0}).length/((r[2]-r[0]+1)*(r[3]-r[1]+1))>=.66).map(([id])=>id);
 let pos=movePoint([v.x,v.y]),anchor=movePoint(v.anchor);
 return {...v,x:pos[0],y:pos[1],anchor,geometryVersion:CONTROL_GEOMETRY,explore:{...raw,walked:walked.filter(k=>Number(String(k).split(',')[0])>=32),seen:seen.filter(k=>Number(String(k).split(',')[0])>=32),priorRooms,legacy:false,initialised:true}}
}
function fresh(){let arc=newRun(),stock=dungeonPuzzle('storeLogic',arc.seed),archive=dungeonPuzzle('archiveLogic',arc.seed),scan=scannerPuzzle(arc.seed);return{...(IS_PROCESSOR?{code:[null,null,null]}:{}),...(IS_CONTROL?{controlRule:null,geometryVersion:CONTROL_GEOMETRY}:{}),repairDraft:{},field:{},math:{},cells:3,anchor:null,explore:newMap(),arc,finale:restoreFinale(null,arc.seed),storeCageSeed:stock.seed,archiveLogicSeed:archive.seed,scannerSeed:scan.seed,storeConduit:false,storeLogic:false,storeBot:false,storeSpare:false,storeReward:false,storeVisited:false,storeParts:false,archiveParts:false,archiveConduit:false,archiveLogic:false,archiveBot:false,archiveSpare:false,archiveReward:false,archiveVisited:false,storeConduitRot:[...ROUTES.storeConduit.scramble],archiveConduitRot:[...ROUTES.archiveConduit.scramble],storeLogicGrid:stock.displayGrid.map(a=>[...a]),archiveLogicGrid:archive.displayGrid.map(a=>[...a]),toolkit:false,bridge:false,io:false,rail:false,botA:false,botB:false,botC:false,usbquiz:false,scanner:false,testedIO:false,testedUSB:false,answers:[],bridgeRot:[...ROUTES.bridge.scramble],railRot:[...ROUTES.rail.scramble],nonogrid:Array.from({length:5},()=>Array(5).fill(0)),x:CFG.start[0],y:CFG.start[1],facing:'up',intro:false,source:null,selector:false,reg:false,target:false,interface:false,quiz:false,vault:false,cache:false,complete:false,grid:PUZZLE.displayGrid.map(row=>[...row])}}
function load(){try{let v=migrateControlGeometry(JSON.parse(localStorage.getItem(SAVE_KEY)));if(v&&Number.isInteger(v.x)&&Number.isInteger(v.y)&&(floors.has(key(v.x,v.y))||v.arc&&[41,50].includes(v.x)&&[9,10,23,24].includes(v.y))){let s=fresh();if(IS_PROCESSOR)s.code=normalCode(v.code);s.cells=[1,2,3].includes(v.cells)?v.cells:3;s.anchor=Array.isArray(v.anchor)?v.anchor.slice(0,2):null;s.explore=restoreMap(v.explore);s.arc=restoreRun(v.arc);s.finale=restoreFinale(v.finale,s.arc.seed);s.field=restoreField(v.field,s.arc.seed);s.math=restoreMath(v.math);if(v.repairDraft&&typeof v.repairDraft==='object'&&!Array.isArray(v.repairDraft)){for(let id of ['bridge','rail','storeConduit','archiveConduit','botA','botB','botC','storeBot','archiveBot']){let p=v.repairDraft[id];if(p&&typeof p.key==='string'&&p.key.length<120&&Array.isArray(p.values)&&p.values.length<=64)s.repairDraft[id]={key:p.key,values:p.values.map(n=>[0,1,2].includes(n)?n:null)}}}if(v.patch&&QMAP[v.patch.id]?.type==="drag-drop")s.patch=v.patch;for(let k of ['storeConduit','storeLogic','storeBot','storeSpare','storeReward','storeVisited','storeParts','archiveParts','archiveConduit','archiveLogic','archiveBot','archiveSpare','archiveReward','archiveVisited','intro','toolkit','bridge','io','selector','reg','rail','target','interface','quiz','usbquiz','vault','scanner','cache','botA','botB','botC','complete','testedIO','testedUSB'])s[k]=v[k]===true;s.source=['usb','battery'].includes(v.source)?v.source:null;if(IS_CONTROL&&s.reg)s.controlRule=checkControlRule(v.controlRule,s.source)||defaultControlRule(s.source);s.x=v.x;s.y=v.y;s.facing=DIRS[v.facing]?v.facing:'up';s.answers=Array.isArray(v.answers)?v.answers.filter(id=>MAIN_QUESTION_IDS.has(id)&&QMAP[id]):[];for(let id of ['bridge','rail','storeConduit','archiveConduit'])if(Array.isArray(v[id+'Rot'])&&v[id+'Rot'].length===ROUTES[id].masks.length)s[id+'Rot']=v[id+'Rot'].map(n=>(Math.floor(Number(n)||0)%4+4)%4);if(Array.isArray(v.grid)&&v.grid.length===4&&v.grid.every(a=>Array.isArray(a)&&a.length===4))s.grid=v.grid.map((a,r)=>a.map((n,c)=>PUZZLE.displayGrid[r][c]||Math.max(0,Math.min(16,Math.floor(Number(n)||0)))));let scan=scannerPuzzle(s.arc.seed);s.scannerSeed=scan.seed;if(s.scanner)s.nonogrid=scan.solutionGrid.map(a=>[...a]);else if((!IS_PROCESSOR||v.scannerSeed===scan.seed)&&Array.isArray(v.nonogrid)&&v.nonogrid.length===5&&v.nonogrid.every(a=>Array.isArray(a)&&a.length===5))s.nonogrid=v.nonogrid.map(a=>a.map(n=>+!!n));for(let id of ["storeLogic","archiveLogic"]){let p=dungeonPuzzle(id,s.arc.seed),vGrid=v[id+"Grid"];if(id==="storeLogic"){s.storeCageSeed=p.seed;s.storeLogicGrid=(s.storeLogic?p.solutionGrid:p.displayGrid).map(a=>[...a]);if(v.storeCageSeed!==p.seed||s.storeLogic)continue}else if(IS_PROCESSOR){s.archiveLogicSeed=p.seed;s.archiveLogicGrid=(s.archiveLogic?p.solutionGrid:p.displayGrid).map(a=>[...a]);if(v.archiveLogicSeed!==p.seed||s.archiveLogic)continue}if(Array.isArray(vGrid)&&vGrid.length===4&&vGrid.every(a=>Array.isArray(a)&&a.length===4))s[id+"Grid"]=vGrid.map((a,r)=>a.map((n,c)=>p.displayGrid[r][c]||Math.max(0,Math.min(4,Math.floor(Number(n)||0)))))}return s}}catch{}return fresh()}
let saveOK=true, trail=[], guideKey='', guideTarget=null;
let nearbyAction=null;
// WARDROBE MODEL START
const WARDROBE_KEY='ttc-lostsignal-wardrobe-v1';
const SUITS=[
 {id:'explorer',name:'Explorer',hint:'Your original station suit.',rule:'always',swatches:['#fff3d0','#d4e1dd','#f89342']},
 {id:'copper',name:'Copper Mechanic',hint:'Repair the auxiliary conduit.',rule:'bridge',swatches:['#fff2ca','#d89b5e','#ee8947']},
 {id:'glacier',name:'Glacier Scout',hint:'Recover the portable lamp.',rule:'vault',swatches:['#ddffff','#7ac9ea','#7addff']},
 {id:'circuit',name:'Circuit Ranger',hint:'Unlock the scanner.',rule:'scanner',swatches:['#d7ffcf','#72bd88','#75edb8']},
 {id:'violet',name:'Neon Champion',hint:'Clear all three stages on either arcade cabinet.',rule:'champion',swatches:['#ffdaff','#a486db','#ef9cff']},
 {id:'commander',name:'Signal Commander',hint:'Restore power and complete Chapter 1.',rule:'complete',swatches:['#e0efff','#738abc','#ffcc68']},
 {id:'coder',name:'Code Runner',hint:'Complete Chapter 2: Processor Core.',rule:'chapter2Complete',swatches:['#e2f6ff','#7c8be4','#54ffe3']},
 {id:'controller',name:'Signal Technician',hint:'Complete Chapter 3: Control Room.',rule:'chapter3Complete',swatches:['#f4ffe4','#80c491','#eaca64']},
 {id:'archivist',name:'Memory Keeper',hint:'Complete Chapter 4: Memory Vault.',rule:'chapter4Complete',swatches:['#fdf0ff','#9474bb','#f9d079']},
 {id:'gold',name:'Golden Legend',hint:'Beat both arcade cabinets in one campaign.',rule:'doubleChampion',swatches:['#fff0b1','#eab54f','#ffc848']}
];
const PETS=[
 {id:'none',name:'No companion',hint:'Explore on your own.',rule:'always',swatches:['#9daea8']},
 {id:'pip',name:'Pip',hint:'Collect the repair kit.',rule:'toolkit',swatches:['#c4f2ed','#64c4d4']},
 {id:'mochi',name:'Mochi',hint:'Recover the floodlight in Emergency Stores.',rule:'storeReward',swatches:['#f6c18a','#f4dfb7']},
 {id:'pixel',name:'Pixel',hint:'Recover the remote repair module in Signal Archive.',rule:'archiveReward',swatches:['#b3e7ff','#6d91d5']},
 {id:'orbit',name:'Orbit',hint:'Clear all three stages on either arcade cabinet.',rule:'champion',swatches:['#c7b5ff','#eab1ff']},
 {id:'bytelet',name:'Bytelet',hint:'Clear the Signal Archive in Chapter 2.',rule:'chapter2Archive',swatches:['#86caff','#bba6ff']},
 {id:'comet',name:'Comet',hint:'Beat both arcade cabinets in one campaign.',rule:'doubleChampion',swatches:['#fbd472','#d68d4c']}
];
function ruleEarned(rule,s){
 if(rule==='always')return true;
 if(rule==='champion')return Array.isArray(s.arc?.cleared)&&s.arc.cleared.some(v=>v===3);
 if(rule==='doubleChampion')return Array.isArray(s.arc?.cleared)&&s.arc.cleared.length===2&&s.arc.cleared.every(v=>v===3);
 return s[rule]===true
}
function normaliseCollection(raw){
 let value=raw&&typeof raw==='object'?raw:{};
 const allowed=(defs,found)=>defs.filter(x=>x.rule==='always'||Array.isArray(found)&&found.includes(x.id)).map(x=>x.id);
 let suits=allowed(SUITS,value.suits),pets=allowed(PETS,value.pets);
 return {suits,pets,skin:suits.includes(value.skin)?value.skin:'explorer',pet:pets.includes(value.pet)?value.pet:'none',unseen:value.unseen===true}
}
function earnCollection(coll,s){
 let added=[];
 for(let [defs,owned] of [[SUITS,coll.suits],[PETS,coll.pets]])for(let item of defs)
  if(!owned.includes(item.id)&&ruleEarned(item.rule,s)){owned.push(item.id);added.push(item.id)}
 if(added.length)coll.unseen=true;
 return added
}
// WARDROBE MODEL END
function loadCollection(){try{return normaliseCollection(JSON.parse(localStorage.getItem(WARDROBE_KEY)))}catch{return normaliseCollection(null)}}
let collection=loadCollection(),collectionSaved=true,petTrail=null,wardrobeTab='suits';
function saveCollection(){try{localStorage.setItem(WARDROBE_KEY,JSON.stringify(collection));collectionSaved=true}catch{collectionSaved=false}}
function syncWardrobe(){let achievement=IS_MEMORY?{arc:state.arc,chapter4Complete:state.complete,toolkit:state.toolkit,bridge:state.bridge,vault:state.vault,scanner:state.scanner,storeReward:state.storeReward,archiveReward:state.archiveReward}:IS_CONTROL?{arc:state.arc,chapter3Complete:state.complete,toolkit:state.toolkit,bridge:state.bridge,vault:state.vault,scanner:state.scanner,storeReward:state.storeReward,archiveReward:state.archiveReward}:IS_PROCESSOR?{arc:state.arc,chapter2Complete:state.complete,chapter2Archive:state.archiveReward,toolkit:state.toolkit,bridge:state.bridge,vault:state.vault,scanner:state.scanner,storeReward:state.storeReward,archiveReward:state.archiveReward}:state;if(earnCollection(collection,achievement).length)saveCollection()}

const CODE_TILES=[
 {id:'zero',label:'set count to 0',kind:'set',value:0,color:'variable'},
 {id:'one',label:'change count by 1',kind:'change',value:1,color:'variable'},
 {id:'two',label:'change count by 2',kind:'change',value:2,color:'variable'},
 {id:'show',label:'show number count',kind:'show',color:'basic'},
 {id:'setone',label:'set count to 1',kind:'set',value:1,color:'variable'}
];
let memoryLab={on:true,count:0},eventLab={display:"blank",last:null},powerLab={usb:false,battery:false};let state=load(),ready=false,anim=null,route=[],queued=null,held=null,panel=null,busy=false,notice='',until=0,last=0,worldTime=0,worldLast=0,vw=320,vh=288,cx=0,cy=0,puzzleSelected=null;let bots=CFG.bots.map(b=>({...b,index:0,last:0})),bumpUntil=0;
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));if(!IS_PROCESSOR&&state.complete)localStorage.setItem('ttc-lostsignal-processor-unlocked','yes');saveOK=true}catch{saveOK=false}syncWardrobe()}
const img={};function init(){return Promise.all(Object.entries(SRC).map(([k,src])=>new Promise((res,rej)=>{let a=new Image();img[k]=a;a.onload=res;a.onerror=rej;a.src=src})))}
function resize(){
 let k=innerWidth>=820&&innerHeight>=600?2:1;
 let area=$('playfield'), frame=area?.getBoundingClientRect(),w=frame?.width||innerWidth-22,h=frame?.height||innerHeight-274;
 vw=Math.min((dungeonAt()?28:32)*S,Math.max(160,Math.floor((w-4)/k)));
 vh=Math.min((dungeonAt()?14:CFG.rows)*S,Math.max(128,Math.floor((h-4)/k)));
 canvas.width=vw;canvas.height=vh;canvas.style.width=vw*k+'px';canvas.style.height=vh*k+'px';ctx.imageSmoothingEnabled=false
}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe($('playfield'));
addEventListener('resize',resize);resize();
function gateOpen(id){if(id==='finalEntryGate')return finalReady()&&(state.finale.entered||state.complete);if(id==='finalDoor')return finalDoorOpen();if(id==='storeGate1')return state.storeConduit;if(id==='archiveGate1')return state.archiveConduit;if(id==='storeGate2')return state.storeConduit&&state.storeLogic&&state.storeBot;if(id==='archiveGate2')return state.archiveConduit&&state.archiveLogic&&state.archiveBot;return id==='selector'?!!state.source&&state.io:id==='vault'?!!state.source:id==='reg'?state.selector:state.reg&&state.rail}
function walkable(x,y){let k=key(x,y);return Number.isInteger(x)&&Number.isInteger(y)&&floors.has(k)&&!blocked.has(k)&&(!gateByCell.has(k)||gateOpen(gateByCell.get(k)))}
function near(o){let xx=Math.max(o.x,Math.min(state.x,o.x+o.w-1)),yy=Math.max(o.y,Math.min(state.y,o.y+o.h-1));return Math.abs(state.x-xx)+Math.abs(state.y-yy)<=1}
function done(id){if(byId[id]?.finale)return finalPanelDone(byId[id].finale);if(MATH_BY_ID[id])return mathDone(id);if(FIELD_BY_ID[id])return fieldDone(id);return id==='usb'||id==='battery'?state.source===id:id==='exit'?state.complete:!!state[id]}
// FRIENDLY ROBOT MODEL START
const FRIENDLY_ROBOT_IDS=['botA','botB','botC','storeBot','archiveBot'];
function robotRepaired(id,s){return FRIENDLY_ROBOT_IDS.includes(id)&&s[id]===true}
function robotReply(id,s,labels){
 if(!robotRepaired(id,s))return '';
 if(id==='botA')return s.selector?'Thanks! My patrol is finished.':'Thanks! '+labels.selector+' is open.';
 if(id==='botB')return s.rail?'All clear. I will keep watch.':'All clear! Try '+labels.rail+'.';
 if(id==='botC')return 'Diagnostics restored. I will keep watch.';
 const k=id==='storeBot'?'store':'archive';
 return s[k+'Reward']?'All clear! Thanks for your help.':s[k+'Logic']&&s[k+'Conduit']?'Both locks are clear. Collect the upgrade.':'I am safe now. The wing lock still needs work.';
}
// FRIENDLY ROBOT MODEL END
let robotSpeech=null;
function activeRobotSpeech(){if(!robotSpeech||panel||performance.now()>=robotSpeech.until)return null;const b=bots.find(b=>b.id===robotSpeech.id);return b&&robotRepaired(b.id,state)&&nearBot(botObj(b))?robotSpeech:null}
function talkToRobot(b){
 const name=o=>o.label.toLowerCase().replace(/\b(usb|swd|ram|cpu|led)\b/g,w=>w.toUpperCase());
 const line=robotReply(b.id,state,{selector:name(byId.selector),rail:name(byId.rail)});
 if(!line)return;
 robotSpeech={id:b.id,line,until:performance.now()+5500};
 refresh()
}
function available(id){if(robotRepaired(id,state))return true;if(IS_MEMORY&&['vault','scanner'].includes(id)&&!state.rail)return false;if(byId[id]?.memoryDemo)return true;if(byId[id]?.powerDemo)return !IS_PROCESSOR&&state.io;if(byId[id]?.event&&(id!=="io"||state.io))return IS_CONTROL&&state.io;if(byId[id]?.experiment)return !!state[EXPERIMENT.gate];if(byId[id]?.finale){let kind=byId[id].finale;return finalReady()&&(kind==='entry'||(state.finale.entered||state.complete)&&(kind!=='exit'||finalDoorOpen()))}if(MATH_BY_ID[id])return mathUnlocked(id);if(FIELD_BY_ID[id])return fieldUnlocked(id)&&(!fieldDone(id)||fieldRemaining(id).length>0);if(byId[id]?.arcade)return true;for(let k of Object.keys(DUNGEONS)){if(id===k+'Enter')return k==='store'?!!state.source:state.io;if(id===k+'Return')return true;if(id===k+'Parts')return !state[id];if(id===k+'Conduit')return !state[id];if(id===k+'Logic')return state[k+'Conduit']&&!state[id];if(id===k+'Bot')return state[k+'Conduit']&&!state[id];if(id===k+'Spare')return state[k+'Bot']&&!state[id];if(id===k+'Reward')return state[k+'Conduit']&&state[k+'Logic']&&state[k+'Bot']&&!state[id]}return id==='toolkit'?!state.toolkit:id==='bridge'?state.toolkit&&!state.bridge:id==='usb'||id==='battery'?state.bridge&&!state.source:id==='io'?!!state.source&&!state.io:id==='botA'?state.io&&!state.botA:id==='botB'?state.reg&&!state.botB:id==='botC'?state.rail&&!state.botC:id==='selector'?state.io&&state.botA&&!state.selector:id==='reg'?state.selector&&!state.reg:id==='rail'?state.reg&&state.botB&&!state.rail:id==='target'?state.rail&&!state.target:id==='interface'?state.rail&&!state.interface:id==='vault'?!!state.source&&!state.vault:id==='scanner'?state.io&&!state.scanner:id==='cache'?state.vault&&!state.cache:id==='quiz'?state.target&&!state.quiz:id==='usbquiz'?state.interface&&!state.usbquiz:id==='exit'?state.target&&state.interface&&state.quiz&&state.usbquiz&&!state.complete:false}
function botActive(b){if(b.id==='storeBot')return state.storeConduit&&!state.storeBot;if(b.id==='archiveBot')return state.archiveConduit&&!state.archiveBot;return !state[b.id]&&(b.id==='botA'?state.io:b.id==='botB'?state.reg:state.rail)}
function botObj(b){let [x,y]=b.path[b.index];return {id:b.id,x,y,w:1,h:1,label:robotRepaired(b.id,state)?b.label.replace(/^FAULTY /,''):b.label,action:robotRepaired(b.id,state)?'Talk to robot':'Repair robot',sprite:b.id==='botB'||b.id==='archiveBot'?'tracked_robot':'rover_robot',theme:b.theme,bot:true}}
function botAt(x,y){return bots.find(b=>botActive(b)&&b.path[b.index][0]===x&&b.path[b.index][1]===y)}
function hasGear(k){let item={vault:'glacier',scanner:'circuit',storeReward:'mochi',archiveReward:'pixel'}[k];return !!state[k]||IS_PROCESSOR&&!!item&&(collection.suits.includes(item)||collection.pets.includes(item))}
function nearBot(o){return Math.abs(state.x-o.x)+Math.abs(state.y-o.y)<=(hasGear('archiveReward')?3:hasGear('scanner')?2:1)}

// Fictional suit systems only. The world clock stops in every learning panel.
let alertZone=null,shieldUntil=0,guideHold=false,guideShield=false;
const vents=[[38,9],[38,23]];
function vent(x,y){return x===38&&(y===9||y===23)}
function threat(x,y){
 if(vent(x,y))return 'vent';
 for(let b of bots)if(botActive(b)){
  let [u,v]=b.path[b.index];if(Math.abs(x-u)+Math.abs(y-v)<=1)return b.id
 }
 return ''
}
function clearAlarm(){alertZone=null;guideHold=guideShield=false}
function safeTile(x,y){
 return walkable(x,y)&&!vent(x,y)&&!bots.some(b=>b.path.some(([u,v])=>Math.abs(x-u)+Math.abs(y-v)<=2))
}
function anchor(){
 if(safeTile(state.x,state.y))state.anchor=[state.x,state.y]
}
function dock(){
 let k=dungeonAt(),a=state.anchor;
 if(Array.isArray(a)&&a.length===2&&a.every(Number.isInteger)&&safeTile(...a)&&(a[0]<32?null:a[1]<14?'store':'archive')===k)return a;
 return k?DUNGEONS[k].enter:CFG.start
}
function recharge(auto){
 let dest=dock();state.cells=3;shieldUntil=worldTime+6000;clearAlarm();teleport(dest);
 ping(auto?'Safe at checkpoint. Suit full! Progress kept.':'Suit recharged at checkpoint. Ready!')
}
function suitTick(){
 if(panel||!ready||document.hidden)return;
 if(guideShield&&!queued&&!route.length){guideShield=false;shieldUntil=worldTime+3000}
 let id=threat(state.x,state.y);
 if(!id){if(alertZone){alertZone=null;until=0;refresh()}return}
 if(worldTime<shieldUntil||guideShield)return;
 if(alertZone?.id!==id){
  alertZone={id,at:worldTime,span:id==='botA'?3600:id==='vent'?1900:2700};
  ping(id==='vent'?'Game vent! Step off the stripes.':'Bot pulse! Move away or tap Repair robot.');
  return
 }
 if(alertZone.used||worldTime-alertZone.at<alertZone.span)return;
 alertZone.used=true;shieldUntil=worldTime+5000;
 if(--state.cells===0){recharge(true);return}
 ping('Lost one cell. Step clear. Recharge in Journal.')
}
function pauseRoute(d){
 if(guideShield||!DIRS[d])return false;
 let [dx,dy]=DIRS[d],x=state.x+dx,y=state.y+dy;
 if(!threat(x,y)||threat(state.x,state.y))return false;
 route=[];queued=null;held=null;guideHold=true;
 ping('Danger ahead. Steer or tap Guide for a shield.');
 return true
}
function suitFloor(){
 for(let [x,y] of vents)if(seenBox(x,y,1,1,1)){
  let u=x*S,v=y*S;box(u+2,v+2,28,28,'#331c26');
  for(let j=0;j<5;j++){box(u+4+j*5,v+4,3,4,'#ffb74f');box(u+4+j*5,v+24,3,4,'#ffb74f')}
  box(u+14,v+10,4,7,'#ffa659');box(u+14,v+19,4,3,'#ffa659')
 }
 for(let b of bots)if(botActive(b)){
  let [x,y]=b.path[b.index];if(!seenBox(x,y,1,1,1))continue;
  for(let [dx,dy] of Object.values(DIRS)){
   let u=x+dx,v=y+dy;if(!walkable(u,v))continue;
   box(u*S+4,v*S+4,24,24,'#ff79312b');
   for(let i of [4,24])for(let j of [4,24])box(u*S+i,v*S+j,4,4,'#ffac61')
  }
 }
}
function suitMeter(px,py){
 if(!alertZone&&!guideShield&&worldTime>=shieldUntil)return;
 let x=px*S,y=py*S-9;
 if(y<cy+3)y=py*S+33;
 let safe=guideShield||worldTime<shieldUntil||alertZone?.used;
 box(x-1,y-1,34,8,'#091320');
 box(x,y,safe?32:Math.max(1,32*(1-(worldTime-alertZone.at)/alertZone.span)),6,safe?'#62ead3':'#ff9253')
}
function cellsHUD(){
 let a=elem('span',undefined,'suitCells');a.setAttribute('role','img');a.setAttribute('aria-label','Suit energy '+state.cells+' of 3');
 for(let i=0;i<3;i++)a.append(elem('i',undefined,i<state.cells?'lit':'empty'));
 $('status').append(a)
}
function tickBots(){if(panel||!ready)return;for(let b of bots){if(!botActive(b)||worldTime-b.last<(b.id.endsWith('Bot')?540:720))continue;let p=botObj(b);if(Math.abs(state.x-p.x)+Math.abs(state.y-p.y)<=1){b.last=worldTime;continue}let next=(b.index+1)%b.path.length,[x,y]=b.path[next];if(state.x===x&&state.y===y){if(worldTime>=bumpUntil){bumpUntil=worldTime+1800;ping('Byte: Keep clear! Repair the faulty robot with your kit.')}continue}b.index=next;b.last=worldTime;if(b.id===guideTarget?.id||nearBot(p)||nearBot(botObj(b)))refresh()}}
function allObjects(){return [...objects,...bots.filter(b=>botActive(b)||state[b.id]).map(botObj)]}

// One breadth-first search for all sides of a target. Avoid re-scanning the whole map per side.
function findRoute(x,y,o=null){
 let queue=[[state.x,state.y,-1,'']],seen=new Set([key(state.x,state.y)]);
 for(let i=0;i<queue.length;i++){
  let [a,b]=queue[i];
  let hit=o?Math.max(o.x-a,0,a-o.x-o.w+1)+Math.max(o.y-b,0,b-o.y-o.h+1)===1:a===x&&b===y;
  if(hit){let result=[];for(let j=i;j>0;j=queue[j][2])result.push(queue[j][3]);return result.reverse()}
  for(let dir in DIRS){
   let [dx,dy]=DIRS[dir],u=a+dx,v=b+dy,k=key(u,v);
   if(!seen.has(k)&&walkable(u,v)&&!botAt(u,v)){seen.add(k);queue.push([u,v,i,dir])}
  }
 }
 return null
}
function toObject(o){return findRoute(0,0,o)}
function target(){if(guideTarget&&available(guideTarget.id)&&(guideTarget.bot?nearBot(guideTarget):near(guideTarget)))return guideTarget;const candidates=allObjects().filter(o=>o.id&&(o.bot?nearBot(o):near(o))&&available(o.id));return candidates.find(o=>!robotRepaired(o.id,state))||candidates[0]||null}
function move(d,t=performance.now()){if(!ready||panel||anim||!DIRS[d])return false;state.facing=d;let [dx,dy]=DIRS[d],x=state.x+dx,y=state.y+dy;if(!walkable(x,y)){refresh();return false}if(botAt(x,y)){bumpUntil=worldTime+1600;ping('Bot ahead! Step back or tap Repair robot.');return false}guideHold=false;let from=[state.x,state.y];state.x=x;state.y=y;petStep(from,t);if(!reduce)anim={from,at:t};refresh();return true}
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function draw(n,x,y,w,h){let a=img[n];if(a)ctx.drawImage(a,Math.round(x),Math.round(y),w||a.naturalWidth,h||a.naturalHeight)}
function glow(x,y,r,c,a=.6){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=a;let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(.27,c+'88');g.addColorStop(1,'#00000000');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()}
function hotLight(x,y,r,c){ctx.save();ctx.globalCompositeOperation='screen';let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff6dedd');g.addColorStop(.09,c+'ef');g.addColorStop(.22,c+'8a');g.addColorStop(.55,c+'29');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()}
// Original native-grid pixel art. Keep the 32 px world grid and a single upper-left key light.
// Stamp the scene once per asset. Live animation changes the sprite frame or a small light only.
const stamps=new Map();
function stamp(id,w,h,paint){
 if(stamps.has(id))return stamps.get(id);
 const surface=document.createElement('canvas');surface.width=w;surface.height=h;
 const c=surface.getContext('2d');c.imageSmoothingEnabled=false;
 function p(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function cut(x,y,w,h,r,col){
  p(x,y+r,w,h-2*r,col);
  for(let i=1;i<=r;i++){p(x+i,y+r-i,w-2*i,1,col);p(x+i,y+h-r+i-1,w-2*i,1,col)}
 }
 function plate(x,y,w,h,r,top,face,base){
  cut(x,y,w,h,r,'#091320');cut(x+1,y+1,w-2,h-2,Math.max(0,r-1),base);
  cut(x+1,y+1,w-3,h-4,Math.max(0,r-1),face);p(x+r,y+1,w-2*r,1,top);
 }
 function pool(x,y,r,col){
  let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');p(x-r,y-r,2*r,2*r,g)
 }
 function oval(x,y,rx,ry,col){
  for(let i=-ry;i<=ry;i++){let a=Math.round(rx*Math.sqrt(1-(i/(ry+.15))**2));p(x-a,y+i,2*a+1,1,col)}
 }
 paint({c,p,cut,plate,pool,oval});stamps.set(id,surface);return surface
}
const ink='#091422',ivory='#fff3d0',silver='#bfdbdf',steel='#698497',deep='#253b50',mint='#6cf3d9',orange='#f89342';
function suit(facing,step,kit,skin='explorer'){
 return stamp('suit'+facing+step+kit+':'+skin,32,36,({p:rawP,plate:rawPlate,cut:rawCut,c})=>{
  const m=col=>suitMap(skin,col),p=(x,y,w,h,col)=>rawP(x,y,w,h,m(col)),plate=(x,y,w,h,r,a,b,d)=>rawPlate(x,y,w,h,r,m(a),m(b),m(d)),cut=(x,y,w,h,r,col)=>rawCut(x,y,w,h,r,m(col));
  let side=facing==='left'||facing==='right',back=facing==='up';
  if(facing==='left'){c.translate(32,0);c.scale(-1,1)}
  // Boots, insulated joints, and separate articulated arms.
  for(let i=0;i<2;i++){
   let phase=(i?1:-1)*step,x=(side?12+i*3:9+i*8)+(side?phase*4:0),y=24+(phase>0?-2:0);
   p(x,y,6,9,ink);p(x+1,y+1,4,5,steel);p(x+1,y+2,4,2,silver);
   cut(x-1,y+5,8,5,1,ink);p(x,y+6,6,2,steel);p(x+1,y+6,4,1,ivory)
  }
  plate(side?5:7,13,side?14:18,14,3,silver,'#506377',deep);
  plate(side?11:9,13,14,14,2,ivory,'#e2dfbf',steel);p(10,23,13,3,deep);
  if(!side&&!back){p(13,18,7,5,deep);p(14,19,2,2,orange);p(17,19,2,1,mint);p(15,24,3,2,'#e7aa52')}
  if(back||side){
   let x=side?5:10;plate(x,15,side?7:12,12,2,ivory,'#728a9c',deep);p(x+2,18,side?3:8,4,ink);
   p(x+2,19,side?3:8,1,mint);if(!side)p(x+3,23,6,1,silver)
  }
  for(let i of side?[0]:[-1,1]){
   let x=side?12-step*3:i===-1?5:21,y=16+(side?0:i*step);
   plate(x,y,7,10,2,ivory,'#ece4c5',steel);p(x+1,y+3,5,3,orange);p(x+1,y+3,3,1,'#ffcd6a');
   cut(x+1,y+8,6,4,1,ink);p(x+2,y+8,4,2,'#52647c')
  }
  if(kit){let x=side?6:8;plate(x,23,7,6,1,'#ffdb7c',orange,'#9d502d');p(x+3,25,1,2,deep)}
  // Helmet dome and directional visor. The reverse shows a recessed service panel.
  plate(5,1,22,17,5,ivory,'#becbc6','#566f83');cut(7,2,16,12,4,'#f7eaca');p(10,2,10,2,'#ffffe6');
  if(back){
   cut(10,7,12,6,2,'#8b9d9e');p(11,8,10,3,deep);p(12,9,4,1,'#cbf9ef');p(18,9,2,1,orange);
   p(9,14,14,1,'#657b86')
  }else{
   let x=side?14:8,w=side?13:16;
   cut(x,6,w,10,3,ink);cut(x+1,7,w-2,7,2,'#15506a');cut(x+2,9,w-3,5,1,'#103045');
   p(x+3,7,w-6,1,'#51c2cd');p(x+2,8,4,2,'#9beddf');p(x+3,8,2,1,ivory);
   p(x+w-4,10,1,3,'#358da6');p(x+4,13,w-8,1,'#266b85')
  }
  for(let x of side?[7]:[4,24]){cut(x,8,4,7,1,deep);p(x,9,3,4,orange);p(x,9,2,1,'#ffdf93')}
  if(side){p(8,2,2,6,deep);p(7,1,3,2,'#ffbd53')}
  if(skin==='violet'||skin==='gold'||skin==='commander'){let color=skin==='violet'?'#f9a1e8':'#ffe58a',x=side?12:14,y=back?19:20;rawP(x+2,y,1,5,color);rawP(x,y+2,5,1,color);rawP(x+1,y+1,3,3,color)}
  if(skin==='circuit'){rawP(side?10:13,2,6,1,'#65eeb6');rawP(side?10:13,3,2,1,'#d7fff0')}
  if(skin==='glacier'){rawP(side?10:10,2,10,1,'#9cedff')}
  if(skin==='copper'&&!back){rawP(side?15:10,3,7,1,'#ffa05e')}
 })
}
// Palette substitutions preserve the original directional suit artwork and joint shading.
const suitColors={
 copper:['#fff2ca','#d89b5e','#a76b48','#f4c385','#fff1d5','#e6be9a','#e7a858','#a57451','#ff9f4c','#ffc680'],
 glacier:['#e2ffff','#87c9e3','#426b9a','#bcecff','#f2ffff','#92cbdd','#88e1ef','#54758c','#75cef8','#aaf2fb'],
 circuit:['#efffdd','#7dbf88','#456f6b','#b1dca9','#f6ffeb','#9acfa7','#9be6b5','#558572','#59d5b0','#a5ffd2'],
 violet:['#f4dcff','#9d83d5','#534e8d','#c5a5f0','#fff1ff','#b7a2dd','#dcc1ff','#7967a0','#ed71c6','#ffadf2'],
 commander:['#e1eeff','#7899cb','#3c557d','#b0c6ef','#f2f7ff','#97acdc','#c3dcfc','#4e679a','#ffce66','#ffe599'],
 coder:['#e2f6ff','#7c8be4','#405486','#b7d2ff','#f4ffff','#9eb3dc','#ace7ef','#5967a5','#54ffe3','#98ffea'],
 gold:['#fff5c2','#e0ab4a','#92652e','#f4d37c','#fffce3','#e9c475','#ffe29a','#ac8845','#fff085','#fff5aa']
};
function suitMap(id,col){
 let c=suitColors[id];if(!c)return col;
 const mapping={'#fff3d0':c[0],'#e2dfbf':c[1],'#ece4c5':c[1],'#506377':c[2],'#f7eaca':c[3],'#ffffe6':c[4],'#becbc6':c[5],'#bfdbdf':c[6],'#698497':c[7],'#f89342':c[8],'#ffcd6a':c[9],'#ffdf93':c[9],'#ffbd53':c[8],'#657b86':c[7],'#728a9c':c[2]};
 return mapping[col]||col
}
function petSprite(id,facing,frame){
 return stamp('companion:'+id+':'+facing+':'+frame,24,24,({p,plate,cut,oval,c})=>{
  let side=facing==='left'||facing==='right',back=facing==='up',bob=frame?1:0;
  if(facing==='left'){c.translate(24,0);c.scale(-1,1)}
  const blink=frame===2,eye=(x,y)=>{p(x,y,3,3,'#15233a');p(x+(side?1:0),y,1,1,'#edfaff')};
  if(id==='pip'||id==='bytelet'){
   // Pint-sized station droid with wide blinking eyes and tiny articulated feet.
   oval(12,16,9,6,ink);plate(4,8,16,13,4,id==='bytelet'?'#cfd6ff':'#e1fbfd',id==='bytelet'?'#878fe5':'#8bc9d3',id==='bytelet'?'#514b95':'#416f87');
   for(let x of [5,17]){cut(x,18+bob,4,4,1,ink);p(x+1,19+bob,2,2,'#7ba7ae')}
   p(11,3,2,5,ink);p(11,3,1,4,silver);oval(12,3,2,2,'#ffce64');
   if(back){plate(7,11,10,7,2,silver,'#3d6878',ink);p(10,13,4,2,mint)}
   else{cut(side?10:6,10,side?9:12,7,2,'#17384f');if(blink)p(side?12:8,13,6,1,'#a5fff7');else{p(side?12:8,11,3,3,'#8afff0');if(!side)p(14,11,3,3,'#8afff0')}p(10,16,4,1,'#83c4c8')}
   p(10,6,4,1,'#ecffff')
  }else if(id==='orbit'){
   // Bubble-shaped floating satellite companion; the silhouette remains recognisable from behind.
   oval(12,12+bob,10,9,ink);oval(12,11+bob,8,7,'#a992e4');oval(11,9+bob,6,5,'#e4caff');p(6,6+bob,3,1,'#fff4ff');
   cut(3,2+bob,5,6,2,'#6b59a7');cut(16,2+bob,5,6,2,'#6b59a7');
   if(back){p(9,9+bob,6,4,'#795fa8');p(10,10+bob,4,1,'#c8baff')}
   else{let x=side?12:8;eye(x,10+bob);if(!side)eye(14,10+bob);p(11,15+bob,3,1,'#854879');p(7,14+bob,2,1,'#ea8ec7');p(16,14+bob,2,1,'#ea8ec7')}
   p(4,19+bob,16,2,'#8773c8');p(6,21+bob,2,1,'#d2ebff');p(16,21+bob,2,1,'#d2ebff')
  }else{
   const fur=id==='mochi'?'#e8a36a':id==='pixel'?'#94b1ed':'#eab44d',light=id==='mochi'?'#ffe3b7':id==='pixel'?'#e3eaff':'#fff0bd',dark=id==='mochi'?'#8c4c39':id==='pixel'?'#4e6091':'#9a6535';
   // Tail behind a squat body gives a distinct animal silhouette.
   if(id==='mochi'){cut(1,10-bob,10,11,3,ink);cut(2,10-bob,7,9,2,fur);p(2,11-bob,4,3,light)}
   else if(id==='pixel'){p(2,16,5,2,ink);p(1,11-bob,3,7,ink);p(2,10-bob,5,3,fur);p(2,15,3,2,fur)}
   else {cut(1,11-bob,8,10,3,ink);cut(2,12-bob,5,7,2,fur);p(3,12-bob,3,2,light)}
   oval(13,17,8,6,ink);oval(13,16,7,5,fur);p(9,19,9,3,light);
   for(let x of [8,15]){cut(x,20+bob,4,3,1,ink);p(x+1,20+bob,2,2,light)}
   // Pointy fox/cat ears, or soft floppy dog ears.
   if(id==='comet'){cut(4,4,5,10,2,dark);cut(17,4,5,10,2,dark)}
   else for(let x of [5,16]){for(let j=0;j<5;j++)p(x+(x===5?0:-j),2+j,3+j,1,ink);for(let j=0;j<4;j++)p(x+(x===5?1:-j),3+j,2+j,1,fur);p(x+(x===5?1:-1),5,2,2,'#eea0aa')}
   cut(5,6,16,13,4,ink);cut(6,7,14,11,3,fur);p(9,8,8,1,light)
   if(back){p(9,11,7,2,dark);p(12,14,4,1,light)}
   else{let x=side?14:8;if(blink)p(x,12,3,1,ink);else eye(x,11);if(!side){if(blink)p(15,12,3,1,ink);else eye(15,11)}cut(side?14:9,14,side?5:8,4,1,light);p(side?17:12,14,2,2,ink);p(side?15:11,17,4,1,dark)}
   if(id==='pixel'&&!back){p(6,14,3,1,light);p(18,14,3,1,light)}
  }
 })
}
function petReset(){
 petTrail=null;
 if(collection.pet==='none')return;
 // Prefer one tile behind the player, then any adjacent walkable tile.
 let [dx,dy]=DIRS[state.facing]||[0,-1],candidates=[[-dx,-dy],[0,1],[1,0],[-1,0],[0,-1]];
 let a=candidates.find(([u,v])=>walkable(state.x+u,state.y+v)&&!botAt(state.x+u,state.y+v));
 let x=a?state.x+a[0]:state.x,y=a?state.y+a[1]:state.y;
 petTrail={x,y,from:[x,y],at:0,dir:state.facing}
}
function petStep(from,t){
 if(collection.pet==='none')return;
 if(!petTrail){petTrail={x:from[0],y:from[1],from:[from[0],from[1]],at:t,dir:state.facing};return}
 let old=[petTrail.x,petTrail.y],x=from[0],y=from[1],dx=x-old[0],dy=y-old[1],dir=dx>0?'right':dx<0?'left':dy>0?'down':dy<0?'up':petTrail.dir;
 if(Math.abs(dx)+Math.abs(dy)>2)old=[x,y];
 petTrail={x,y,from:old,at:t,dir};
}
function companionPose(t){
 if(collection.pet==='none')return null;
 if(!petTrail||Math.abs(petTrail.x-state.x)+Math.abs(petTrail.y-state.y)>3)petReset();
 let a=petTrail;if(!a)return null;
 let f=reduce?1:Math.max(0,Math.min(1,(t-a.at)/135)),x=a.from[0]+(a.x-a.from[0])*f,y=a.from[1]+(a.y-a.from[1])*f;
 return {x,y,dir:a.dir,frame:reduce?0:f<1?1:Math.floor(worldTime/170)%23===22?2:0}
}
function drawCompanion(pose){
 let x=Math.round(pose.x*S)+4,y=Math.round(pose.y*S)+6;
 if(pose.x===state.x&&pose.y===state.y)x+=10;
 ctx.drawImage(shade(15),x-2,y+16);ctx.drawImage(petSprite(collection.pet,pose.dir,pose.frame),x,y)
}
function wardrobeImage(canvas,alt){let im=elem('img');im.src=canvas.toDataURL();im.alt=alt;return im}
function wardrobePanel(){
 openPanel('wardrobe','WARDROBE & COMPANIONS');
 collection.unseen=false;saveCollection();$('journal').classList.toggle('collection-new',false);
 paintWardrobe()
}
function paintWardrobe(){
 let c=$('content');c.replaceChildren();
 let preview=elem('div',undefined,'wardrobe-hero'),fig=elem('div',undefined,'wardrobe-pair');
 fig.append(wardrobeImage(suit('down',0,state.toolkit,collection.skin),'Equipped '+SUITS.find(a=>a.id===collection.skin).name+' suit'));
 if(collection.pet!=='none')fig.append(wardrobeImage(petSprite(collection.pet,'down',0),'Companion '+PETS.find(a=>a.id===collection.pet).name));
 let skinName=SUITS.find(a=>a.id===collection.skin).name,petName=PETS.find(a=>a.id===collection.pet).name;
 preview.append(fig,elem('div',skinName+' · '+petName,'wardrobe-current'));c.append(preview);
 c.append(elem('p','Earn outfits and companions by exploring and completing challenges. Collectibles stay across campaign restarts. They are cosmetic only.','faint'));
 let tabs=elem('div',undefined,'wardrobe-tabs');
 for(let [kind,title] of [['suits','Suits'],['pets','Companions']]){
  let b=button(title+' '+(kind==='suits'?collection.suits.length+'/'+SUITS.length:(collection.pets.length-1)+'/'+(PETS.length-1)),()=>{wardrobeTab=kind;paintWardrobe()});
  b.setAttribute('aria-pressed',String(wardrobeTab===kind));tabs.append(b)
 }
 c.append(tabs);let list=elem('div',undefined,'wardrobe-grid');
 let isSuit=wardrobeTab==='suits',defs=isSuit?SUITS:PETS,owned=isSuit?collection.suits:collection.pets,active=isSuit?collection.skin:collection.pet;
 for(let item of defs){
  let unlocked=owned.includes(item.id),equipped=item.id===active,card=elem('div',undefined,'wardrobe-item'+(!unlocked?' locked':'')+(equipped?' equipped':''));
  let media=elem('div',undefined,'wardrobe-art');
  if(item.id==='none')media.append(elem('span','○','wardrobe-none'));
  else media.append(wardrobeImage(isSuit?suit('down',0,false,item.id):petSprite(item.id,'down',0),item.name));
  let title=elem('b',item.name),detail=elem('p',item.hint,'faint'),b=button(equipped?'Equipped':unlocked?'Equip':'Locked',()=>{
   if(!unlocked)return;if(isSuit)collection.skin=item.id;else{collection.pet=item.id;petReset()}saveCollection();paintWardrobe()
  });
  b.disabled=!unlocked;b.setAttribute('aria-pressed',String(equipped));b.setAttribute('aria-label',(equipped?'Equipped ':unlocked?'Equip ':'Locked ')+item.name);
  card.append(media,title,detail,b);list.append(card)
 }
 c.append(list,elem('p',collectionSaved?'Collection is saved to this device.':'Storage unavailable: your collection is temporary.','faint'),button('Back to Journal',journal))
}

function drawHeroPolished(px,py,t){
 const x=Math.round(px*S),y=Math.round(py*S),walking=anim&&!reduce,
 lift=walking&&t-anim.at<93&&t-anim.at>16?1:0,step=lift?((state.x+state.y)%2?1:-1):0;
 ctx.drawImage(shade(24),x,y+23);
 ctx.drawImage(suit(state.facing,step,state.toolkit,collection.skin),x,y-4-lift)
}
function shade(w){
 return stamp('shadow'+w,w+8,14,({oval})=>{oval(w/2+5,7,w/2+1,5,'#02061282');oval(w/2+3,6,w/2-2,4,'#030a11ac')})
}
function rover(track,fixed,frame){
 return stamp('rover'+track+fixed+frame,32,32,({p,plate,cut})=>{
  let light=fixed?mint:'#ff543f',body=track?'#9cafc4':'#ed9343',shine=track?'#def5ff':'#ffd183';
  for(let x of [1,24]){
   for(let y of track?[9]:[9,21]){
    let h=track?21:9;plate(x,y,7,h,2,steel,deep,ink);
    for(let j=2+frame;j<h-1;j+=3)p(x+1,y+j,5,1,'#658193')
   }
  }
  plate(5,10,22,19,4,shine,body,deep);p(8,24,16,3,ink);p(9,25,4,1,ivory);p(19,25,4,1,ivory);
  p(21,2,2,9,ink);p(21,2,1,7,steel);p(20,1,4,3,light);
  plate(6,5,20,16,track?2:5,ivory,track?'#d4e5e1':'#ffb653','#765546');
  cut(7,10,18,10,3,ink);p(10,11,12,1,'#49637c');
  if(track){p(10,14,12,3,light);p(12+frame*5,14,4,2,ivory)}
  else for(let x of [11,18]){p(x,13,3,4,light);p(x,13,2,2,ivory)}
  p(12,7,8,2,deep);p(14,7,3,1,silver)
 })
}
function machine(o,on){
 const id=IS_PROCESSOR&&['usb','battery','reg'].includes(o.id)?o.sprite:o.id||o.sprite;
 return stamp('unit:'+id+on,64,64,({p,plate,cut,oval,pool,c})=>{
  let cool=o.theme===6||o.theme===3||o.theme===4,metal=cool?'#7396b4':'#82999e',rim=cool?'#8ad8ff':'#ffb65f',light=on?mint:'#648393';
  const vent=(x,y,n)=>{for(let i=0;i<n;i++){p(x,y+i*3,10,2,ink);p(x,y+i*3+2,10,1,'#91acb4')}};
  const lamp=(x,y,col)=>{p(x-1,y-1,5,4,ink);p(x,y,3,2,col)};
  function desk(){
   cut(4,21,56,40,5,ink);cut(6,24,52,34,3,'#30435b');p(9,49,46,7,'#172636');
   for(let x of [7,49]){p(x,35,8,22,'#567087');p(x,35,2,20,metal);p(x,51,8,3,rim)}
   plate(3,18,58,30,4,silver,metal,deep);p(7,44,50,2,'#39495c');
   p(10,46,44,1,'#a0b8bc');p(20,52,24,2,'#597283');lamp(40,51,light)
  }
  if(id==='toolkit'){
   plate(8,17,48,33,4,'#ffe497','#dd7538','#83393a');plate(20,11,24,9,2,silver,deep,ink);
   cut(12,20,40,22,2,ink);p(13,22,38,18,'#374959');
   for(let i=0;i<4;i++){let x=17+i*5;p(x,23,2,13,ivory);p(x-1,31,4,8,i%2?'#e27139':'#66aaac')}
   p(39,25,4,12,silver);p(36,24,10,6,silver);p(39,23,4,4,deep);
   plate(6,37,52,18,3,'#ffdc76','#ec8a32','#994335');p(11,42,42,3,'#a24923');
   for(let x of [14,44]){p(x,38,5,9,deep);p(x+1,40,3,5,ivory)}p(24,41,16,5,ink);p(26,42,12,2,silver)
  }else if(o.sprite==='orange_crate'){
   let hue=cool?'#4088b9':'#c97637';
   plate(6,14,52,44,5,rim,hue,deep);plate(6,8,52,35,5,ivory,hue,'#4a4b50');
   cut(14,13,36,23,3,deep);cut(16,15,32,19,2,'#142a3e');
   for(let x of [10,48]){p(x,12,6,40,deep);p(x+1,13,2,36,metal);p(x-1,37,8,6,silver)}
   for(let y of [44,48])p(20,y,24,2,deep);
   if(id==='archiveReward'||id==='scanner'){for(let i=0;i<3;i++){p(24+i*6,26-i*4,4,4+i*4,rim)}}
   else{oval(32,22,7,6,rim);p(29,27,7,4,rim);p(30,30,5,1,deep);p(30,19,4,2,ivory)}
   lamp(30,38,light)
  }else if(id==='ups_cabinet'||id==='battery_cabinet'||id==='power_panel'){
   plate(10,8,44,49,3,silver,metal,deep);plate(13,12,38,26,2,steel,'#34465a',ink);
   vent(18,17,5);vent(35,17,5);p(15,41,34,9,ink);
   for(let i=0;i<3;i++)p(18+i*6,44,4,2,i?steel:rim);
   lamp(42,44,light)
  }else if(id==='battery'){
   plate(8,8,48,49,5,silver,metal,deep);cut(12,12,40,32,3,ink);
   for(let x of [15,34]){
    p(x+5,13,6,4,silver);cut(x,16,15,25,2,'#9b552e');p(x+1,17,11,22,'#df863c');
    p(x+2,17,3,22,'#ffd671');p(x,23,15,14,deep);p(x+2,23,3,14,'#55738b');
    p(x+5,28,5,1,ivory);p(x+7,26,1,5,ivory)
   }
   p(14,46,36,6,deep);for(let i=0;i<4;i++)p(16+i*5,47,3,4,on?mint:rim);lamp(43,48,light)
  }else if(id==='usb'){
   plate(5,12,54,45,4,silver,metal,deep);plate(9,8,46,31,4,ivory,'#c4cfd3',steel);
   cut(13,13,38,21,4,deep);cut(15,15,34,17,3,ink);p(20,23,24,5,steel);
   for(let i=0;i<5;i++)p(22+i*4,22,2,5,'#ffcb70');
   p(12,42,40,10,deep);for(let i=0;i<4;i++)p(15+i*4,44,2,6,metal);lamp(43,46,light)
  }else if(id==='interface'||id==='network_rack'){
   plate(9,5,46,54,3,silver,metal,deep);p(13,9,38,45,ink);
   for(let i=0;i<5;i++){let y=10+i*9;p(14,y,36,7,deep);p(14,y,36,1,metal);lamp(17,y+3,i%2?rim:light);
    for(let j=0;j<6;j++)p(26+3*j,y+2,2,4,ink);p(46,y+3,2,2,silver)}
  }else if(id==='reg'||id==='soldering_station'){
   desk();
   if(id==='reg'){
    plate(9,6,46,30,3,silver,'#526578',deep);cut(13,10,22,17,2,ink);
    for(let i=0;i<5;i++)p(16+i*3,23-i*2,2,2+i*2,i<3?mint:orange);
    oval(43,19,7,7,ink);oval(43,18,5,5,silver);p(44,13,2,5,deep);
    for(let x of [15,22,29]){p(x,30,4,3,ink);p(x,30,3,2,rim)}
    for(let x of [39,47]){oval(x,39,3,3,ink);oval(x,39,2,2,x===39?'#ff6a46':steel)}
   }else{
    plate(10,10,22,22,3,ivory,deep,ink);vent(16,15,3);lamp(16,26,rim);
    p(35,14,17,17,ink);p(38,17,11,11,'#248271');p(41,20,5,5,ink);
    for(let j=0;j<27;j++)p(19+j,43-j*.28,2,3,j<8?silver:orange)
   }
  }else if(id==='target'||id==='selector'||id==='rail'){
   desk();plate(10,6,44,33,3,silver,'#206063','#213942');
   if(id==='target'){
    for(let i=0;i<6;i++)for(let j of [17,42]){p(21+i*4,j-6,2,5,ivory);p(j,14+i*3,5,2,ivory)}
    plate(20,13,24,20,2,steel,deep,ink);p(23,16,3,3,rim);p(27,23,10,1,silver)
   }else{
    for(let y of [14,26]){p(14,y,36,2,'#c09958');for(let x of [19,34]){p(x,y-3,11,8,ink);p(x+2,y-2,8,2,steel);p(x+7,y-3,2,8,ivory)}}
   }
   lamp(12,40,light);lamp(19,40,orange);p(34,40,17,2,deep)
  }else{
   desk();let screen=id==='oscilloscope';
   plate(9,4,46,30,4,silver,'#4c6a7e',deep);cut(12,8,40,22,2,ink);p(14,10,36,18,'#102f40');
   let tint=on?'#74ffe2':cool?'#75bbe7':'#ebaa61';
   if(screen){
    for(let x=16;x<50;x+=5)p(x,10,1,18,'#204756');
    for(let x=0;x<34;x++)p(15+x,18+Math.round(5*Math.sin(x*.45)),1,2,tint)
   }else if(id.endsWith('Logic')){
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)p(19+i*7,12+j*5,5,3,(j+i)%3?tint:deep)
   }else if(id.endsWith('Conduit')||id==='bridge'){
    p(16,17,11,3,tint);p(25,12,3,8,tint);p(26,12,11,3,tint);
    p(34,14,3,10,tint);p(36,21,10,3,tint);p(44,20,3,5,ivory)
   }else if(id==='io'){
    for(let i=0;i<25;i++)p(23+i%5*4,11+Math.floor(i/5)*3,2,2,[6,8,15,19,21,22,23].includes(i)?'#ff8462':'#436473')
   }else{
    for(let j=0;j<5;j++){p(17,12+j*3,2,1,tint);p(21,12+j*3,5+(j*7+id.length*3)%15,1,j===0?silver:tint)}
    for(let i=0;i<4;i++)p(39+i*3,24-(i*7+id.length)%11,2,2+(i*7+id.length)%11,tint)
   }
   if(on)pool(31,18,19,'#67ffe339');
   p(12,35,27,8,deep);for(let j=0;j<2;j++)for(let i=0;i<6;i++)p(14+i*4,36+j*3,3,2,silver);
   lamp(42,38,light);lamp(49,38,orange)
  }
 })
}

function roomLive(id){if(IS_CONTROL&&['target','interface'].includes(id))return !!state[id];if(id==='finale')return finalReady()&&(state.finale.entered||state.complete);if(id==='finalAirlock')return finalDoorOpen();for(let k of Object.keys(DUNGEONS)){if(id===k+'Dock')return state[k+'Visited'];if(id===k+'Workshop')return state[k+'Logic'];if(id===k+'Annex')return state[k+'Bot'];if(id===k+'Treasure'||id===k+'Reward')return state[k+'Reward'];if(id===k+'Supply')return state[k+'Parts']}return id==='maintenance'?state.bridge:id==='training'?state.io:id==='scanner'?state.scanner:id==='source'?!!state.source:id==='diodes'?state.selector:id==='reg'||id==='target'||id==='interface'?state.reg:id==='vault'?state.vault:false}
function objLive(o){if(o.memoryDemo)return memoryLab.on;if(o.powerDemo)return state.io&&(o.powerDemo==="read"?powerLab.usb||powerLab.battery:powerLab[o.powerDemo]);if(o.event)return IS_CONTROL&&state.io;if(IS_CONTROL&&['target','interface','quiz','usbquiz'].includes(o.id))return !!state[o.id];if(o.experiment)return available(o.id);if(o.finale)return finalPanelDone(o.finale);if(o.math)return mathUnlocked(o.id);if(o.field)return fieldUnlocked(o.id);if(o.portal)return available(o.id);if(/^(store|archive)/.test(o.id||''))return done(o.id);return o.bot?state[o.id]:o.id==='toolkit'?state.toolkit:o.id==='bridge'?state.bridge:o.id==='io'?state.io:o.id==='rail'?state.rail:o.id==='scanner'?state.scanner:o.id==='usbquiz'?state.usbquiz:o.id==='usb'||o.id==='battery'?state.source===o.id:o.id==='target'||o.id==='interface'?state.reg:o.id==='selector'?state.selector:o.id==='reg'?state.reg:o.id==='quiz'?state.target:o.id==='vault'?state.vault:o.id==='exit'?state.target&&state.interface:false}
// Room dressing is painted into the decoded scene once. Floor edges never cross a doorway.
// EXPLORATION MODEL START
const DISTRICTS={main:{name:IS_MEMORY?'Memory Vault':IS_CONTROL?'Control Room':IS_PROCESSOR?'Processor Core':'Power Station',x:0,y:0,w:32,h:CFG.rows},store:{name:'Emergency Stores',x:32,y:0,w:28,h:14},archive:{name:'Signal Archive',x:32,y:14,w:28,h:14}};
function validMapKey(k){if(typeof k!=='string'||!/^\d{1,2},\d{1,2}$/.test(k))return false;let [x,y]=k.split(',').map(Number);return x>=0&&x<CFG.cols&&y>=0&&y<CFG.rows}
function newMap(legacy=false){return {seen:[],walked:[],show:true,legacy,initialised:false}}
function restoreMap(raw){
 if(!raw||typeof raw!=='object')return newMap(true);
 const clean=a=>Array.isArray(a)?[...new Set(a.filter(validMapKey))].slice(0,CFG.cols*CFG.rows):[];
 let seen=clean(raw.seen),walked=clean(raw.walked);seen=[...new Set([...seen,...walked])];
 return {seen,walked,show:raw.show!==false,legacy:raw.legacy===true,initialised:raw.initialised===true,...(IS_CONTROL&&Array.isArray(raw.priorRooms)?{priorRooms:raw.priorRooms.filter(id=>Object.hasOwn(CONTROL_V1_ROOMS,id))}:{})}
}
// Reveal nearby connected floor; never walk through a wall, a closed gate or disconnected chamber.
function surveyMap(start,radius,hasFloor,canTraverse){
 let [x,y]=start,seen=new Set([x+','+y]),visited=new Set([x+','+y]),queue=[[x,y,0]];
 for(let i=0;i<queue.length;i++){
  let [a,b,d]=queue[i];if(d===radius)continue;
  for(let [dx,dy]of [[0,-1],[1,0],[0,1],[-1,0]]){
   let u=a+dx,v=b+dy,k=u+','+v;if(!hasFloor(u,v))continue;seen.add(k);
   if(!visited.has(k)&&canTraverse(u,v)){visited.add(k);queue.push([u,v,d+1])}
  }
 }
 return [...seen]
}
function cornerPieces(room,hasFloor){
 let [a,b,d,e]=room.r,parts=[];
 // Four outside-diagonal cells. Never paint a door, floor or corridor.
 for(let [x,y,ix,iy,flipX,flipY]of [[a-1,b-1,1,1,false,false],[d+1,b-1,-1,1,true,false],[a-1,e+1,1,-1,false,true],[d+1,e+1,-1,-1,true,true]]){
  if(!hasFloor(x,y)&&!hasFloor(x+ix,y)&&!hasFloor(x,y+iy))parts.push({x,y,flipX,flipY,theme:room.theme})
 }
 return parts
}
// Build a wall-only adjacency graph. Multiple room borders can contribute to the
// same wall tile, forming corner, T, or four-way intersections. Doors remain excluded.
function wallConnections(rooms,hasFloor){
 const graph=new Map(),link=(x,y,u,v)=>{
  if(hasFloor(x,y)||hasFloor(u,v))return;
  let a=x+','+y,b=u+','+v;if(!graph.has(a))graph.set(a,new Set());if(!graph.has(b))graph.set(b,new Set());graph.get(a).add(b);graph.get(b).add(a)
 };
 for(let room of rooms){
  let [a,b,d,e]=room.r;
  for(let y of [b-1,e+1])for(let x=a;x<d;x++)link(x,y,x+1,y);
  for(let x of [a-1,d+1])for(let y=b;y<e;y++)link(x,y,x,y+1);
  for(let j of cornerPieces(room,hasFloor)){
   let ix=j.flipX?-1:1,iy=j.flipY?-1:1;link(j.x,j.y,j.x+ix,j.y);link(j.x,j.y,j.x,j.y+iy)
  }
 }
 return graph
}
function isWallJunction(cell,neighbors){
 let n=[...neighbors];if(n.length>2)return true;if(n.length!==2)return false;
 let [x,y]=cell.split(',').map(Number),[a,b]=n[0].split(',').map(Number),[c,d]=n[1].split(',').map(Number);
 return a+c!==2*x||b+d!==2*y
}
// EXPLORATION MODEL END
let mapRef=null,seenMap=new Set(),walkedMap=new Set(),mapTab='main';
const TRAIL_PREF='ttc-lostsignal-gold-trail-v1';
let showGoldTrail=true,landmarkListOpen=false;
try{showGoldTrail=localStorage.getItem(TRAIL_PREF)!=='0'}catch{}
function setGoldTrail(on){showGoldTrail=!!on;try{localStorage.setItem(TRAIL_PREF,on?'1':'0')}catch{}}
function landmarkDetails(which){
 const known=[];
 for(let r of CFG.rooms){
  const [a,b,c,d]=r.r;if(districtOf(a,b)!==which)continue;
  let total=0,seen=0,walked=0;
  for(let y=b;y<=d;y++)for(let x=a;x<=c;x++){let k=key(x,y);if(!floors.has(k))continue;total++;if(seenMap.has(k))seen++;if(walkedMap.has(k))walked++}
  const current=state.x>=a&&state.x<=c&&state.y>=b&&state.y<=d;
  const prior=IS_CONTROL&&state.explore.priorRooms?.includes(r.id);if(total&&(current||seen/total>=.66||prior))known.push({room:r,current,walked:walked>0,prior,fullyKnown:seen/total>=.66});
 }
 return known;
}
function districtOf(x,y){return x<32?'main':y<14?'store':'archive'}
function currentDistrict(){return districtOf(state.x,state.y)}
function oldKnown(room){
 const id=room.id,s=state;
 const facts={maintenance:s.toolkit,training:s.io,source:!!s.source,diodes:s.selector,reg:s.reg,target:s.target,interface:s.interface,vault:s.vault,scanner:s.scanner};
 if(Object.hasOwn(facts,id))return !!facts[id];
 for(const k of ['store','archive']){
  if(id===k+'Dock')return s[k+'Visited']||s[k+'Conduit'];
  if(id===k+'Workshop')return s[k+'Logic'];
  if(id===k+'Annex')return s[k+'Bot'];
  if(id===k+'Supply')return s[k+'Parts'];
  if(id===k+'Treasure'||id===k+'Reward')return s[k+'Reward'];
 }
 return false
}
function seedKnownExploration(){
 let known=new Set(),roomTiles=new Map();
 for(let r of CFG.rooms){
  if(oldKnown(r))known.add(r.id);
  for(let y=r.r[1];y<=r.r[3];y++)for(let x=r.r[0];x<=r.r[2];x++){let k=key(x,y);if(floors.has(k)){roomTiles.set(k,r.id);if(known.has(r.id))seenMap.add(k)}}
 }
 // Infer known connector geometry ONLY between two verified rooms via existing open floor.
 // This makes migrated maps useful, without fabricating a prior walk or exposing an untouched wing.
 let corridors=new Set([...floors].filter(k=>!roomTiles.has(k))),processed=new Set();
 for(let start of corridors){
  if(processed.has(start))continue;let [x,y]=start.split(',').map(Number);
  if(!walkable(x,y))continue;let q=[[x,y]],touches=new Set(),keys=[];processed.add(start);
  for(let i=0;i<q.length;i++){let [u,v]=q[i];keys.push(key(u,v));for(let [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){
   let a=u+dx,b=v+dy,k=key(a,b),room=roomTiles.get(k);if(room&&known.has(room)&&walkable(a,b))touches.add(room);
   if(corridors.has(k)&&!processed.has(k)&&walkable(a,b)){processed.add(k);q.push([a,b])}
  }}
  if(touches.size>=2)for(let k of keys)seenMap.add(k)
 }
}
function discoverExploration(){
 let m=state.explore;if(!m)return;
 if(mapRef!==m){
  mapRef=m;seenMap=new Set(m.seen.filter(k=>floors.has(k)));walkedMap=new Set(m.walked.filter(k=>floors.has(k)));
  // A migrated save has no exact historical tile trail. Existing checked rooms can be marked known, not walked.
  if(m.legacy&&!m.initialised)seedKnownExploration();
  m.initialised=true;
 }
 let p=key(state.x,state.y),oldSeen=seenMap.size,oldWalked=walkedMap.size;
 if(floors.has(p)){
  walkedMap.add(p);
  let radius=hasGear('storeReward')?6:hasGear('vault')?5:3;
  for(let k of surveyMap([state.x,state.y],radius,(x,y)=>floors.has(key(x,y)),walkable))seenMap.add(k)
 }
 // Preserve arrays only when changed; no redundant conversion on every refresh.
 if(m.seen.length!==seenMap.size||m.walked.length!==walkedMap.size||oldSeen!==seenMap.size||oldWalked!==walkedMap.size){m.seen=[...seenMap];m.walked=[...walkedMap]}
}
function mapCount(which){let n=0;for(let k of seenMap){let [x,y]=k.split(',').map(Number);if(districtOf(x,y)===which)n++}return n}
// MAP LABEL MODEL START
function mapRoomName(room,processor){
 const power={maintenance:'MAINT',training:'I/O LAB',source:'SOURCE',diodes:'PROTECT',reg:'U3 REG',target:'MAIN U2',interface:'USB U5',vault:'LAMP',scanner:'SCAN'};
 const code={maintenance:'DEPOT',training:'CODE',source:'WORKBENCH',diodes:'USB/SWD',reg:'FLASH',target:'CORTEX-M4',interface:'RAM',vault:'LAMP',scanner:'SCAN'};
 const wing={storeDock:'STORES',storeWorkshop:'FUSE',storeAnnex:'TUNNEL',storeTreasure:'SECURE',storeSupply:'SPARES',storeReward:'FLOODLIGHT',archiveDock:'ARCHIVE',archiveWorkshop:'PATTERN',archiveAnnex:'RELAY',archiveTreasure:'SIGNAL',archiveSupply:'DATA',archiveReward:'REPAIR',finale:'TRANSFER',finalAirlock:'SEND'};
 if(room.label==='RETRO WORKSHOP')return 'RETRO';
 if(room.label==='PIXEL LOUNGE')return 'PIXEL';
 return room.short||(processor?code:power)[room.id]||wing[room.id]||room.label.split(' ')[0];
}
function labelIntersects(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function mapLabelPlan(known,b,tile,ox,oy,measure,player,portals,isSeen,processor){
 const labels=[],blocked=[...portals];
 if(player)blocked.push({x:player.x-7,y:player.y-7,w:14,h:14});
 for(const entry of known){
  if(!entry.fullyKnown)continue;
  const room=entry.room,[a,c,d,e]=room.r,txt=mapRoomName(room,processor);
  const left=ox+(a-b.x)*tile,top=oy+(c-b.y)*tile,right=ox+(d+1-b.x)*tile,bottom=oy+(e+1-b.y)*tile;
  const w=Math.ceil(measure(txt))+6,h=14,mx=(left+right)/2,my=(top+bottom)/2;
  if(w>right-left-2||h>bottom-top-2)continue;
  const points=[[mx,my]];
  for(let u=a;u<=d;u++)for(let v=c;v<=e;v++)points.push([ox+(u+.5-b.x)*tile,oy+(v+.5-b.y)*tile]);
  points.sort((p,q)=>(p[0]-mx)**2+(p[1]-my)**2-((q[0]-mx)**2+(q[1]-my)**2));
  for(const [x,y] of points){
   const box={x:x-w/2,y:y-h/2,w,h};
   if(box.x<left+1||box.x+w>right-1||box.y<top+1||box.y+h>bottom-1||blocked.some(z=>labelIntersects(box,z)))continue;
   let visible=true;
   const x1=Math.floor((box.x-ox)/tile)+b.x,x2=Math.floor((box.x+w-.01-ox)/tile)+b.x,y1=Math.floor((box.y-oy)/tile)+b.y,y2=Math.floor((box.y+h-.01-oy)/tile)+b.y;
   for(let u=x1;u<=x2;u++)for(let v=y1;v<=y2;v++)if(!isSeen(u,v))visible=false;
   if(!visible)continue;
   labels.push({id:room.id,text:txt,x,y,box,current:entry.current});
   blocked.push(box);break;
  }
 }
 return labels;
}
// MAP LABEL MODEL END
function drawExploration(canvas,which,mini=false){
 if(!canvas||!canvas.getContext)return;
 let b=DISTRICTS[which],w=canvas.width,h=canvas.height,g=canvas.getContext('2d');
 g.imageSmoothingEnabled=false;g.fillStyle='#06090e';g.fillRect(0,0,w,h);
 let tile=Math.max(1,Math.floor(Math.min((w-8)/b.w,(h-8)/b.h))),ox=Math.floor((w-b.w*tile)/2),oy=Math.floor((h-b.h*tile)/2);
 for(let k of seenMap){let [x,y]=k.split(',').map(Number);if(x<b.x||x>=b.x+b.w||y<b.y||y>=b.y+b.h||!floors.has(k))continue;
  let xx=ox+(x-b.x)*tile,yy=oy+(y-b.y)*tile;
  g.fillStyle=walkedMap.has(k)?'#73b8b2':'#2d4851';g.fillRect(xx,yy,tile, tile);
  if(!mini&&tile>=5){g.fillStyle=walkedMap.has(k)?'#94d2c7':'#36535a';g.fillRect(xx+1,yy+1,tile-1,tile-1)}
 }
 const portals=objects.filter(o=>o.portal&&seenMap.has(key(o.x,o.y))&&districtOf(o.x,o.y)===which).map(o=>({x:ox+(o.x-b.x)*tile,y:oy+(o.y-b.y)*tile,w:tile,h:tile}));
 const player=currentDistrict()===which?{x:ox+(state.x-b.x)*tile+tile/2,y:oy+(state.y-b.y)*tile+tile/2}:null;
 const names=[];
 if(!mini&&tile>=6){
  g.font='bold 11px monospace';g.textAlign='center';g.textBaseline='middle';
  for(const label of mapLabelPlan(landmarkDetails(which),b,tile,ox,oy,t=>g.measureText(t).width,player,portals,(x,y)=>seenMap.has(key(x,y)),IS_PROCESSOR)){
   const {box,x,y,text,current}=label;
   g.fillStyle=current?'#493923':'#102a30';g.fillRect(box.x,box.y,box.w,box.h);
   g.fillStyle=current?'#ffe47a':'#d4f4de';g.fillText(text,x,y);names.push(text);
  }
 }
 for(const p of portals){g.fillStyle='#80d7ea';g.fillRect(p.x,p.y,p.w,p.h)}
 if(player){
  let {x,y}=player;g.fillStyle='#0a1420';g.beginPath();g.arc(x,y,mini?4:6,0,Math.PI*2);g.fill();
  g.fillStyle='#ffe47a';g.beginPath();g.arc(x,y,mini?2.5:4,0,Math.PI*2);g.fill();
 }
 if(!mini)canvas.setAttribute('aria-label','Exploration map showing '+mapCount(which)+' discovered tiles'+(names.length?'. Visible map labels: '+names.join(', '):''));
}
let mapCorner=0;
function placeMiniMap(px,py){
 let el=$('map-button');if(!el)return;
 let scale=innerWidth>=820&&innerHeight>=600?2:1,mw=(innerWidth<=360?84:104)/scale,mh=(state.explore.show?99:50)/scale,pad=7/scale;
 let corners=[{x:vw-mw-pad,y:vh-mh-pad,right:true,bottom:true},{x:vw-mw-pad,y:pad,right:true,bottom:false},{x:pad,y:vh-mh-pad,right:false,bottom:true},{x:pad,y:pad,right:false,bottom:false}];
 let hero={x:px*S+16-cx,y:py*S+16-cy,w:56,h:56};
 let o=guideTarget,interest=[hero];
 if(o){
  // Keep the mini-map away from the active equipment and its floating label.
  let x=(o.x+o.w/2)*S-cx,y=o.y*S-cy-8;
  if(x>=0&&x<=vw&&y>=0&&y<=vh)interest.push({x,y:y+o.h*S/2,w:Math.max(160,o.w*S+20),h:o.h*S+48});
 }
 let overlap=(a,r)=>Math.max(0,Math.min(a.x+mw,r.x+r.w/2)-Math.max(a.x,r.x-r.w/2))*Math.max(0,Math.min(a.y+mh,r.y+r.h/2)-Math.max(a.y,r.y-r.h/2));
 let scores=corners.map(a=>interest.reduce((n,r,i)=>n+overlap(a,r)*(i?1:3),0));
 if(scores[mapCorner]>0){let best=Math.min(...scores);mapCorner=scores.indexOf(best)}
 let q=corners[mapCorner];if(el.dataset.corner===String(mapCorner))return;
 el.dataset.corner=String(mapCorner);el.style.right=q.right?'7px':'auto';el.style.left=q.right?'auto':'7px';el.style.bottom=q.bottom?'7px':'auto';el.style.top=q.bottom?'auto':'7px'
}
function refreshMiniMap(){
 let b=$('map-button'),cv=$('minimap');if(!b||!cv)return;
 cv.hidden=!state.explore.show;b.classList.toggle('collapsed-map',!state.explore.show);
 b.title='Open exploration map';b.setAttribute('aria-label','Open exploration map · '+mapCount(currentDistrict())+' discovered tiles');
 if(state.explore.show)drawExploration(cv,currentDistrict(),true)
}
function openExploration(){
 mapTab=currentDistrict();openPanel('exploration','EXPLORATION MAP');paintMap()
}
function paintMap(){
 let c=$('content');c.replaceChildren();let tabs=elem('div',undefined,'map-tabs');
 for(let [id,d]of Object.entries(DISTRICTS)){
  let b=button(d.name,()=>{mapTab=id;paintMap()});b.disabled=id!==currentDistrict()&&!mapCount(id);b.setAttribute('aria-pressed',String(id===mapTab));tabs.append(b)
 }
 let chart=elem('canvas');chart.width=320;chart.height=mapTab==='main'?(IS_MEMORY?600:IS_CONTROL?616:320):178;chart.className='big-map';chart.setAttribute('role','img');chart.setAttribute('aria-label','Exploration map showing '+mapCount(mapTab)+' discovered tiles');drawExploration(chart,mapTab);
 let legend=elem('div',undefined,'map-legend');for(let [cl,txt] of [['me','You'],['walked','Walked'],['seen','Discovered'],['unknown','Unknown'],['portal','Passage']]){let line=elem('span',undefined,'map-legend-item');line.append(elem('i',undefined,cl),elem('span',txt));legend.append(line)}
 let toggle=button(state.explore.show?'Hide mini-map':'Show mini-map',()=>{state.explore.show=!state.explore.show;save();refreshMiniMap();paintMap()});
 let aid=button(showGoldTrail?'Hide gold trail':'Show gold trail',()=>{setGoldTrail(!showGoldTrail);paintMap();$('content').querySelector('.map-tools button:last-child')?.focus({preventScroll:true})});
 aid.setAttribute('aria-pressed',String(showGoldTrail));
 const details=elem('details',undefined,'map-landmarks');details.open=landmarkListOpen;details.ontoggle=()=>{landmarkListOpen=details.open};
 const known=landmarkDetails(mapTab);
 details.append(elem('summary','Known landmarks · '+known.length));
 const list=elem('ul',undefined,'map-landmark-list');
 for(const item of known){const row=elem('li');row.append(elem('span',item.room.label),elem('small',item.current?'YOU ARE HERE':item.walked?'Visited':item.prior&&!item.fullyKnown?'Previously visited':'Discovered'));list.append(row)}
 if(!known.length)details.append(elem('p','Explore further to recognise room landmarks.','faint'));else details.append(list);
 const tools=elem('div',undefined,'map-tools');tools.append(toggle,aid);
 c.append(elem('p','You are in '+roomAt(state)+'.','map-current'),tabs,chart,legend,details,tools,elem('p','Black areas are unexplored. Room names match the known landmarks below the map. You can explore without the gold trail; Guide is always available.','faint'));
 if(IS_CONTROL&&state.explore.priorRooms?.length)c.append(elem('p','The Control Room was expanded. Previously discovered room names are retained; explore the new floor to reveal it. Wing maps and all repairs are unchanged.','faint'));
 if(state.explore.legacy)c.append(elem('p','Your older save includes known completed rooms. The actual walking trail is recorded from this update onward.','faint'))
}
// Art-only perimeter: follow the existing walkable-floor boundary, including
// the corridor cells, instead of interpreting every solid tile as 32px of metal.
// All rectangles are on the non-floor side. The floor adjacency is authoritative.
const WALL_THICKNESS=10;
function thinWallPlan(width,height,offset,hasFloor,t=WALL_THICKNESS){
 const rects=[];
 function push(x,y,w,h,ownerY){let a=Math.max(0,x),b=Math.max(0,y),d=Math.min(width*S,x+w),e=Math.min(height*S,y+h);if(d>a&&e>b)rects.push({x:a,y:b,w:d-a,h:e-b,ownerY})}
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  let u=x+offset;if(!hasFloor(u,y))continue;
  let X=x*S,Y=y*S,left=!hasFloor(u-1,y),right=!hasFloor(u+1,y),top=!hasFloor(u,y-1),bottom=!hasFloor(u,y+1);
  if(left)push(X-t,Y,t,S,y);if(right)push(X+S,Y,t,S,y);if(top)push(X,Y-t,S,t,y);if(bottom)push(X,Y+S,S,t,y);
  // Fill exposed outside corners. Concave corners naturally meet where
  // the two wall strips overlap. Diagonal floor contact is never painted.
  if(left&&top&&!hasFloor(u-1,y-1))push(X-t,Y-t,t,t,y);
  if(right&&top&&!hasFloor(u+1,y-1))push(X+S,Y-t,t,t,y);
  if(left&&bottom&&!hasFloor(u-1,y+1))push(X-t,Y+S,t,t,y);
  if(right&&bottom&&!hasFloor(u+1,y+1))push(X+S,Y+S,t,t,y);
 }return rects
}
function wallPalette(chapter,wing){
 // shadow, face, single edge highlight; understated and distinct per district.
 if(wing==='store')return ['#10151c','#51433a','#a08362'];
 if(wing==='archive')return ['#101724','#3c4259','#8296b2'];
 return [['#111a22','#425260','#9aaab0'],['#111923','#344b55','#87a39e'],['#0e1a22','#344b50','#86a6ac'],['#11121f','#46415a','#a39ab8']][chapter-1]
}
function drawJoinedCorners(c,rooms,k){
 c.save();c.setTransform(1,0,0,1,0,0);
 let width=c.canvas.width/S,height=c.canvas.height/S,offset=k?32:0,has=(x,y)=>floors.has(key(x,y));
 // The old baked wall art is removed only from non-floor cells. This makes
 // the dark volume outside the rooms unambiguously inaccessible.
 c.fillStyle='#09121b';for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(!has(x+offset,y))c.fillRect(x*S,y*S,S,S);
 for(let [t,i]of [[WALL_THICKNESS,0],[8,1],[2,2]]){
  let plan=thinWallPlan(width,height,offset,has,t);
  for(let r of plan){let wing=k?(r.ownerY<14?'store':'archive'):null;c.fillStyle=wallPalette(chapterNo,wing)[i];c.fillRect(r.x,r.y,r.w,r.h)}
 }
 c.restore()
}

// PROCESSOR SCENE SKIN: original pixel-art functional silicon landscape.
// Decorative traces and rooms are a fictional learning space, never PCB/net/die geometry.
const siliconPalette=[
 ['#162c38','#274855','#397287','#72c3d4'], // service work cells
 ['#222239','#3b335e','#6e5797','#cf9bea'], // code
 ['#142b39','#284651','#346a7a','#79d5d8'], // data link
 ['#172541','#2a3865','#4b609e','#93baff'], // flash/RAM
 ['#153537','#29544d','#398579','#87edbf'], // core
 ['#3a2c29','#59433a','#ad7753','#ffc77f'], // cache stores
 ['#1c1b36','#362e56','#7863a3','#c8aaff']  // signal archive
];
function processorDeck(k){
 const offset=k?32:0,cols=k?28:32,rows=k?28:36,id='processor:deck:'+(k?'dungeon':'main');
 return stamp(id,cols*S,rows*S,({c,p,plate,cut,oval,pool})=>{
  p(0,0,cols*S,rows*S,'#071019');c.save();c.translate(-offset*S,0);
  let roomByTile=new Map(),district=CFG.rooms.filter(r=>(r.r[0]>=32)===!!k);
  for(let r of district){let [a,b,d,e]=r.r;for(let y=b;y<=e;y++)for(let x=a;x<=d;x++)roomByTile.set(key(x,y),r)}
  // Calm, matte silicon substrate. The room-scale panel layout replaces
  // repetitive per-tile cells; contrast is reserved for meaningful equipment.
  for(let cell of floors){
   let [u,v]=cell.split(',').map(Number);if((u>=32)!==!!k)continue;
   let x=u*S,y=v*S,r=roomByTile.get(cell),theme=r?.theme??(k?(v<14?5:6):2),[base,mid,line,light]=siliconPalette[theme];
   p(x,y,32,32,base);
   if(r){
    let [a,b]=r.r,ix=u-a,iy=v-b;
    // Broad 3x3 tile panels; no repeated dots, stipples or tiny cell arrays.
    if((Math.floor(ix/3)+Math.floor(iy/3))%2)p(x,y,32,32,'#ffffff03');
    if(ix>0&&ix%3===0)p(x,y,1,32,'#050d1728');
    if(iy>0&&iy%3===0)p(x,y,32,1,'#050d1728');
   }else{
    // A continuous recessed data bus, visually quieter than active objects.
    const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
    for(let [dx,dy] of dirs)if(floors.has(key(u+dx,v+dy))){
     if(dx){let lx=dx<0?0:16,w=dx<0?17:16;p(x+lx,y+10,w,12,'#0b222e');for(let j of [12,20])p(x+lx,y+j,w,1,'#346477');p(x+lx,y+16,w,1,'#549b9b')}
     else{let ly=dy<0?0:16,ht=dy<0?17:16;p(x+10,y+ly,12,ht,'#0b222e');for(let j of [12,20])p(x+j,y+ly,1,ht,'#346477');p(x+16,y+ly,1,ht,'#549b9b')}
    }
   }
  }
  // Whole-room lithographic motifs give locations a visually different shape.
  for(let r of district){let [a,b,d,e]=r.r,x=a*S,y=b*S,w=(d-a+1)*S,h=(e-b+1)*S,[base,mid,line,light]=siliconPalette[r.theme],role=r.id;
   // Theme-specific motifs remain on the floor; wall silhouette is shared.
   if(role==='finale'||role==='finalAirlock'){
    let xx=x+w/2,yy=y+h/2;
    for(let i of [-1,1]){p(xx+i*22-2,y+12,4,h-24,'#467d83');p(xx+i*22-1,y+12,1,h-24,'#89dbc7')}
    plate(xx-18,yy-13,36,26,3,light,mid,'#10242d');p(xx-10,yy-3,20,6,base);
   }
   if(role==='diodes'){
    // Wide gold/cyan lanes and plated vias, distinctive USB-to-SWD exchange gallery.
    let yy=y+Math.floor(h/2)-18;
    for(let i=0;i<4;i++){let q=yy+i*12;p(x+12,q,w-24,5,'#0b1c29');p(x+12,q+1,w-24,2,i%2?'#67c6d7':'#bc9a52');for(let ex of [x+12,x+w-18]){oval(ex,q+2,5,4,'#152b38');oval(ex,q+2,3,2,i%2?'#8fe7ea':'#efc786')}}
   }
   if(role==='target'){
    // A large schematic ALU floor medallion, entirely walkable.
    let xx=x+w/2-31,yy=y+h/2-24;plate(xx,yy,62,48,4,light,mid,'#10232a');p(xx+9,yy+9,44,28,base);
    for(let i=0;i<7;i++){p(xx+5+i*8,yy+3,3,6,'#c9a86a');p(xx+5+i*8,yy+39,3,6,'#c9a86a')}
    p(xx+18,yy+17,26,3,light);p(xx+28,yy+11,4,18,light);p(xx+40,yy+25,5,5,light);
   }
   if(role==='source'||role==='training'){
    let xx=x+w/2,yy=y+h/2;
    for(let a of [-1,1]){p(xx+a*25-2,yy-18,4,36,line);p(xx+a*25-2-(a===1?10:0),yy-20,14,4,line);p(xx+a*25-2-(a===1?10:0),yy+16,14,4,line)}
    for(let i=0;i<3;i++)p(xx-10,yy-10+i*9,20-i*4,3,line)
   }
   if(role==='reg'||role==='interface'){
     // Long parallel integrated sectors. These are surface markers, not blockers.
     for(let i=0;i<3;i++){let xx=x+22+i*14,yy=y+Math.floor(h/2)-12;p(xx,yy,9,24,base);p(xx+1,yy+1,7,22,line);for(let j=0;j<4;j++)p(xx+3,yy+3+j*5,3,3,light)}
   }
   for(let [xx,yy] of [[x+14,y+14],[x+w-14,y+h-14]])pool(xx,yy,48,light+'22')
  }
  c.restore();drawJoinedCorners(c,CFG.rooms,k)
 })
}
// Original 64px sprites with substrate/contact bases and functional silhouettes,
// rather than the old station's boxes. Preserve a single tile and foot scale.
function processorMachine(o,on){
 const role=o.id||o.sprite,part=o.sprite,active=on?'#8effe3':'#557d91',hue=siliconPalette[o.theme]?.[3]||'#9acbda';
 return stamp('proc-machine:'+role+':'+part+':'+on+':'+o.theme,64,64,({p,plate,cut,oval,pool})=>{
  const shadow='#08131e',gold='#d2a765',edge='#9bbec7',screen='#102830',metal='#355464';
  function substrate(){plate(3,34,58,27,4,edge,'#254555','#0c2331');p(7,39,50,15,'#17353b');p(6,57,52,2,'#3c7a83');for(let i=0;i<6;i++){let x=8+i*8;p(x,58,5,2,gold);p(x,36,5,2,gold)}}
  function chip(x,y,w,h,fill='#274351'){plate(x,y,w,h,3,edge,fill,shadow);for(let j=0;j<Math.floor((w-6)/6);j++){p(x+4+j*6,y-3,3,4,gold);p(x+4+j*6,y+h-1,3,4,gold)}for(let j=0;j<Math.floor((h-6)/6);j++){p(x-3,y+4+j*6,4,3,gold);p(x+w-1,y+4+j*6,4,3,gold)}}
  function block(x,y,w,h,col){plate(x,y,w,h,2,'#b3d9dd',col,'#122337')}
  substrate();
  if(role==='toolkit'){
   // A bench-mounted micro-probe kit rather than a station toolbox.
   plate(9,19,46,37,3,'#f0be8b','#815a48','#362f35');p(13,23,38,23,'#162b35');
   for(let i=0;i<4;i++){let x=16+i*6;p(x,25,2,15,'#e8e4c7');p(x-1,37,4,5,i%2?'#e7a45f':'#6de3e5')}
   p(41,24,4,17,'#b8d1da');p(38,27,10,3,'#b8d1da');p(14,47,36,3,active);
  }else if(role==='target'){
   // Large raised silicon die: logic units, buses, and central core.
   chip(9,12,46,42,'#275b50');plate(15,17,34,29,2,'#aff5c7','#27514b','#102f2b');
   block(19,20,14,9,'#4b937e');block(35,20,10,9,'#396c77');block(19,32,10,10,'#316d7a');block(31,32,14,10,'#579674');
   for(let j=0;j<4;j++){p(17+j*8,30,6,1,active);p(30,22+j*5,1,4,active)}pool(32,29,24,on?'#7cffbc44':'#3a9f9b18');
  }else if(role==='interface'||role==='reg'||role==='network_rack'||part==='network_rack'){
   // Flash/RAM banks stand as integrated packages with exposed bonding pins.
   for(let i=0;i<3;i++){let x=7+i*18;chip(x,9+i%2*4,14,39,i===1?'#30456a':'#263e5c');p(x+3,14+i%2*4,8,26,'#121e37');for(let j=0;j<5;j++){p(x+4,17+i%2*4+j*4,6,2,(j+i)%3===0?active:'#49688b')}p(x+3,45+i%2*4,8,2,hue)}
   if(role==='reg')for(let i=0;i<4;i++)p(14+i*12,52,4,2,on?active:'#53617b')
  }else if(role==='selector'||role==='rail'||role==='bridge'||role.endsWith('Conduit')){
   // Optical/data bridge: exposed parallel conductors and a small raised switching chip.
   for(let j=0;j<4;j++){let y=29+j*6;p(5,y,54,4,'#0a1b29');p(6,y+1,52,1,j%2?active:gold)}
   chip(19,13,26,31,'#354951');plate(23,17,18,17,2,edge,'#17454c',shadow);
   for(let j=0;j<3;j++){p(25,20+j*4,13,2,on?active:hue)}pool(33,26,14,on?'#77ffe744':'#62c6e51c');
  }else if(role==='vault'||role==='scanner'||role.endsWith('Reward')||part==='orange_crate'){
   // Vertical memory crystal/decoder on a socket, visually distinct from a crate.
   plate(9,26,46,30,5,edge,'#34455e','#122735');p(14,31,36,18,'#142133');
   for(let i=0;i<3;i++){let x=15+i*12;plate(x,13,10,32,2,'#c3dbff',i===1?'#728be0':'#475b9d','#13233f');p(x+2,17,6,18,hue);p(x+3,21,3,9,on?active:'#9e9ce1');p(x+1,43,8,3,gold)}
   pool(32,25,27,on?'#80ffe13b':'#9a83fc25')
  }else if(part==='oscilloscope'||part==='motor_driver'){
   chip(12,15,40,34,'#2b4e58');p(19,19,26,20,screen);
   for(let i=0;i<6;i++)p(20+i*4,20,1,18,'#244b50');
   for(let i=0;i<24;i++)p(20+i,29+Math.round(Math.sin(i*.65)*5),1,2,active);
  }else {
   // Slanted editor screen recessed in a chip socket; event/code colored shapes.
   plate(10,17,44,31,4,edge,'#304b65','#142c3b');cut(13,11,38,31,3,shadow);plate(15,13,34,26,2,'#acc9de',screen,'#132535');
   if(role==='io'||role==='usb'||role==='battery'){
    for(let [x,y,w,col]of [[18,18,17,'#7a8cce'],[21,22,22,'#e18c86'],[18,27,16,'#af80d9'],[21,31,22,'#6fcbd2']]){p(x,y,w,3,col);p(x+3,y+3,5,1,col)}
   }else{for(let i=0;i<4;i++){p(19,18+i*5,3,2,active);p(25,18+i*5,14-i%3*3,2,hue)}}
   for(let j=0;j<5;j++){p(18+j*6,46,4,4,'#152631');p(19+j*6,46,2,1,active)}
   p(16,52,32,2,gold);if(on)pool(32,27,22,'#72fbe52e');
  }
 })
}
// Thin doorway aligned across the passage, with no full-tile metal slab.
// Frame and lock remain obvious; the gate's walkability is unchanged.
function compactGate(g){
 const open=gateOpen(g.id),[a,b]=g.cells[0],vertical=g.cells[1][0]===a,wing=a>=32?(b<14?'store':'archive'):null,skin=wallPalette(chapterNo,wing);
 const gate=stamp('compact-gate:'+chapterNo+':'+wing+':'+open,32,64,({p})=>{
  if(open){
   p(15,0,2,64,'#334d51');p(16,4,1,56,'#89a79d');
  }else{
   p(11,0,10,64,skin[0]);p(12,0,8,64,skin[1]);p(12,2,2,60,skin[2]);
   for(let y=5;y<60;y+=12)p(15,y,4,4,'#c09162');
  }
  for(let y of [0,55]){
   p(10,y,12,9,skin[0]);p(11,y+1,10,7,skin[1]);p(13,y+3,6,3,open?'#7cf3d0':'#f0aa67')
  }
 });
 ctx.save();ctx.translate(a*S,b*S);if(!vertical)ctx.transform(0,1,1,0,0,0);ctx.drawImage(gate,0,0);
 if(open){for(let y of [4,59])glow(16,y,12,mint,.32)}ctx.restore();
 if(!open){
  let x=a*S+(vertical?16:32),y=b*S+(vertical?32:16);
  box(x-9,y-9,18,18,ink);box(x-4,y-6,8,7,'#ffae5d');box(x-2,y-4,4,4,ink);
  box(x-6,y-1,12,8,'#ff7446');box(x-1,y+1,2,4,ink);glow(x,y,16,'#ff673c',.36)
 }
}
function processorGate(g){return compactGate(g)}


// WING LANDMARKS START
// Authored floor markings, not new obstacles, gates or simulated PCB nets.
// The warehouse and archive retain their exact traversable maps and save IDs.
const WING_LANDMARKS={
 storeDock:'loading',storeWorkshop:'bench',storeAnnex:'service',storeTreasure:'secure',storeSupply:'inventory',storeReward:'lamp',
 archiveDock:'data-entry',archiveWorkshop:'pattern',archiveAnnex:'relay',archiveTreasure:'records',archiveSupply:'workbench',archiveReward:'remote'
};
function wingLandmark(r,{c,p,plate,oval,pool}){
 const kind=WING_LANDMARKS[r.id];if(!kind)return;
 const [a,b,d,e]=r.r,x=a*S,y=b*S,w=(d-a+1)*S,h=(e-b+1)*S,m=x+w/2,n=y+h/2;
 const stores=r.id.startsWith('store'),base=stores?'#362c29':'#1c273c',line=stores?'#856c4c':'#426b8e',light=stores?'#c1a774':'#83b6c6',dark=stores?'#251f20':'#121d30';
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 // A different surface construction, not a colour overlay on the same tile art.
 p(x,y,w,h,base);
 if(stores){
  // Large steel panels with a single seam; leave the walking surface visually quiet.
  for(let u=x+64;u<x+w;u+=64)p(u,y,1,h,'#2b2423');
  for(let v=y+64;v<y+h;v+=64)p(x,v,w,1,'#544234');
  p(x+5,y+5,w-10,2,line);p(x+5,y+h-7,w-10,2,line);
 }else{
  // Raised-looking data-centre floor, continuous perimeter cable channels.
  p(x+7,y+8,w-14,h-16,'#22334a');
  for(let u=x+48;u<x+w-8;u+=48)p(u,y+9,1,h-18,'#2b4156');
  p(x+8,y+9,4,h-18,dark);p(x+w-12,y+9,4,h-18,dark);
  p(x+9,y+9,1,h-18,line);p(x+w-10,y+9,1,h-18,line);
 }
 const corner=(xx,yy,dx,dy)=>{p(xx+(dx<0?-16:0),yy,16,2,light);p(xx,yy+(dy<0?-16:0),2,16,light)};
 const boundary=(xx,yy,ww,hh)=>{for(let [u,v,dx,dy]of [[xx,yy,1,1],[xx+ww,yy,-1,1],[xx,yy+hh,1,-1],[xx+ww,yy+hh,-1,-1]])corner(u,v,dx,dy)};
 const stripe=(xx,yy,len)=>{p(xx,yy,len,7,dark);for(let u=0;u<len-8;u+=12)for(let i=0;i<5;i++)p(xx+u+i,yy+1+i,6,1,line)};
 if(kind==='loading'||kind==='inventory'){
  // Painted pallet bays and numbered stock positions, clearly floor graphics.
  const yy=y+h-49;for(let u=x+22,i=1;u<x+w-42;u+=51,i++){
   boundary(u,yy,34,25);c.fillStyle=light;c.font='bold 9px monospace';c.textAlign='center';c.fillText('0'+i,u+17,yy+17);
  }stripe(x+16,y+21,w-32);
 }else if(kind==='bench'){
  // Welding/repair zone markings and a wide floor mat under the workbench.
  p(x+18,y+24,w-36,53,dark);boundary(x+20,y+26,w-42,49);
  stripe(x+16,y+h-28,w-32);
 }else if(kind==='service'){
  // Recessed service track; no active vent stripes (not a hazard).
  p(x+14,n-15,w-28,30,dark);p(x+14,n-13,w-28,2,line);p(x+14,n+11,w-28,2,line);
  for(let u=x+22;u<x+w-20;u+=16)p(u,n-9,3,18,'#463c36');
 }else if(kind==='secure'||kind==='lamp'){
  // A docking circle with four mounting marks; unlike the square loading bays.
  oval(m,n,47,28,line);oval(m,n,44,25,dark);oval(m,n,40,22,base);
  for(let u of [-1,1]){p(m+u*51-3,n-3,6,6,light);p(m-3,n+u*32-3,6,6,light)}
 }else if(kind==='data-entry'||kind==='records'){
  // Long data aisles with branch traces, not literal micro:bit wiring.
  for(let u of [x+32,x+w-32]){p(u-4,y+22,8,h-44,dark);p(u-2,y+22,1,h-44,line);p(u+2,y+22,1,h-44,light);
   for(let v=y+38;v<y+h-20;v+=36){let left=u<m;p(left?u:u-22,v,23,2,line);oval(left?u+22:u-22,v,3,3,line)}
  }
 }else if(kind==='pattern'||kind==='workbench'){
  // Optical inspection pad: square outlines and a four-corner registration mark.
  p(m-37,n-27,74,54,dark);boundary(m-35,n-25,70,50);
  p(m-1,n-13,2,26,line);p(m-13,n-1,26,2,line);for(let u of [-1,1])p(m+u*21-2,n-2,4,4,light);
 }else if(kind==='relay'){
  // A network hub with three visible spokes. These are decorative floor signs.
  oval(m,n,28,22,line);oval(m,n,25,19,dark);oval(m,n,12,9,line);
  for(let u of [-1,1]){p(m+u*28-(u<0?48:0),n-2,48,4,line);p(m+u*76-3,n-3,6,6,light)}
  p(m-2,y+18,4,n-y-40,line);p(m-3,y+18,6,6,light);
 }else if(kind==='remote'){
  // Remote-repair docking plate: a square socket with a large diamond symbol.
  p(m-35,n-29,70,58,dark);boundary(m-33,n-27,66,54);
  for(let i=-15;i<=15;i++){let half=15-Math.abs(i);p(m-half,n+i,2*half+1,1,line)}
  oval(m,n,5,5,light);
 }
 // Large, soft light pools add atmosphere without dense spots or animated flicker.
 for(let u of [x+20,x+w-20])pool(u,y+13,60,stores?'#dbaf6a23':'#75b8e228');
 c.restore();
}
// WING LANDMARKS END
function wingDeck(){
 return stamp('authored-wing-deck',28*S,28*S,helpers=>{
  const {c,p}=helpers;p(0,0,28*S,28*S,'#09121b');c.save();c.translate(-32*S,0);
  for(let cell of floors){let [u,v]=cell.split(',').map(Number);if(u<32)continue;
   const x=u*S,y=v*S,store=v<14;p(x,y,S,S,store?'#362c29':'#1c273c');
   // Corridor strip follows the actual floor, never turns through a wall.
   for(let [dx,dy]of [[-1,0],[1,0],[0,-1],[0,1]])if(floors.has(key(u+dx,v+dy))){
    let X=x+(dx<0?0:dx>0?16:13),Y=y+(dy<0?0:dy>0?16:13);
    p(X,Y,dx?16:6,dy?16:6,store?'#594b39':'#304d66');
   }
  }
  for(let r of CFG.rooms)if(r.r[0]>=32)wingLandmark(r,helpers);
  c.restore();drawJoinedCorners(c,CFG.rooms,true);
 });
}

function deck(k){
 if(k)return wingDeck();
 if(IS_MEMORY&&!k)return memoryDeck();
 if(IS_CONTROL&&!k)return controlDeck();
 if(IS_PROCESSOR)return processorDeck(k);
 const name=k?'dungeon-background':'background',image=img[name],offset=k?32:0;
 return stamp('deck:'+name,image.naturalWidth,k?image.naturalHeight:36*S,({c,p,cut,plate,pool,oval})=>{
  c.drawImage(image,0,0);c.translate(-offset*S,0);
  if(!k){
   p(0,25*S,32*S,11*S,'#09121b');
   // New continuation of the original metal workbench floor. Keep broad, quiet panels.
   for(let cell of floors){let [u,v]=cell.split(',').map(Number);if(u>=32||v<24)continue;let x=u*S,y=v*S;
    p(x,y,32,32,'#263846');p(x,y,32,1,'#3c5260');p(x,y,1,32,'#324855');
    if((Math.floor(u/3)+Math.floor(v/3))%2)p(x+1,y+1,31,31,'#ffffff04');
    if(v<26){p(x+10,y,12,32,'#182b34');p(x+14,y,4,32,'#6f876d')}
   }
  }
  const stripe=(x,y,n,col)=>{for(let i=0;i<n;i++)for(let j=0;j<5;j++)p(x+8*i+j,y+4-j,4,1,col)};
  for(let r of CFG.rooms){
   let [a,b,d,e]=r.r;if((a>=32)!==!!k)continue;
   let x=a*S,y=b*S,w=(d-a+1)*S,h=(e-b+1)*S,mid=x+w/2,
    color=colors[r.theme],store=r.theme===5,archive=r.theme===6,active=r.id;
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
   p(x,y,w,h,archive?'#06112842':store?'#251c1c35':'#0a21303b');
   // Inset panels and contact darkening under each bulkhead.
   for(let i=0;i<3;i++){p(x+i,y+i,w-2*i,1,'#030d1e36');p(x+i,y,1,h,'#05132118');p(x+w-1-i,y,1,h,'#04102127');p(x,y+h-1-i,w,1,'#05122224')}
   for(let u=a;u<=d;u++)for(let v=b;v<=e;v++){
    let tx=u*S,ty=v*S;
    if((u*7+v*13)%11===2){p(tx+4,ty+4,24,24,'#060e1a33');for(let j=0;j<5;j++){p(tx+7,ty+7+4*j,18,2,'#0814218f');p(tx+7,ty+9+4*j,18,1,'#daffff1c')}}
   }
   // The supply bay has a painted charging pad, regulator a turbine stencil, archive a fibre channel.
   if(active==='finale'||active==='finalAirlock'){let xx=mid,yy=y+h/2;for(let i of [-1,1]){p(xx+i*18-2,y+10,4,h-20,'#17303b');p(xx+i*18-1,y+10,2,h-20,'#647e6d')}plate(xx-15,yy-11,30,22,2,silver,steel,deep);p(xx-8,yy-2,16,4,'#b6bc90')}
   if(active==='source'||active==='reg'||active.endsWith('Reward')){
    let xx=mid,yy=y+h/2;
    c.globalAlpha=.37;
    for(let i=0;i<2;i++){oval(xx,yy,37-i*6,26-i*4,color);oval(xx,yy,35-i*6,24-i*4,'#192735')}
    if(IS_PROCESSOR&&active==='source'){p(xx-15,yy-8,3,16,color);p(xx-13,yy-10,7,3,color);p(xx-17,yy-1,4,3,color);p(xx-13,yy+8,7,3,color);p(xx+12,yy-8,3,16,color);p(xx+6,yy-10,7,3,color);p(xx+13,yy-1,4,3,color);p(xx+6,yy+8,7,3,color)}else if(active==='source'){
     for(let j=0;j<13;j++){p(xx+1-j,yy-14+j,9,1,color);p(xx+1-j,yy+1+j,9,1,color)}p(xx-11,yy-2,22,4,color)
    }else{for(let i=0;i<8;i++){p(xx+Math.round(Math.cos(i*.785)*17)-3,yy+Math.round(Math.sin(i*.785)*11)-2,6,4,color)}}
    c.globalAlpha=1
   }
   if(archive||active==='interface'||active==='target'){
    for(let i=0;i<3;i++){
     let yy=y+h-18-4*i,xx=x+34+12*i;
     p(xx,yy,w-74-12*i,1,'#85d5f275');p(xx,yy-24,1,25,'#85d5f275');
     p(xx-2,yy-27,5,5,'#0a1d39');p(xx-1,yy-26,3,3,'#86d7f5')
    }
   }else if(store||active==='maintenance'){
    let end=active.endsWith('Annex')||active.endsWith('Dock');
    if(end){for(let yy of [y+h-49,y+h-27]){p(x+19,yy,w-38,4,'#191625a0');p(x+19,yy,w-38,1,'#dbad7380');for(let i=0;i<9;i++)p(x+24+i*20,yy+1,3,1,'#ffc37a85')}}
    else stripe(x+w-88,y+h-28,8,'#d3955382')
   }
   for(let xx of [x+19,x+w-19])pool(xx,y+10,95,color+'37');
   c.restore();
  }
  drawJoinedCorners(c,CFG.rooms,k);
 })
}
function drawGate(g){if(IS_PROCESSOR)return processorGate(g);return compactGate(g)}
function drawFinalTerminal(o){
 let kind=o.finale,w=o.w*S,x=o.x*S,y=o.y*S,on=finalPanelDone(kind),active=available(o.id),tone=on?'#79e8b7':active?'#ffd487':'#778591',symbol={entry:'GO',hardware:'H/W',code:'CODE',logic:'LOGIC',math:'MATH',exit:'SEND'}[kind];
 let im=stamp('transfer:'+chapterNo+':'+kind+':'+tone,w,32,({c,p,plate,cut})=>{
  let base=IS_PROCESSOR?'#315760':'#425164';
  plate(1,3,w-2,27,3,IS_PROCESSOR?'#a0c1c2':silver,base,deep);
  cut(5,7,w-10,15,2,'#091a26');p(7,9,w-14,1,'#54737e');p(7,20,w-14,1,'#213c49');
  c.fillStyle=tone;c.font='bold 10px monospace';c.textAlign='center';c.fillText(symbol,w/2,18);
  for(let a of [6,w-10]){p(a,24,4,3,tone);p(a,25,2,1,'#defff2')}
 });
 ctx.drawImage(shade(Math.min(w,56)),x+2,y+21);ctx.drawImage(im,x,y);if(on||active)glow(x+w/2,y+17,32,tone,on?.36:.2);
}

function wingFixture(o,live){
 let id=o.id,store=id?.startsWith('store'),role=id?.replace(/^(store|archive)/,'');
 if(o.x<32||!['Conduit','Logic','Reward'].includes(role))return null;
 return stamp('wing-fixture:'+id+':'+live,64,64,({p,plate,cut,oval,pool})=>{
  const edge=store?'#d1b785':'#adc4e0',face=store?'#62503f':'#435b79',dark='#101b29',screen=live?'#8ce9bb':'#e7ad70';
  plate(4,34,56,24,4,edge,face,'#232a34');
  if(role==='Conduit'&&store){ // stacked supply breaker cabinet with chunky handles
   plate(11,9,42,43,3,edge,face,dark);p(16,15,32,29,dark);
   for(let i=0;i<3;i++){let x=19+i*10;p(x,20,7,14,'#ad9b84');p(x+1,22,5,3,screen);p(x+1,29,5,2,'#41515c')}
  }else if(role==='Logic'&&store){ // workbench and fuse holders
   plate(5,18,54,32,3,edge,face,dark);p(9,23,46,13,'#29333c');
   for(let i=0;i<3;i++){let x=13+i*14;p(x,26,9,6,'#b8d0ce');p(x,26,2,6,'#e1bb79');p(x+7,26,2,6,'#e1bb79')}
   p(19,40,26,5,dark);p(21,41,4,2,screen);
  }else if(role==='Reward'&&store){ // portable floodlight, lens and carry handle
   plate(15,19,34,28,4,edge,face,dark);p(23,9,18,4,edge);p(23,9,3,11,edge);p(38,9,3,11,edge);
   oval(32,32,13,11,'#172131');oval(32,32,10,8,live?'#ffedb0':'#b8b3a1');
   oval(29,29,3,2,'#e7e6cc');if(live)pool(32,32,24,'#ffdf8860');
  }else if(role==='Conduit'){ // relay frame, vertical data modules
   plate(12,7,40,46,3,edge,face,dark);
   for(let i=0;i<4;i++){let y=13+i*8;p(17,y,30,6,dark);p(20,y+2,13,2,'#788ca5');p(41,y+2,3,2,screen)}
  }else if(role==='Logic'){ // horizontal optical/data reader
   plate(7,17,50,34,4,edge,face,dark);p(13,21,38,19,dark);
   for(let i=0;i<4;i++){p(16,24+i*4,20-i*3,1,screen);p(45,24+i*4,3,2,'#789eaf')}
   p(13,44,38,3,edge);
  }else{ // remote module in a transparent-style charging cradle
   plate(10,14,44,38,4,edge,face,dark);p(17,19,30,22,'#182c42');plate(22,22,20,17,3,'#89dace','#34596b',dark);
   p(25,25,14,5,screen);for(let i=0;i<3;i++)p(24+i*7,43,3,3,screen);
   if(live)pool(32,31,24,'#81dce748');
  }
  p(27,51,10,3,screen);
 });
}


// OWNED EQUIPMENT MODEL START
function ownedEquipmentKey(o,chapter,available,name){
 const use=k=>available(k)?k:null;
 const roles={storeConduit:'power_panel',storeLogic:'owned_parts_cabinet',storeReward:'owned_stage_light',
 archiveConduit:'owned_patch_panel',archiveLogic:'kvm_console',archiveReward:'owned_microcontroller_board',
 archiveSpare:'owned_ssd_m2',storeParts:'owned_battery_aa',archiveParts:'owned_battery_aa',cache:'owned_populated_pcb',
 toolkit:'tool_caddy'};
 if(Object.hasOwn(roles,o.id))return use(roles[o.id])||(o.id==='storeLogic'?use('kvm_console'):o.id==='archiveConduit'?use('control_console'):null);
 if(o.bot)return use(name);
 // Math station, locked portal and actual micro:bit diagrams retain their own semantics.
 if(o.math||o.portal||o.finale||o.experiment)return null;
 if(o.x>=32){
  const props={battery_cabinet:'owned_battery_holder',ups_cabinet:'ups_cabinet',network_rack:'owned_storage_array',soldering_station:'soldering_station',control_console:'owned_crew_laptop',oscilloscope:'oscilloscope',motor_driver:'owned_servo_motor',tool_caddy:'owned_parts_tray_full'};
  if(!o.id){if(o.x===52&&o.y===16)return use('owned_cartridge_console')||use(name);return use(props[o.sprite])||use(name)}
  return null;
 }
 if(o.field)return use(chapter===3?'owned_logic_analyzer':chapter===4?'owned_crew_laptop':'kvm_console')||use(name);
 if(!o.id){
  if(chapter===3&&o.x===10&&o.y===51)return use('owned_oled_module')||use(name);
  const decor={network_rack:chapter===4?'owned_storage_array':'owned_rack_42u',kvm_console:'owned_crew_laptop',oscilloscope:chapter===3?'owned_multimeter':name,motor_driver:chapter===3?'owned_dc_motor':'owned_servo_motor',control_console:'owned_crew_laptop',tool_caddy:'owned_parts_tray_full',soldering_station:'soldering_station'};
  return use(decor[o.sprite])||use(name);
 }
 // Chapter 1 models the board. Do not substitute a different CPU, board or storage technology.
 if(chapter===1){
  return ['usb','battery','reg','bridge','io','selector','rail','quiz','usbquiz'].includes(o.id)?use(name):null;
 }
 // Later rooms are explicitly fictional work stations, not a literal silicon floorplan.
 const jobs=chapter===2?{bridge:'control_console',usb:'owned_crew_laptop',battery:'owned_crew_laptop',io:'owned_test_bench',selector:'owned_patch_panel',reg:'owned_logic_analyzer',rail:'owned_relay_module',target:'owned_test_bench',quiz:'kvm_console',usbquiz:'owned_crew_laptop'}:
 chapter===3?{bridge:'control_console',usb:'owned_crew_laptop',battery:'owned_crew_laptop',io:'owned_test_bench',selector:'owned_multimeter',reg:'owned_logic_analyzer',rail:'owned_relay_module',target:'owned_test_bench',quiz:'kvm_console',usbquiz:'kvm_console'}:
 {bridge:'control_console',usb:'owned_crew_laptop',battery:'owned_crew_laptop',io:'owned_test_bench',selector:'kvm_console',reg:'owned_logic_analyzer',rail:'owned_relay_module',quiz:'kvm_console',usbquiz:'kvm_console'};
 return use(jobs[o.id])||null;
}
function ownedArcadeKey(i,available){let preferred=i?'owned_bartop_arcade':'owned_arcade_upright';return available(preferred)?preferred:null}
// OWNED EQUIPMENT MODEL END

function drawObject(o){if(o.memoryDemo){drawMemory(o);return}if(o.powerDemo){drawPowerLabFixture(o);return}if(o.event&&state.io){drawEventStation(o);return}if(o.finale){drawFinalTerminal(o);return}
 if(o.pickup&&(!available(o.id)||state[o.id])||o.id==='toolkit'&&state.toolkit||o.id==='cache'&&(!state.vault||state.cache))return;
 if(o.arcade){let x=o.x*S,y=o.y*S;ctx.drawImage(cabinet(o.arcade),x,y);glow(x+32,y+19,29,state.arc.online[o.arcade.i]?mint:'#f576cb',.34);return}if(o.portal){drawPortal(o);return}
 let xx=o.x*S,yy=o.y*S,w=o.w*S,h=o.h*S,x=xx+w/2,bottom=yy+h,live=objLive(o),ready=o.id&&available(o.id);
 let name=o.sprite==='oscilloscope'&&state.reg?'scope'+(reduce?0:Math.floor(worldTime/130)%8):o.sprite;
 let owned=ownedEquipmentKey(o,chapterNo,k=>!!local[k],name),custom=!!owned; if(owned)name=owned;
 if(o.bot){
  let fixed=!!state[o.id];ctx.drawImage(shade(24),xx,yy+20);
  if(custom)draw(name,xx,yy,32,32);
  else ctx.drawImage(rover(o.sprite==='tracked_robot',fixed,reduce||fixed?0:Math.floor(worldTime/160)%2),xx,yy);
  glow(x+6,yy+3,12,fixed?mint:'#ff382a',reduce||fixed?.35:.49+.16*Math.sin(worldTime/251));
  if(!fixed&&nearBot(o))box(x-9,yy-2,18,2,'#ff9a6c');
  if(fixed&&nearBot(o)){box(x-11,yy-12,22,10,'#102d31');box(x-2,yy-2,4,3,'#102d31');for(let i=-1;i<=1;i++)box(x-1+i*5,yy-8,2,2,'#a9f5d4')}
  return
 }
 if(w===64&&h===64){
  ctx.drawImage(shade(56),xx+2,bottom-12);
  if(!custom)ctx.drawImage(wingFixture(o,live)||(IS_MEMORY&&o.x<32?memoryMachine(o,live):IS_CONTROL&&o.x<32?controlMachine(o,live):IS_PROCESSOR?processorMachine(o,live):machine(o,live)),xx,yy);
  else draw(name,xx,yy,w,h);
  if(name.startsWith('scope')&&!custom&&!reduce){let sx=xx+15+Number(name.slice(-1))*4;box(sx,yy+11,1,15,'#b0ffeaba')}
  if(o.field&&fieldUnlocked(o.id)){ctx.save();box(xx+47,yy+3,15,15,'#102a36');ctx.strokeStyle=done(o.id)?'#8be0b6':'#a7dbe5';ctx.strokeRect(xx+47.5,yy+3.5,14,14);ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.fillStyle=done(o.id)?mint:'#b6eef1';ctx.fillText(done(o.id)?'✓':'?',xx+54,yy+14);ctx.restore()}
  if(o.id){
   let col=done(o.id)?mint:ready?'#ffc766':'#647785';
   box(x-6,bottom-7,12,4,ink);box(x-4,bottom-6,8,2,col);
   if(live||ready)glow(x,bottom-4,19,col,.39)
  }
 }else{
  let size=Math.min(w,h);
  ctx.drawImage(shade(22),x-14,bottom-12);
  
  if(!custom&&(name==='mini_box'||name==='barrel'||w>h)){
   let style=name==='barrel'?'drum':w>h?'shelf':o.id==='exit'?'link':o.id==='archiveSpare'?'data':'case';
   let mini=stamp('pick'+style+(['storeParts','archiveParts','archiveSpare'].includes(o.id)?':'+o.id:''),w,32,({p,plate,oval,cut})=>{
    if(o.id==='storeParts'||o.id==='archiveParts'){plate(9,4,14,24,3,'#ced9d6','#7c8b91','#36444e');p(13,2,6,3,'#d4c7a1');p(12,10,8,10,'#b8a466');p(15,11,2,7,'#334b48');}else if(o.id==='archiveSpare'){plate(3,10,26,12,2,'#9cb69b','#376450','#183e34');for(let j=0;j<3;j++){p(6+j*6,12,4,7,'#182b36');p(6+j*6,12,4,1,'#8da0a6')}p(25,12,3,7,'#d7b26b')}else if(style==='drum'){
     p(6,7,20,19,'#a25534');oval(16,25,10,4,'#87472f');
     for(let y of [10,21])p(6,y,20,3,deep);p(9,7,3,19,'#ed9d48');oval(16,7,10,4,orange);oval(16,7,8,3,'#964c2c');p(19,5,4,3,ink)
    }else if(style==='shelf'){
     plate(1,5,62,23,3,silver,steel,deep);for(let x of [6,23,40]){p(x,10,16,11,ink);p(x+2,13,11,2,steel);p(x+2,17,4,2,mint)}
    }else if(style==='link'||style==='data'){
     plate(2,6,28,23,5,silver,steel,deep);cut(6,9,20,15,3,ink);
     for(let i=0;i<3;i++)p(10+i*4,13+i*2,4,3,mint);p(14,19,4,2,mint);p(10,21,4,1,mint)
    }else{
     plate(4,9,24,18,3,'#fff0b5','#dd903e','#814727');p(6,17,20,3,deep);p(9,11,3,13,steel);p(20,11,3,13,steel);p(14,16,4,5,ivory)
    }
   });ctx.drawImage(mini,xx,yy)
  }else draw(name,x-size/2,bottom-size,size,size);
  if(o.id&&ready)glow(x,bottom-15,19,'#ffc878',.45)
 }
 if(ready&&o.id!==guideTarget?.id){
  if(o.experiment){ctx.save();box(x-8,yy-4,17,15,'#182438');ctx.strokeStyle='#8be0b6';ctx.strokeRect(x-7.5,yy-3.5,16,14);ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillStyle=mint;ctx.fillText('↯',x,yy+7);ctx.restore()}else if(o.math){ctx.save();box(x-7,yy-4,15,15,'#182438');ctx.strokeStyle='#b7a1e7';ctx.strokeRect(x-6.5,yy-3.5,14,14);ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.fillStyle=mathDone(o.id)?mint:'#e8d6ff';ctx.fillText('Σ',x,yy+7);ctx.restore()}
  else{box(x-5,yy-3,11,11,ink);box(x,yy-1,2,7,mint);box(x-3,yy+2,8,2,mint)}
 }
 if(ready&&near(o))for(let dx of [0,w-8]){box(xx+dx,bottom-2,8,2,'#ffe6a3');box(xx+dx+(dx?6:0),bottom-8,2,8,'#ffe6a3')}
}
function drawPortal(o){
 let x=o.x*S,y=o.y*S,active=available(o.id),color=!active?'#5f7582':o.id.startsWith('store')?'#ffb95d':'#6edfff';
 let hatch=stamp((IS_PROCESSOR?'proc-hatch':'hatch')+color,32,32,({p,plate,cut})=>{
  if(IS_PROCESSOR){plate(0,1,32,30,4,'#9ccdd5','#254756','#102533');cut(4,4,24,23,3,'#101e34');for(let i=0;i<4;i++){p(1,5+i*6,4,3,'#dab278');p(27,5+i*6,4,3,'#dab278')}for(let j=0;j<3;j++){p(8+j*6,9,4,14,color);p(9+j*6,12,2,8,'#172d40')}p(7,26,18,2,color);return}
  plate(0,1,32,30,6,silver,'#576576',deep);cut(3,4,26,23,5,ink);
  for(let i=0;i<4;i++){p(8,8+i*4,16,2,'#5c7a90');p(8,8+i*4,16,1,'#a6b5b9')}
  for(let xx of [5,24])p(xx,8,3,16,color);
  for(let i=0;i<4;i++)p(9+i*4,26,2,2,color)
 });ctx.drawImage(hatch,x,y);if(active)glow(x+16,y+22,22,color,.24)
}

// WING DISCOVERY MODEL START
function wingDiscovery(s,here,canEnter){
 const fresh=['store','archive'].filter(k=>canEnter(k)&&!s[k+'Visited']&&!s[k+'Reward']&&!s[k+'Conduit']&&!s[k+'Logic']&&!s[k+'Bot']);
 const completed=Number(!!s.storeReward)+Number(!!s.archiveReward);
 return {fresh,completed,label:!here&&fresh.length?'Wings '+fresh.length+' new':'Wings '+completed+'/2'}
}
// WING DISCOVERY MODEL END
function wingAccess(){return wingDiscovery(state,dungeonAt(),k=>available(k+'Enter'))}
function dungeonAt(){return state.x<32?null:state.y<14?'store':'archive'}
function dungeonCount(k){return ['Conduit','Logic','Bot','Reward'].filter(p=>state[k+p]).length}
function dungeonMessage(k){return !state[k+'Conduit']?'Connect the lock to open the workshop.':!state[k+'Logic']?'Solve the workshop puzzle.':!state[k+'Bot']?'Fix the bot in the lower chamber.':!state[k+'Reward']?'Both locks clear. Claim your upgrade!':'Check the Journal for spare parts or head back.'}
function seenBox(x,y,w,h,p=0){return (x+w+p)*S>=cx&&(x-p)*S<=cx+vw&&(y+h+p)*S>=cy&&(y-p)*S<=cy+vh}
function portalLabels(){for(let o of objects){if(!o.portal||!available(o.id)||!seenBox(o.x,o.y,1,1)||o.x<32&&dungeonAt()||o.x>=32&&!dungeonAt())continue;let x=o.x*S+16,y=o.y*S+37,txt=o.id.endsWith('Return')?'◇ EXIT':'◇ '+(wingAccess().fresh.includes(o.id.startsWith('store')?'store':'archive')?'NEW · ':'')+(o.id.startsWith('store')?'STORES':'ARCHIVE');ctx.font='bold 9px monospace';ctx.textAlign='center';let w=ctx.measureText(txt).width+8;if(Math.abs(y-state.y*S-16)<21&&Math.abs(x-state.x*S-16)<w/2+10)continue;box(x-w/2,y-9,w,13,'#12222be8');ctx.fillStyle=o.id.startsWith('store')?'#ffe1a3':'#a9e9ff';ctx.fillText(txt,x,y)}}
function teleport(coords){clearAlarm();route=[];queued=null;held=null;anim=null;state.x=coords[0];state.y=coords[1];state.facing='up';petReset();resize();refresh()}
function enterDungeon(k){let d=DUNGEONS[k];openPanel(k+'Enter',d.name.toUpperCase());let c=$('content');c.append(elem('div','OPTIONAL DUNGEON · '+d.reward.toUpperCase(),'byte'),storyDialogue([['You',k==='store'?'What’s behind the supply hatch?':'What’s in the archive?'],['Byte',k==='store'?'The old supply depot. See the loading bays? The stock robot kept spare parts here. Its workshop is locked, but there’s a floodlight in the final cache.':'Rows of silent data readers. The station used to keep its repair records here. Restore the two locks and the relay bot to find the remote repair module.'],['You','Sounds worth exploring. Let’s see if we can get inside.']]),elem('p','A mystery arcade and '+MATH_STATIONS.filter(s=>s.wing===k).length+' optional maths stations are hidden here. Open the Journal inside to find them and track the arcade parts. These are fictional station challenges. You may return through the entrance at any time, and no core mission progress is lost.','faint'),button('Enter '+d.name,()=>{state[k+'Visited']=true;closePanel();teleport(d.enter);ping(dungeonMessage(k))}));returnAction('Not now')}
function leaveDungeon(k){teleport(DUNGEONS[k].back);ping('Returned to the station. Dungeon progress saved.')}
function claimDungeon(k){state[k+'Reward']=true;openPanel(k+'Reward','DUNGEON CLEARED');let c=$('content');let v=elem('div',undefined,'reward-emblem');v.append(elem('span',k==='store'?'✦':'◈'));c.append(v,elem('div',DUNGEONS[k].reward+' acquired · +100 XP','bigreward'),speaker('Byte',k==='store'?'The floodlight gives us a much wider field of view throughout the station. A useful reward for exploring!':'The remote repair module now lets us reach faulty robots from up to three tiles away. We can fix equipment without having to get quite so close.'),elem('p','The reward is saved permanently for this mission. Return through the entrance whenever you are ready.','faint'),button('Return to station',()=>{closePanel();leaveDungeon(k)}));returnAction('Continue exploring',()=>finish('Reward equipped. Try the maths stations or arcade before leaving.'))}
function openFinale(kind){
 if(!finalReady())return;
 if(kind==='exit'){if(finalDoorOpen())completion(state.complete);return}
 if(kind==='logic'){openDungeonLogic('finalLogic');return}
 if(kind==='math'){openMathChallenge('finalMath');return}
 if(kind==='entry'){
  state.finale.entered=true;openPanel('finalEntry','TRANSFER CHAMBER');let c=$('content');
  c.append(storyDialogue([['You','Four panels? Are they all locked?'],['Byte','Two are green already. Your '+(IS_MEMORY?'array, RAM and flash tests':IS_CONTROL?'sensor and control tests':IS_PROCESSOR?'program and memory tests':'power and diagnostic tests')+' counted towards them.'],['You','So I only need one more signal?'],['Byte','Yes. Logic or Maths, your choice. Get both for a bonus!']]),elem('p','Hardware and program panels remember your work. One of Logic or Maths opens the door; solving both earns a bonus. Completed chapters stay unlocked. You can leave and return at any time.','faint'));
  let list=elem('div',undefined,'final-status');
  for(let [key,label]of [['hardware','Hardware checks'],['code','Program checks'],['logic','Logic lock'],['math','Maths calibration']]){let yes=finalPanelDone(key),row=elem('div',undefined,'final-line'+(yes?' lit':''));row.append(elem('b',yes?'✓':'○'),elem('span',label),elem('small',yes?'READY':'WAITING'));list.append(row)}
  c.append(list,elem('div',finalCount()+'/4 signals · '+(finalDoorOpen()?'Door open':'One more signal needed'),'bigreward'));
  for(let [id,label]of [['finalLogic','Walk to Logic panel'],['finalMath','Walk to Maths panel']])c.append(button(label,()=>{closePanel();goTo(byId[id])}));
  if(finalDoorOpen())c.append(button('Walk to transfer door',()=>{closePanel();goTo(byId.exit)}));
  return
 }
 openPanel('final'+kind,'TRANSFER · '+(kind==='hardware'?'HARDWARE':'PROGRAM'));
 let c=$('content');c.append(elem('div','✓ SIGNAL VERIFIED','bigreward'),
 speaker('Byte',kind==='hardware'?(IS_MEMORY?'We compared temporary RAM with persistent flash logging, both inside the main chip U2.':IS_CONTROL?'We sampled built-in inputs and verified the output and rover safety interlock.':IS_PROCESSOR?'We traced the program from USB through U5 and SWD into U2 flash, and inspected the CPU and RAM.':'We selected a supply, followed the verified protection and regulator path, and restored power to both chips.'):(IS_MEMORY?'You collected readings in an array, read by index, and stepped through a loop to calculate a total.':IS_CONTROL?'You built a warning rule, tested its boundary and the AND safety condition.':IS_PROCESSOR?'The counting program has been tested successfully. Flash retains the code; the working RAM value resets on restart.':'You tested input and output, recovered the warning sequence, and checked the USB interface. The diagnostics are done.')),
 elem('p','No need to answer the same checks again. This panel remembers your work.','faint'));
}
function finaleSolvedMessage(kind){
 return '✓ '+(kind==='logic'?'Logic':'Maths')+' signal verified · '+finalCount()+'/4. '+(finalBonus()?'Both challenge panels are restored. Bonus earned: 25 XP once.':'The transfer door is open. The other panel is optional.');
}
// Same chevron geometry for all orientations. The vertex points to the smaller cell.
const INEQ_DIRECTIONS={'<':{direction:'left',label:'Left number is smaller'},'>':{direction:'right',label:'Right number is smaller'},'^':{direction:'up',label:'Upper number is smaller'},v:{direction:'down',label:'Lower number is smaller'}};
function inequalitySign(sign){let e=elem('span',undefined,'ineq-sign'),d=INEQ_DIRECTIONS[sign];if(d){let m=elem('span',undefined,'ineq-mark '+d.direction);m.setAttribute('aria-hidden','true');e.append(m);e.setAttribute('role','img');e.setAttribute('aria-label',d.label);e.title=d.label}return e}
// A hint performs only visible-clue constraint propagation, never reads the hidden solution.
function inequalityHint(g,p){
 const ds=g.flat().map(v=>v?[v]:[1,2,3,4]),units=[],edges=[];
 for(let r=0;r<4;r++){units.push({cells:[0,1,2,3].map(x=>r*4+x),name:'row '+(r+1)});units.push({cells:[0,1,2,3].map(x=>x*4+r),name:'column '+(r+1)})}
 for(let r=0;r<4;r++)for(let x=0;x<4;x++){
  let i=r*4+x,a=p.hSigns[r]?.[x],b=p.vSigns[r]?.[x];
  if(a)edges.push(a==='<'?[i,i+1]:[i+1,i]);
  if(b)edges.push(b==='^'?[i,i+4]:[i+4,i])
 }
 let first=null,changed=false,conflict=false;
 function narrow(i,next,reason){
  if(!next.length){conflict=true;return}
  if(next.length===ds[i].length)return;
  ds[i]=next;changed=true;
  if(!g[Math.floor(i/4)][i%4]&&next.length===1&&!first)first={cell:[Math.floor(i/4),i%4],number:next[0],reason}
 }
 for(let round=0;round<32;round++){
  changed=false;
  for(let u of units){
   let fixed=u.cells.filter(i=>ds[i].length===1).map(i=>ds[i][0]);
   if(new Set(fixed).size!==fixed.length)return{error:'A row or column clashes with the other clues. Recheck your entries.'};
   for(let i of u.cells)if(ds[i].length>1)narrow(i,ds[i].filter(v=>!fixed.includes(v)),'Already-used numbers in '+u.name+' rule out the other choices.');
   for(let v=1;v<=4;v++){let support=u.cells.filter(i=>ds[i].includes(v));if(!support.length){conflict=true;break}if(support.length===1)narrow(support[0],[v],'Only this square can hold '+v+' in '+u.name+'.')}
  }
  for(let [a,b] of edges){
   let left=ds[a],right=ds[b];narrow(a,left.filter(v=>right.some(w=>v<w)),'Combine the adjacent inequality with the numbers already ruled out. The pointed end must be smaller.');
   narrow(b,right.filter(w=>ds[a].some(v=>v<w)),'Combine the adjacent inequality with the numbers already ruled out. The wide end must be larger.');
  }
  if(conflict)return{error:'Some current entries cannot satisfy all the clues. Recheck the rows, columns and inequality signs.'};
  if(!changed)break;
 }
 if(first)return first;
 let i=ds.findIndex((d,i)=>!g[Math.floor(i/4)][i%4]);if(i<0)return{message:'All squares are filled. Try Test puzzle.'};
 return {cell:[Math.floor(i/4),i%4],number:null,reason:'Start by listing the possible numbers here: '+ds[i].join(', ')+'. Then compare the neighbouring signs.'}
}
function gridHint(g,p,cage){
 for(let i=0;i<4;i++)for(let [kind,a] of [['row',g[i]],['column',g.map(row=>row[i])]]){
  if(a.some((v,j)=>v&&a.indexOf(v)!==j))return 'Look for a repeated number in '+kind+' '+(i+1)+'.'
 }
 if(cage){for(let c of p.cages){let a=c.cells.map(([r,x])=>g[r][x]);if(a.every(Boolean)&&a.reduce((n,v)=>n+v,0)!==c.target)return 'Check the sum of the cage in row '+(1+c.cells[0][0])+', column '+(1+c.cells[0][1])+'.'}}
 else for(let r=0;r<4;r++)for(let x=0;x<4;x++)for(let [s,v] of [[p.hSigns[r][x],g[r][x+1]],[p.vSigns[r]?.[x],g[r+1]?.[x]]]){
  if(s&&v&&g[r][x]&&('<^'.includes(s)?g[r][x]>=v:g[r][x]<=v))return 'Check the sign by row '+(r+1)+', column '+(x+1)+'. The tip points to the smaller number.'
 }
 return cage?'Use a small cage total to narrow down its possible numbers, then use the row and column rules to decide their positions.':'Fill every square. Start with a row or column that has only one gap.'
}
function openDungeonLogic(id){
 const final=id==='finalLogic',p=final?finalLogicPuzzle(state.arc.seed):dungeonPuzzle(id,state.arc.seed),cage=p.engineId==='arithmeticcages',g=final?state.finale.logicGrid:state[id+'Grid'];openPanel(id,final?'TRANSFER · LOGIC LOCK':cage?'STOCK CONTROL · SUM CAGES':'SIGNAL LOCK · INEQUALITIES');
 let c=$('content'),board=elem('div',undefined,'dlogic '+(cage?'cage-board':'ineq-board')),pal=elem('div',undefined,'dlogic-palette'),selected=null,activeHint=null,hintButton=null;
 c.append(speaker('Byte',cage?'Every row and column uses 1, 2, 3 and 4 exactly once. Each outlined cage must add up to its small target number. Use both the totals and the row and column rules.':'Every row and column uses 1, 2, 3 and 4 exactly once. The pointed end always faces the smaller number (for example, 1 < 3).'),elem('p','Tap an empty square then choose a number. Fixed clues cannot be changed.','faint'));
 const owner=(r,x)=>p.cages?.findIndex(k=>k.cells.some(([a,b])=>a===r&&b===x));
 function draw(){board.replaceChildren();pal.replaceChildren();for(let rr=0;rr<(cage?4:7);rr++){for(let cc=0;cc<(cage?4:7);cc++){
  if(!cage&&(rr%2||cc%2)){let sign='';if(rr%2===0&&cc%2===1)sign=p.hSigns[rr/2][(cc-1)/2];if(rr%2===1&&cc%2===0)sign=p.vSigns[(rr-1)/2][cc/2];board.append(inequalitySign(sign));continue}
  let r=cage?rr:rr/2,x=cage?cc:cc/2,fixed=!!p.displayGrid[r][x],b=button(g[r][x]||'·',()=>{selected=[r,x];clearHint();draw()});b.disabled=fixed;b.className='dlogic-cell'+(fixed?' given':'')+(selected&&selected[0]===r&&selected[1]===x?' selected':'');b.setAttribute('aria-label','Row '+(r+1)+' column '+(x+1)+(fixed?' fixed ':' value ')+(g[r][x]||'blank'));
  if(cage){const idx=owner(r,x),cg=p.cages[idx],first=cg.cells.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0];for(let [dir,dr,dx]of [['top',-1,0],['bottom',1,0],['left',0,-1],['right',0,1]])if(owner(r+dr,x+dx)!==idx)b.style['border'+dir[0].toUpperCase()+dir.slice(1)]='2px solid #d7b985';if(first[0]===r&&first[1]===x&&cg.cells.length>1)b.append(elem('small',String(cg.target)+cg.op,'cage-clue'))}
  board.append(b)
 }}
 for(let n of [1,2,3,4,0]){let b=button(n||'⌫',()=>{if(selected){$('feedback').textContent='';g[selected[0]][selected[1]]=n;clearHint();draw();save()}});b.disabled=!selected;pal.append(b)}
 }
 function clearHint(){activeHint=null;if(hintButton)hintButton.textContent='Hint'}
 function showHint(){
  if(activeHint){feedback(activeHint.number===null?activeHint.reason:'That square must be '+activeHint.number+'. '+activeHint.reason,true);return}
  let hint=inequalityHint(g,p);
  if(!hint.cell){feedback(hint.error||hint.message,!hint.error);return}
  activeHint=hint;selected=hint.cell;draw();hintButton.textContent=hint.number===null?'Hint':'Explain hint';
  feedback('Look at row '+(selected[0]+1)+', column '+(selected[1]+1)+'. '+(hint.number===null?hint.reason:'Use the row, column and nearby inequality clues. This square can be worked out. Tap Explain hint if you need another step.'),true)
 }
 draw();c.append(board,pal,button('Test puzzle',()=>{if(g.every((a,r)=>a.every((v,x)=>v===p.solutionGrid[r][x]))){if(final){state.finale.logic=true;finish(finaleSolvedMessage('logic'))}else{state[id]=true;finish('Logic lock restored! +75 XP. '+(state[id.replace('Logic','Bot')]?'The cache is open.':'Repair the bot downstairs.'))}}else feedback(gridHint(g,p,cage),false)}),button('Reset grid',()=>{for(let r=0;r<4;r++)for(let x=0;x<4;x++)g[r][x]=p.displayGrid[r][x];selected=null;clearHint();draw();save()}));if(!cage){hintButton=button('Hint',showHint);c.append(hintButton)}c.append(elem('p','Puzzle from 99 Club Studio · '+p.title,'faint'))
}
function coreObjective(){let k=dungeonAt();if(k){if(!state[k+'Conduit'])return byId[k+'Conduit'];if(!state[k+'Logic'])return byId[k+'Logic'];if(!state[k+'Bot'])return botObj(bots.find(x=>x.id===k+'Bot'));if(!state[k+'Reward'])return byId[k+'Reward'];return byId[k+'Return']}return !state.toolkit?byId.toolkit:!state.bridge?byId.bridge:!state.source?(Math.abs(state.x-byId.usb.x)+Math.abs(state.y-byId.usb.y)<=Math.abs(state.x-byId.battery.x)+Math.abs(state.y-byId.battery.y)?byId.usb:byId.battery):!state.io?byId.io:!state.botA?botObj(bots[0]):!state.selector?byId.selector:!state.reg?byId.reg:!state.botB?botObj(bots[1]):!state.rail?byId.rail:state.interface&&!state.usbquiz&&(!state.target||state.y>12)?byId.usbquiz:!state.target?byId.target:!state.quiz?byId.quiz:!state.interface?byId.interface:!state.usbquiz?byId.usbquiz:state.complete?null:!state.finale.entered?byId.finalEntry:!finalDoorOpen()?byId.finalLogic:byId.exit}
// Route hints follow open floor. Recompute only after movement or a change in the goal or patrol.
function roomAt(o){return CFG.rooms.find(({r:[a,b,c,d]})=>o.x>=a&&o.x<=c&&o.y>=b&&o.y<=d)?.label||'LINK PASSAGE'}
function updateTrail(){
 let o=guideTarget=coreObjective(),k=[state.x,state.y,o?.id,o?.x,o?.y,coreCount(),bots.map(b=>b.index)].join('/');
 if(k===guideKey)return;guideKey=k;trail=[];
 if(!o||(o.bot?nearBot(o):near(o)))return;
 let x=state.x,y=state.y;
 for(let d of toObject(o)||[]){x+=DIRS[d][0];y+=DIRS[d][1];trail.push([x*S+16,y*S+16])}
}
// Recessed strip lights frame each room. The station changes from standby to a lit bay.
function trim(r){
 if(IS_PROCESSOR){let [a,b,c,d]=r.r,live=roomLive(r.id),col=siliconPalette[r.theme][3],y=b*S+5;if(y<cy-28||y>cy+vh+28)return;for(let x of [a*S+17,(c+1)*S-17]){box(x-6,y-5,12,10,'#071822');box(x-4,y-3,8,6,'#376273');box(x-2,y-1,4,2,live?col:'#597580');glow(x,y,live?36:23,col,live?.49:.19)}return}
 let [a,b,c,d]=r.r,live=roomLive(r.id),color=colors[r.theme],y=b*S+2;
 if(y<cy-28||y>cy+vh+28)return;
 for(let x of [a*S+18,(c+1)*S-18]){
  box(x-14,y-3,28,7,'#0a181e');box(x-12,y-2,24,2,'#456169');
  for(let i=-1;i<=1;i++)box(x+i*8-3,y,6,2,live||i===0?color:'#47545d');
  glow(x,y,live?66:42,color,live?.52:reduce?.28:.28+.055*Math.sin(worldTime/352+x))
 }
}
function drawTrail(){
 if(!showGoldTrail&&!queued)return;
 for(let [x,y] of trail.slice(0,7)){if(IS_PROCESSOR&&!IS_CONTROL&&!IS_MEMORY&&y===23*S+16&&x>=128&&x<=256)continue;
  box(x-3,y-3,6,6,'#172228');box(x-2,y-2,4,4,'#ffda84')
 }
}
function goTo(o){
 if(!o)return;
 if(o.bot?nearBot(o):near(o)){interact(o.id);return}
 let p=toObject(o);
 if(!p){ping(showGoldTrail?'The path is blocked. Try the gold trail or wait for the patrol.':'The path is blocked. Try another route or wait for the patrol.');return}
 route=p;queued=o;held=null;until=0;robotSpeech=null;refresh()
}
// One stable, high-contrast interaction focus; never discover or unlock another object.
function drawInteractionFocus(o){
 if(!o||panel||queued||!seenBox(o.x,o.y,o.w,o.h))return;
 let x=o.x*S+1,y=o.y*S+1,w=o.w*S-2,h=o.h*S-2;
 // Only L-shaped corners, with dark backing; never obscure the equipment or hero.
 for(let [a,b,dx,dy] of [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]){
  box(a+(dx<0?-9:-2),b-2,11,5,'#07141e');box(a-2,b+(dy<0?-9:-2),5,11,'#07141e');
  box(a+(dx<0?-7:0),b,8,2,'#fff0bd');box(a,b+(dy<0?-7:0),2,8,'#fff0bd');
 }
}
function waypoint(){let o=guideTarget;if(!o)return;if(o.id==='usb'||o.id==='battery'){let other=o.id==='usb'?byId.battery:byId.usb,ox=(other.x+other.w/2)*S,oy=other.y*S-8;if(ox>cx+42&&ox<cx+vw-42&&oy>cy+12&&oy<cy+vh-10){ctx.font='bold 10px monospace';ctx.textAlign='center';let text='◇ '+other.label,w=ctx.measureText(text).width+8;box(ox-w/2,oy-9,w,14,'#142629dd');ctx.fillStyle='#e6d4a8';ctx.fillText(text,ox,oy+1)}}let x=(o.x+o.w/2)*S,y=o.y*S-8,visible=x>=cx&&x<=cx+vw&&y>=cy&&y<=cy+vh;
 if(!visible)return;if(Math.abs(y-state.y*S-14)<25&&Math.abs(x-state.x*S-16)<85)y=(o.y+o.h)*S+10;
 let txt='◆ '+o.label;ctx.font='bold 10px monospace';ctx.textAlign='center';let w=ctx.measureText(txt).width+10,tx=Math.max(cx+w/2+3,Math.min(cx+vw-w/2-3,x)),ty=Math.max(cy+13,Math.min(cy+vh-15,y));box(tx-w/2,ty-9,w,15,'#112126ed');ctx.strokeStyle='#d6bb84';ctx.strokeRect(tx-w/2+.5,ty-8.5,w-1,14);ctx.fillStyle='#ffe5ae';ctx.fillText(txt,tx,ty+1)}
function render(t){if(!ready)return;let px=state.x,py=state.y;if(anim){let f=Math.min(1,(t-anim.at)/115);px=anim.from[0]+(state.x-anim.from[0])*f;py=anim.from[1]+(state.y-anim.from[1])*f}let k=dungeonAt(),b=k?(k==='store'?[32*S,0,28*S,14*S]:[32*S,14*S,28*S,14*S]):[0,0,32*S,CFG.rows*S];cx=Math.round(Math.max(b[0],Math.min(b[0]+Math.max(0,b[2]-vw),px*S+16-vw/2)));cy=Math.round(Math.max(b[1],Math.min(b[1]+Math.max(0,b[3]-vh),py*S+16-vh/2)));placeMiniMap(px,py);ctx.save();ctx.translate(-cx,-cy);box(cx,cy,vw,vh,'#09121b');ctx.drawImage(deck(k),k?32*S:0,0);
 for(let r of CFG.rooms){
  let [x1,y1,x2,y2]=r.r;if((x1>=32)!==!!k||!seenBox(x1,y1,x2-x1+1,y2-y1+1,3))continue;
  if(!roomLive(r.id))box(x1*S,y1*S,(x2-x1+1)*S,(y2-y1+1)*S,'#02091729');
  trim(r)
 }
 for(let o of objects)if(seenBox(o.x,o.y,o.w,o.h,2)&&objLive(o))glow((o.x+o.w/2)*S,(o.y+o.h)*S-4,58,colors[o.theme],.28);
 for(let g of [...CFG.gates,...bays.map(b=>b.door)])if(g.cells.some(([x,y])=>seenBox(x,y,1,1,2)))drawGate(g);drawDemoFloor();drawTrail();suitFloor();drawControlPads();drawControlBeacon();drawPowerLabTraces();let arr=allObjects().filter(o=>seenBox(o.x,o.y,o.w,o.h,2)).map(o=>({o,depth:(o.y+o.h)*S}));arr.push({hero:true,depth:py*S+29});let companion=companionPose(t);if(companion)arr.push({pet:companion,depth:companion.y*S+29.1});arr.sort((a,b)=>a.depth-b.depth);for(let p of arr)p.hero?drawHeroPolished(px,py,t):p.pet?drawCompanion(p.pet):drawObject(p.o);
 ctx.font='bold 10px monospace';ctx.textAlign='center';for(let r of CFG.rooms){let[a,b,c,d]=r.r;if((a>=32)!==!!k)continue;let tx=(a+c+1)*S/2,ty=b*S+13;if(Math.abs(tx-px*S-16)<85&&Math.abs(ty-py*S-14)<24||guideTarget&&Math.abs(guideTarget.x*S+16-tx)<90&&Math.abs(guideTarget.y*S-8-ty)<17)continue;box(tx-ctx.measureText(r.label).width/2-4,ty-10,ctx.measureText(r.label).width+8,13,'#0b1721eb');ctx.fillStyle=colors[r.theme];ctx.fillText(r.label,tx,ty)}
 let rad=hasGear('storeReward')?285:hasGear('vault')?215:k?76:112,outer=hasGear('storeReward')?530:hasGear('vault')?420:k?208:260,g=ctx.createRadialGradient(px*S+16,py*S+16,rad,px*S+16,py*S+16,outer);g.addColorStop(0,'rgba(3,8,15,0)');g.addColorStop(1,k?'rgba(2,5,10,.70)':'rgba(3,8,15,.53)');ctx.fillStyle=g;ctx.fillRect(cx,cy,vw,vh);portalLabels();drawInteractionFocus(nearbyAction);waypoint();suitMeter(px,py);ctx.restore()}
function count(){return Number(!!state.source)+Number(state.selector)+Number(state.reg)+Number(state.target)+Number(state.interface)}function coreCount(){return [state.toolkit,state.bridge,state.source,state.io,state.botA,state.selector,state.reg,state.botB,state.rail,state.target,state.quiz,state.interface,state.usbquiz,state.complete].filter(Boolean).length}
function xp(){return finalBonus()+MATH_REWARD*mathCount()+fieldXP()+75*state.arc.cleared.filter(n=>n===3).length+25*count()+20*state.toolkit+50*state.bridge+10*state.answers.length+25*state.botA+25*state.botB+25*state.botC+50*state.rail+50*state.vault+50*state.scanner+15*state.cache+50*state.complete+50*state.storeConduit+75*state.storeLogic+25*state.storeBot+25*state.storeSpare+100*state.storeReward+50*state.archiveConduit+75*state.archiveLogic+25*state.archiveBot+25*state.archiveSpare+100*state.archiveReward+15*state.storeParts+15*state.archiveParts}
function ping(s){notice=s;until=performance.now()+3800;refresh()}
function refresh(){if(!inDepot())memoryLab={on:true,count:0};if(!inPowerLab())powerLab={usb:false,battery:false};if(!inEventGallery())eventLab={display:"blank",last:null};anchor();discoverExploration();save();refreshMiniMap();$('journal').classList.toggle('collection-new',collection.unseen);$('journal').title=collection.unseen?'Journal · New wardrobe reward!':'Open field journal';updateTrail();let flags=[!!state.source,state.selector,state.reg,state.target,state.interface],t=target();for(let i=0;i<5;i++){let e=$('p'+i);e.classList.toggle('done',flags[i]);e.classList.toggle('active',i===flags.indexOf(false))}$('status').textContent=xp()+' XP';cellsHUD();let sm=document.createElement('small');sm.textContent=saveOK?coreCount()+'/14 · '+(Number(state.storeReward)+Number(state.archiveReward))+'/2 wings':'Save unavailable';$('status').append(sm);nearbyAction=ready&&!panel?t:null;let action=$('action'),actionText=$('action-text'),actionTarget=$('action-target');
 action.disabled=!nearbyAction;
 let verb=t?(t.eventAction&&state.io?t.eventAction:t.action):'Interact · E',name=nearbyAction?(t.eventLabel&&state.io?t.eventLabel:t.label):'';
 if(actionText.textContent!==verb)actionText.textContent=verb;
 if(actionTarget.textContent!==name)actionTarget.textContent=name;
 actionTarget.hidden=!name;action.dataset.targetId=nearbyAction?.id||'';
 let o=guideTarget,k=dungeonAt(),d=$('dungeon-status'),g=$('guide'),w=$('expeditions');if(w){let access=wingAccess(),fresh=!k&&access.fresh.length;w.textContent=access.label;w.title=fresh?'New optional '+(fresh===1?'wing: ':'wings: ')+access.fresh.map(id=>DUNGEONS[id].name).join(' and ')+'. Main mission unchanged.':'Optional wings · '+access.completed+'/2 upgrades';w.setAttribute('aria-label',fresh?w.title:'Open wings and arcades · '+access.completed+'/2 upgrades');w.disabled=!ready||!!panel;w.classList.toggle('new-wing',!!fresh)}
 let goal=!o?'Main mission complete':o.id==='usb'||o.id==='battery'?(IS_MEMORY?'Choose a data record':IS_CONTROL?'Choose a control mission':IS_PROCESSOR?'Choose a program job':'Choose USB or batteries'):o.label;
 if(d)d.textContent=roomAt(state)+((IS_MEMORY?state.x>=16&&state.y>=58:IS_CONTROL?state.y>=65:state.y>=24&&state.x>=22)&&state.x<32?' · '+finalCount()+'/4 signals':k?' · '+dungeonCount(k)+'/4 · Maths '+mathCount(k)+'/'+MATH_STATIONS.filter(s=>s.wing===k).length:'');
 if(g){g.textContent=queued?'Stop':!o?'Wings':(o.bot?nearBot(o):near(o))?'Use':'Guide';g.disabled=!ready||!!panel}
 let tip=performance.now()<until?notice:queued?'Walking to '+queued.label:k?dungeonMessage(k):state.complete?(wingCount()===2?'Both wings restored. Try the arcades or choose a chapter.':'Explore '+(2-wingCount())+' remaining '+(wingCount()===1?'wing':'wings')+' and mystery arcades.'):finalReady()?(!state.finale.entered?'Visit the transfer chamber briefing.':finalDoorOpen()?'Door unlocked. Transmit the report.':'Choose Logic or Maths to unlock the last door.'):IS_MEMORY?memoryMissionHint():IS_CONTROL?controlHint():IS_PROCESSOR?processorHint():!state.toolkit?(showGoldTrail?'Follow the gold dots or tap Guide.':'Find the repair kit or tap Guide.'):!state.bridge?'Repair the conduit to unlock both power sources.':!state.source?'Either source will wake the board.':!state.io?'Test the rover’s sensors to open Protection.':!state.botA?'Fix the patrol to reach the console.':!state.selector?'Trace power from the socket to the regulator.':!state.reg?'Check the shared power supply.':!state.botB?'Repair the bot guarding the monitor.':!state.rail?'Restore both lights on the station monitor.':!state.target||!state.interface||!state.quiz||!state.usbquiz?'Check each chip and its nearby terminal.':!state.complete?'Send the station report to Byte.':'Power restored. Find the remaining extras or replay the ending.';
 let m=$('mission'),padMessage=controlPadMessage(),eventMessage=controlEventMessage(),speech=activeRobotSpeech(),line=speech?botObj(bots.find(b=>b.id===speech.id)).label+' · '+speech.line:(memoryHint()||powerLabMessage()||eventMessage)||goal+' · '+(((controlPadAt(state.x,state.y)||controlBeaconAt(state.x,state.y))?padMessage:performance.now()<until?tip:padMessage||tip));if(m.textContent!==line)m.textContent=line;
}
function guide(){
 if(panel||!ready)return;
 if(queued){route=[];queued=null;guideShield=false;refresh();return}if(guideHold){guideHold=false;guideShield=true}
 let o=coreObjective();if(!o){openExpeditions();return}
 if(o.id==='usb'||o.id==='battery'){if(IS_MEMORY){openPanel('choice','CHOOSE A DATA RECORD');$('content').append(speaker('Byte','Choose which readings to collect.'),button('Walk to light record',()=>{closePanel();goTo(byId.usb)}),button('Walk to temperature record',()=>{closePanel();goTo(byId.battery)}));return}if(IS_CONTROL){openPanel('choice','CHOOSE A CONTROL MISSION');$('content').append(speaker('Byte','Choose a light or temperature warning system.'),button('Walk to low light mission',()=>{closePanel();goTo(byId.usb)}),button('Walk to high temperature mission',()=>{closePanel();goTo(byId.battery)}));return}if(IS_PROCESSOR){openPanel('choice','CHOOSE A PROGRAM JOB');let c=$('content');c.append(speaker('Byte','Choose how the rover counts supplies.'),button('Walk to single count',()=>{closePanel();goTo(byId.usb)}),button('Walk to pair count',()=>{closePanel();goTo(byId.battery)}));return}openPanel('choice','CHOOSE A POWER SOURCE');let c=$('content');c.append(speaker('Byte','Pick a socket to walk to. Both lead to the same supply.'),...['usb','battery'].map(id=>button(id==='usb'?'Walk to USB':'Walk to battery pack',()=>{closePanel();goTo(byId[id])})));return}
 goTo(o)
}
if($('guide'))$('guide').onclick=guide;if($('expeditions'))$('expeditions').onclick=()=>{if(!panel&&ready)openExpeditions()};
const steeringButton=$('steer-toggle'),controlPanel=document.querySelector?.('.controls');
if(steeringButton&&controlPanel){
 const key='ttc-lostsignal-manual-controls-v1';let manual=false;try{manual=localStorage.getItem(key)==='1'}catch{}
 function showSteering(){controlPanel.classList.toggle('manual',manual);steeringButton.textContent=manual?'Hide arrows':'Arrows';steeringButton.setAttribute('aria-pressed',String(manual))}
 steeringButton.onclick=()=>{manual=!manual;held=null;showSteering();try{localStorage.setItem(key,manual?'1':'0')}catch{}};
 showSteering()
}
if($('map-button'))$('map-button').onclick=()=>{if(!panel&&ready)openExploration()};
function loop(t){if(ready&&!panel&&!document.hidden)worldTime+=worldLast?Math.min(80,Math.max(0,t-worldLast)):0;worldLast=t;tickBots();suitTick();if(anim&&t-anim.at>=115){anim=null;refresh()}if(!anim&&!panel&&ready&&t-last>125){last=t;if(route.length){if(!pauseRoute(route[0])&&!move(route.shift(),t)){let o=queued;route=[];queued=null;if(o?.bot)goTo(botObj(bots.find(b=>b.id===o.id)));else refresh()}}else if(queued){let o=queued;queued=null;refresh();if(available(o.id)){if(o.bot){let b=bots.find(b=>b.id===o.id),current=botObj(b);if(nearBot(current))interact(o.id);else{let p=toObject(current);if(p){route=p;queued=current}}}else if(near(o))interact(o.id)}}else if(held)move(held,t)}if(until&&t>until){until=0;refresh()}if(robotSpeech&&!activeRobotSpeech()){robotSpeech=null;refresh()}render(t);requestAnimationFrame(loop)}
function elem(tag,text,cls){let e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}function button(text,fn){let b=elem('button',text);b.type='button';b.onclick=e=>{
 let box=b.parentElement,i=box?Array.from(box.children).indexOf(b):-1;
 fn();
 if(e?.detail===0&&box?.isConnected&&!b.isConnected)box.children[i]?.focus?.({preventScroll:true})
};return b}function picture(n,alt){let a=elem('img');a.src=SRC[n];a.alt=alt;return a}
function returnAction(label='Return to world',action=closePanel){const b=$('close');b.textContent=label;b.onclick=action}
function openPanel(kind,title,mandatory=false){robotSpeech=null;if(alertZone&&!alertZone.used)alertZone=null;guideShield=guideHold=false;route=[];queued=null;held=null;panel=kind;$('dialog').scrollTop=0;returnAction();$('modalTitle').textContent=title;$('content').replaceChildren();$('feedback').textContent='';$('feedback').className='feedback';$('dialog').hidden=false;$('shade').hidden=false;$('close').hidden=mandatory;$('close').disabled=false;refresh();$('modalTitle').focus()}
function closePanel(){stopArc();if(busy||panel==='intro'&&!state.intro)return;panel=null;$('dialog').hidden=true;$('shade').hidden=true;refresh();canvas.focus()}
function feedback(msg,good){$('feedback').textContent=msg;$('feedback').className='feedback '+(good?'good':'bad');$('feedback').scrollIntoView?.({block:'nearest'})}
function finish(msg){closePanel();ping(msg)}
function speaker(name,text){let e=elem('div',undefined,'story-line');e.append(elem('strong',name+': '),document.createTextNode(text));return e}
// Story dialogue uses native, original sprite art, with no animation or audio requirement.
function bytePortrait(){
 return stamp('byte-dialogue',32,32,({p,plate,cut})=>{
  p(15,2,2,5,'#819fb0');p(14,1,4,3,'#ffe092');
  plate(4,7,24,19,4,'#c3e7e5','#458d9c','#234951');cut(7,10,18,11,3,'#0b1f32');
  p(10,13,3,4,'#8ef5e7');p(19,13,3,4,'#8ef5e7');p(14,19,4,1,'#e2e9b9');
  p(11,27,10,2,'#7bc9d8');p(13,29,6,1,'#36758f');p(1,13,3,7,'#8dbec5');p(28,13,3,7,'#8dbec5')
 })
}
function storyDialogue(lines){
 let group=elem('div',undefined,'story-dialogue');group.setAttribute('role','group');group.setAttribute('aria-label','Story conversation');
 for(let [who,words] of lines){
  let player=who==='You',row=elem('div',undefined,'story-turn '+(player?'player-turn':who==='Rover'?'rover-turn':'byte-turn'));
  let source=player?suit('down',0,state.toolkit,collection.skin):who==='Rover'?rover(false,true,0):bytePortrait();
  let portrait=wardrobeImage(source,'');portrait.setAttribute('aria-hidden','true');portrait.className='talk-portrait';
  let bubble=elem('div',undefined,'speech-bubble');bubble.append(elem('strong',player?'You · Junior Engineer':who,'speaker-name'),elem('p',words));
  row.append(portrait,bubble);group.append(row)
 }
 return group
}
function intro(){if(IS_MEMORY)return memoryIntro();if(IS_CONTROL)return controlIntro();if(IS_PROCESSOR)return processorIntro();openPanel('intro','INCOMING TRANSMISSION',true);let c=$('content');c.append(elem('div','FIELD STATION 07 · LOST CONTACT','byte'));let a=elem('div',undefined,'story-frame');a.append(picture('story-intro','Unpowered micro:bit V2 and stranded exploration rover on the station workbench'));c.append(a,storyDialogue([['Byte','Junior Engineer! Field Station 07 has gone quiet. Our rover is stranded and the micro:bit has gone dark.'],['You','I’m on it. Where do we start?'],['Byte','The power station. Find the repair kit, trace the power supply and check both chips.'],['You','Then let’s get that little heart glowing again!']]),elem('p','The rooms, robots and locks are imaginary. The power path follows a real micro:bit V2.21.','faint'));let b=button('Enter the micro:bit',()=>{state.intro=true;finish(showGoldTrail?'Follow the gold dots or tap Guide to walk.':'Find the repair kit or tap Guide to walk.')});c.append(b);$('modalTitle').focus()}
function partPanel(title,part,alt,text){let c=$('content'),a=elem('div',undefined,'panel-art');let im=picture(part,alt);im.className='part';a.append(im,elem('div',text,'text'));c.append(a);return c}
function diagram(){if(IS_PROCESSOR)return processorDiagram();let v=elem('div',undefined,'pathdiagram');for(let [label,live]of [[!state.source?'Source':state.source==='battery'?'Battery':'USB',!!state.source],['Protection',state.selector],['Regulator U3',state.reg],['U2 + U5',state.reg]]){if(v.children.length)v.append(elem('span','→','arrow'));v.append(elem('div',label,'pathnode '+(live?'live':'')))}return v}
function openSource(id){if(IS_MEMORY)return memoryChoice(id);if(IS_CONTROL)return controlChoice(id);if(IS_PROCESSOR)return processorChoice(id);let usb=id==='usb';openPanel(id,usb?'SOURCE BAY · USB':'SOURCE BAY · BATTERY');let c=partPanel('',usb?'micro-usb-128':'battery-connector-128',usb?'Micro USB socket':'Battery connector',usb?'The USB socket can bring power from a computer or USB supply. It can also carry data. In this chapter we follow the power path.':'The battery socket accepts the proper two-cell battery pack. It supplies energy without needing a computer. It does not carry USB data.');c.append(speaker('Byte','Either source works for this mission. Pick one; the real board brings power through protection components.'),button(usb?'Connect USB supply':'Connect battery pack',()=>{state.source=id;finish('Power connected. +25 XP. Visit the hardware lab to diagnose inputs and outputs.')}))}
function openSelector(){if(IS_MEMORY)return memoryIndex();if(IS_CONTROL)return controlSensors();if(IS_PROCESSOR)return processorTrace();openPanel('selector','PROTECTION CONSOLE');let c=partPanel('','smd-diode-128','Surface mount diode','A diode acts like a one-way gate for electricity. The two sockets have different paths that meet before the regulator.');c.append(speaker('Byte','Follow the arrows from your socket. The letters and numbers are labels on a drawing. You don’t need to remember them.'));let routeNames=state.source==='usb'?['USB socket J3','Link R13','Diode D51','Combined supply']:['Battery socket J2','Diode D59','Diode D57','Combined supply'],i=0,path=elem('div',undefined,'tracepath'),nodes=[];for(let n=0;n<routeNames.length;n++){if(n)path.append(elem('span','→','trace-arrow'));let b=button(routeNames[n],()=>{if(n!==i){feedback('Follow the path from your supply, one checkpoint at a time.',false);return}b.className='traced';b.disabled=true;i++;if(i===routeNames.length){state.selector=true;refresh();feedback('Trace complete! Energy reaches the combined supply. +25 XP.',true);returnAction('Continue to regulator',()=>finish('Supply traced. The regulator chamber is accessible.'))}else{feedback('Trace lit: '+routeNames[n]+'. Follow the arrow.',true)}});nodes.push(b);path.append(b)}c.append(path)}
function openReg(){if(IS_MEMORY)return memoryIteration();if(IS_CONTROL)return controlBuild();if(IS_PROCESSOR)return processorFlash();openPanel('reg','REGULATOR U3');let c=partPanel('','voltage-regulator-udfn-128','Small leadless 3.3 V regulator','The regulator keeps the board voltage from getting too high. It aims for 3.3 V and cannot raise a lower voltage.');c.append(diagram(),elem('p',state.source==='usb'?'USB normally provides about 5 V at its input. The protection path and regulator provide the lower board supply.':'With a battery pack the board can run below 3.3 V. The protection parts also use up a little voltage.','faint'),speaker('Byte','One supply feeds both chips. The station monitor lets us check each one.'),(() => {let v=elem('div',undefined,'railtest');v.append(elem('span',undefined,'led-dot'),elem('b','Rail not checked'));let b=button('Run simulated supply check',()=>{state.reg=true;refresh();let path=c.querySelector('.pathdiagram');if(path)path.replaceWith(diagram());v.className='railtest lit';v.children[1].textContent='Supply available · both processors';b.disabled=true;feedback('Supply restored. The regulated rail feeds both processors. +25 XP.',true);returnAction('Check the processors',()=>finish('Supply restored. Both processors are powered. Repair the robot and dual-rail monitor before inspecting them.'))});c.append(v);return b})())}
function openChip(id){if(IS_MEMORY)return memoryChip(id);if(IS_CONTROL)return controlChip(id);if(IS_PROCESSOR)return processorChip(id);let main=id==='target';openPanel(id,main?'MAIN PROCESSOR · U2':'USB INTERFACE · U5');let c=partPanel('',main?'cpu-qfn-128':'interface-qfn-128',main?'Target processor package':'USB interface processor package',main?'The main chip (nRF52833) runs your program. Our rover’s warning light depends on this chip.':'The interface chip (nRF52820) handles USB data and helps load your program onto the main chip.');c.append(speaker('Byte',main?'Check the main chip’s power, then visit the terminal beside it.':'Check its power, then try two cables at the nearby test bench.'),button('Verify power indicator',()=>{state[id]=true;finish((main?'Target U2 verified.':'Interface U5 verified.')+' +25 XP. '+(state.target&&state.interface?'Both chips checked. Complete both diagnostic terminals before the transfer node.':'Try the terminal in this room.'))}))}

// Store indices only. Text, evaluation and feedback always come from the quiz bank.
// Match by definition index, not row. Exclude shuffles that hand out most answers.
function usablePatchOrder(order,matches){
 const n=matches.length,maxAligned=n<=1?n:n===2?0:1;
 return Array.isArray(order)&&order.length===n&&new Set(order).size===n&&order.every(x=>Number.isInteger(x)&&x>=0&&x<n)&&order.filter((x,i)=>x===matches[i]).length<=maxAligned
}
function shuffledPatchOrder(matches,rng=Math.random){
 const n=matches.length;
 for(let attempt=0;attempt<32;attempt++){
  let order=Array.from({length:n},(_,i)=>i);
  for(let i=n-1;i>0;i--){let k=Math.floor(rng()*(i+1));[order[i],order[k]]=[order[k],order[i]]}
  if(usablePatchOrder(order,matches))return order
 }
 // The canonical matching questions have one distinct answer per term.
 // Rotate their correct order as a guaranteed fallback.
 return matches.slice(1).concat(matches.slice(0,1))
}
function patchPanel(q,body,accept){
 const n=q.terms.length,ids=q.terms.map((_,i)=>i),old=state.patch?.id===q.id?state.patch:null;
 let order=old?.order,links=ids.map(()=>-1),selected=-1;
 // Existing links use definition IDs, so reshuffling an overly aligned saved
 // layout preserves every connection and does not alter the answer or score.
 if(!usablePatchOrder(order,q.correctMatches))order=shuffledPatchOrder(q.correctMatches);
 for(let i of ids){let j=old?.links?.[i];if(ids.includes(j)&&!links.includes(j))links[i]=j}
 state.patch={id:q.id,order,links};save();
 const box=elem('div',undefined,'patch'),top=elem('div',undefined,'patchTop'),count=elem('b'),note=elem('div',undefined,'patchNote'),grid=elem('div',undefined,'sockets'),wires=document.createElement('canvas'),L=[],R=[],colors=['#5ce9de','#ffbd69','#c2a3ff','#fe95b2'];
 top.append(elem('span','PATCH PANEL'),count);note.setAttribute('role','status');
 wires.width=144;wires.height=n*240;wires.setAttribute('aria-hidden','true');
 const test=button('Test connections',()=>{
  if(links.includes(-1))return;
  if(links.every((j,i)=>j===q.correctMatches[i])){delete state.patch;selected=-1;paint('All links correct!');test.hidden=true;accept()}
  else{selected=-1;paint('Tap a word to change its link.');feedback(q.hint,false)}
 });
 function clear(){ $('feedback').textContent='' }
 function choose(i){
  clear();selected=selected===i?-1:i;paint()
 }
 function connect(j){
  clear();let i=selected,k=links.indexOf(j);
  if(i<0){if(k<0){paint('Choose a word on the left first.');return}i=k}
  const drop=k===i,swap=k>=0&&!drop&&links[i]>=0;
  if(k>=0&&!drop)links[k]=links[i];
  links[i]=drop?-1:j;selected=-1;save();
  paint(drop?'Unplugged. Pick a word.':swap?'Links swapped.':'')
 }
 for(let i of ids){
  let j=order[i],a=button(q.terms[i],()=>choose(i)),b=button(q.definitions[j],()=>connect(j));
  L[i]=a;R[j]=b;a.className='jack term';b.className='jack example';grid.append(a,b)
 }
 grid.append(wires);box.append(top,note,grid,test);body.append(box);
 function paint(message){
  let done=links.filter(j=>j>=0).length;
  test.disabled=done<n;count.textContent=done+' / '+n+' linked';
  note.textContent=message||(selected>=0?q.terms[selected]+' → Tap an example.':done===n?'Tap an example to unplug.':'Tap a word, then its example.');
  const g=wires.getContext('2d');g.clearRect(0,0,144,n*240);
  function mark(el,i,on,description){
   el.style.setProperty?.('--lead',i<0?'#779795':colors[i%colors.length]);
   el.dataset.link=i<0?'':String(i+1);el.classList.toggle('armed',on);
   el.setAttribute('aria-label',el.textContent+description)
  }
  for(let i of ids){
   let j=links[i],k=links.indexOf(i);
   L[i].setAttribute('aria-pressed',String(i===selected));
   mark(L[i],j<0&&i!==selected?-1:i,i===selected,j<0?', not linked':', linked to '+q.definitions[j]);
   mark(R[i],k,k>=0&&k===selected,k<0?', open':', linked to '+q.terms[k]+(selected<0?', press to unplug':''));
   if(j<0)continue;
   let y=120+240*i,z=120+240*order.indexOf(j);
   g.beginPath();g.moveTo(0,y);g.bezierCurveTo(78,y,66,z,144,z);
   for(let [color,w] of [['#05121e',22],[colors[i%colors.length],i===selected?14:10]]){
    g.strokeStyle=color;g.lineWidth=w;g.stroke()
   }
  }
 }
 paint()
}
function openQuizGroup(group){if(IS_PROCESSOR)return processorQuiz(group);openPanel(group,group==='io'?'HARDWARE LAB · INPUT & OUTPUT':group==='quiz'?'MAIN PROCESSOR · DIAGNOSTIC':'USB INTERFACE · DIAGNOSTIC');let c=$('content'),ids=GROUPS[group],body=elem('div');let introText=group==='io'?'Try the rover’s motion and light tests on this virtual board.':group==='quiz'?'The rover’s warning log survived. Run it to see what went wrong.':'Try both cables on a separate virtual computer. Watch the light and the drive.';
 const briefing=speaker('Byte',introText);
 c.append(briefing,body);
 function nextPart(){briefing.hidden=true;$('feedback').textContent='';$('dialog').scrollTop=0;$('modalTitle').focus()}
 function runLog(){
  let view=elem('div',undefined,'experiment'),screen=elem('div','READY','logScreen');
  let step=0,lines=[['A    →    3   2   1','A button press starts the countdown.'],['3   2   1    →    ⚠  ⚠','Two warnings! The log shows two alert instructions at the end.'],['3   2   1    →    ⚠','One warning. Your fix worked.']];
  let note=elem('p','The rover needs one warning when the countdown ends.'),advance=button('Press A to test',()=>{
    let [frame,caption]=lines[step];screen.textContent=frame;note.textContent=caption;
    advance.textContent=['Show the warning','Remove duplicate alert and retry','Begin diagnostic checks'][step++];
    if(step===3)advance.onclick=show
  });
  view.append(screen,note,advance);body.append(view)
 }
 function show(){nextPart();body.replaceChildren();let i=ids.findIndex(id=>!state.answers.includes(id));if(i<0){state[group]=true;refresh();feedback(({io:'Protection door open. Try the optional power lab below or follow Guide.',quiz:'Warning log recovered. The countdown ends with one alert.',usbquiz:'Cable test saved. The station can tell power and data apart.'})[group],true);body.append(elem('div','✓ '+ids.length+' checks passed · +'+(ids.length*10)+' XP','bigreward'));returnAction('Return to world',()=>finish('Diagnostic restored. +'+(ids.length*10)+' XP earned across this terminal.'));$('close').focus({preventScroll:true});return}let q=QMAP[ids[i]];body.append(elem('div','CHECK '+(i+1)+' / '+ids.length,'byte'),elem('p',q.question));
 function accept(){if(!state.answers.includes(q.id))state.answers.push(q.id);refresh();body.querySelectorAll('button').forEach(b=>b.disabled=true);let next=button(i+1===ids.length?'Finish checks':'Next check',show);body.append(next);next.focus();feedback(q.explanation,true)}
 if(q.type==='multiple-choice'){let options=elem('div',undefined,'choices');let order=q.options.map((_,j)=>j);let shift=(i+group.length)%order.length;order=order.slice(shift).concat(order.slice(0,shift));for(let j of order){let opt=button(q.options[j],()=>{if(j===q.correct){opt.classList.add('hit');accept()}else{opt.classList.add('miss');feedback(q.hint,false)}});options.append(opt)};body.append(options)}
 else if(q.type==='drag-drop')patchPanel(q,body,accept)
 }
 function experiment(){body.replaceChildren();let lab=elem('div',undefined,'experiment'),msg=elem('p','Use both test controls before the knowledge checks.');let controls=elem('div',undefined,'actions'),seenA=false,seenB=false,go=button('Begin diagnostic checks',()=>{if(!seenA||!seenB)return;state[group==='io'?'testedIO':'testedUSB']=true;save();show()});go.disabled=true;go.textContent='Try both controls · 0/2';msg.setAttribute('role','status');let unlock=()=>{go.disabled=!(seenA&&seenB);go.textContent=go.disabled?'Try the other control · 1/2':'Begin diagnostic checks';controls.children[0].classList.toggle('tried',seenA);controls.children[1].classList.toggle('tried',seenB)};
 if(group==='io'){let pixels=elem('div',undefined,'led-grid');function pattern(lit){pixels.replaceChildren();for(let a=0;a<25;a++)pixels.append(elem('span',undefined,'pixel'+(lit.includes(a)?' on':'')))}pattern([]);lab.append(pixels,msg);let bright=true;controls.append(button('Shake virtual micro:bit',()=>{seenA=true;pattern([6,8,15,19,21,22,23]);msg.textContent='You shook the board. The motion sensor woke the smile.';unlock()}),button('Change room light',()=>{seenB=true;bright=!bright;lab.className='experiment '+(bright?'bright':'dim');pattern(bright?[2,7,12,17,22]:[1,3,6,8,11,13,16,18]);msg.textContent=bright?'Bright room. The warning has changed.':'Dim room. A warning appeared. Try the light again.';unlock()}))}
 else{let status=elem('div',undefined,'railtest'),dot=elem('span',undefined,'led-dot'),indicator=elem('b','No cable'),drive=elem('div','MICROBIT drive not found','drive absent');status.append(dot,indicator);lab.append(status,drive,msg);function cable(data){status.className='railtest lit';indicator.textContent='Power indicator lit';drive.className='drive'+(data?'':' absent');drive.textContent=data?'MICROBIT drive available':'MICROBIT drive not found';msg.textContent=data?'The computer can see the MICROBIT drive.':'The light came on. The computer still can’t see a drive.';if(data)seenB=true;else seenA=true;unlock()}controls.append(button('Connect charge-only cable',()=>cable(false)),button('Connect data cable',()=>cable(true)))}
 body.append(lab,controls,go)}
 if(group==='io'&&!state.testedIO||group==='usbquiz'&&!state.testedUSB)experiment();else if(group==='quiz'&&!ids.some(id=>state.answers.includes(id)))runLog();else show()}
// REPAIR PUZZLES START
// Native 99 Studio engine bundle is loaded before Lost Signal. This adapter
// only chooses a seeded puzzle, presents it, and persists player entries.
const REPAIR_VERSION='studio-repairs-v1';
const REPAIR_NETWORK_IDS=['bridge','rail','storeConduit','archiveConduit'];
const REPAIR_BOT_IDS=['botA','botB','botC','storeBot','archiveBot'];
const repairCache=new Map();
function repairProfile(id,chapter=chapterNo){
 if(REPAIR_NETWORK_IDS.includes(id)){
  let early=id==='bridge'||id==='storeConduit';
  return {engine:'hashi',difficulty:early?'easy':'standard',size:early?7:10};
 }
 if(REPAIR_BOT_IDS.includes(id)){
  let tutorial=id==='botA'&&chapter===1,large=id==='botC'||id==='archiveBot'||(id==='botB'&&chapter>=2);
  return {engine:'takuzu',difficulty:tutorial?'easy':'standard',size:large?6:4,givenLevel:tutorial?'balanced':large?'balanced':'fewer'};
 }
 throw Error('Unknown repair station.');
}
function makeRepairPuzzle(id,chapter,seed){
 const cfg=repairProfile(id,chapter),N=globalThis.TT99NumberLogicGames;
 if(!N?.DEDUCTION||!N?.TAKUZU)throw Error('The repair engine has not loaded. Reopen the app while online.');
 const key0=REPAIR_VERSION+':'+chapter+':'+seed+':'+id;
 if(repairCache.has(key0))return repairCache.get(key0);
 const options=cfg.engine==='hashi'?{difficulty:cfg.difficulty,islandCount:String(cfg.size)}:{difficulty:cfg.difficulty,gridSize:String(cfg.size),givenLevel:cfg.givenLevel};
 for(let i=0;i<32;i++){
  const p=N.generate(cfg.engine,{engineSettings:{[cfg.engine]:options}},key0+':'+i);
  if(!p||p.error||!N.validate(p)?.ok||!N.DEDUCTION.audit(p).solved)continue;
  if(cfg.engine==='hashi'&&(!p.edges.some(e=>e.solution===0)||!p.edges.some(e=>e.solution===2)))continue;
  if(cfg.engine==='takuzu'&&p.displayGrid.flat().filter(v=>v===null).length<(cfg.size===6?14:6))continue;
  const data={p,key:key0+':'+i,engine:cfg.engine};repairCache.set(key0,data);if(repairCache.size>32)repairCache.delete(repairCache.keys().next().value);return data
 }
 throw Error('No validated repair puzzle could be generated. Please reopen the app.');
}
function repairPuzzle(id){return makeRepairPuzzle(id,chapterNo,state.arc.seed)}
function repairDraft(id,data){
 if(!state.repairDraft||typeof state.repairDraft!=='object'||Array.isArray(state.repairDraft))state.repairDraft={};
 let old=state.repairDraft[id],p=data.p,values;
 if(data.engine==='hashi')values=p.edges.map((_,i)=>old?.key===data.key&&[0,1,2].includes(old.values?.[i])?old.values[i]:0);
 else values=p.displayGrid.flat().map((v,i)=>v!==null?v:(old?.key===data.key&&[0,1].includes(old.values?.[i])?old.values[i]:null));
 let entry={key:data.key,values};state.repairDraft[id]=entry;return entry
}
function repairPassed(data,values){
 const p=data.p,solution=data.engine==='hashi'?p.edges.map(e=>e.solution):p.solutionGrid.flat();
 return values.length===solution.length&&values.every((v,i)=>v===solution[i]);
}
// The two practice examples are deliberately independent of the seeded mission.
// No reward or state change; they show the interaction, not the repair answer.
function nextCable(value){return (value+1)%3}
function nextBit(value){return value===null?0:value===0?1:null}
function repairIssues(data,v){
 const p=data.p;
 if(data.engine==='hashi'){
  const used=Array(p.islands.length).fill(0),active=[];
  p.edges.forEach((e,i)=>{used[e.a]+=v[i];used[e.b]+=v[i];if(v[i])active.push(e)});
  for(let i=0;i<active.length;i++)for(let j=i+1;j<active.length;j++){
   let e=active[i],f=active[j],a=p.islands[e.a],b=p.islands[e.b],c=p.islands[f.a],d=p.islands[f.b];
   if(a.r===b.r&&c.c===d.c||a.c===b.c&&c.r===d.r){
    if(a.c===b.c){[a,c]=[c,a];[b,d]=[d,b]}
    if(Math.min(a.c,b.c)<c.c&&c.c<Math.max(a.c,b.c)&&Math.min(c.r,d.r)<a.r&&a.r<Math.max(c.r,d.r))return 'Two cables cross. Cables must not cross, even when their terminal counts are correct.';
   }
  }
  if(used.some((n,i)=>n>p.islands[i].clue))return 'A terminal has too many cables. Check the small current/required numbers.';
  if(used.some((n,i)=>n<p.islands[i].clue))return 'Some terminals still need cables. Each current count must match its required count.';
  const seen=new Set([0]),todo=[0];for(let i=0;i<todo.length;i++)for(let e of active){let other=e.a===todo[i]?e.b:e.b===todo[i]?e.a:-1;if(other!==-1&&!seen.has(other)){seen.add(other);todo.push(other)}}
  if(seen.size!==p.islands.length)return 'All counts match, but there are separate networks. All terminals must be connected together.';
  return 'Recheck your connections and try again.';
 }
 const n=p.size,rows=Array.from({length:n},(_,r)=>v.slice(r*n,(r+1)*n)),cols=Array.from({length:n},(_,c)=>rows.map(r=>r[c])),lines=[...rows,...cols];
 if(lines.some(l=>l.some((x,i)=>x!==null&&x===l[i+1]&&x===l[i+2])))return 'Three matching bits touch in a row or column. The maximum is two together.';
 if(lines.some(l=>[0,1].some(b=>l.filter(x=>x===b).length>n/2)))return 'A row or column contains too many zeros or ones. Each needs '+n/2+' of each.';
 for(let side of [rows,cols]){const filled=side.filter(l=>l.every(x=>x!==null)).map(l=>l.join(''));if(new Set(filled).size!==filled.length)return 'Two completed rows or two completed columns are identical. Each must be different.'}
 if(v.includes(null))return 'Some memory cells are still blank. Fill them before testing.';
 return 'Recheck the three binary rules and try again.';
}
function repairHistory(values,draw,selectedReset=()=>{}){
 const past=[];
 function capture(){past.push(values.slice());if(past.length>64)past.shift();undo.disabled=false}
 function commit(action){capture();action();draw();$('feedback').textContent='';save()}
 const undo=button('Undo',()=>{if(!past.length)return;values.splice(0,values.length,...past.pop());selectedReset();draw();undo.disabled=!past.length;$('feedback').textContent='';save()});
 undo.disabled=true;
 return {commit,undo}
}
function repairPractice(engine){
 const box=elem('section',undefined,'repair-practice'),toggle=button('Try a practice example',()=>{body.hidden=!body.hidden;toggle.setAttribute('aria-expanded',String(!body.hidden));toggle.textContent=body.hidden?'Try a practice example':'Hide practice example'});
 toggle.setAttribute('aria-expanded','false');toggle.className='repair-practice-toggle';const body=elem('div',undefined,'repair-practice-body');body.hidden=true;box.append(toggle,body);
 body.append(elem('strong','Practice only · no effect on your repair'));
 const message=elem('p',undefined,'repair-practice-message');message.setAttribute('role','status');
 if(engine==='hashi'){
  let count=0,selected=false;
  body.append(elem('p','These two terminals each need 2 cables. Select the left terminal, then tap the right until both counts match.'));
  const row=elem('div',undefined,'repair-demo-network'),left=button('',()=>{selected=!selected;paint()}),right=button('',()=>{if(!selected){selected=true;paint();return}count=nextCable(count);paint()}),link=elem('div',undefined,'repair-demo-link');
  function paint(){left.textContent='2 · '+count+'/2';right.textContent='2 · '+count+'/2';left.setAttribute('aria-label','Practice left terminal, '+count+' of 2 cables');right.setAttribute('aria-label','Practice right terminal, '+count+' of 2 cables');left.setAttribute('aria-pressed',selected);link.className='repair-demo-link count-'+count;left.className=right.className=count===2?'good':'';message.textContent=count===2?'✓ Both counts match! A third tap removes the pair.':selected?'Right terminal: tap again to cycle 0, 1, 2.':'Select the left terminal to start.'}
  row.append(left,link,right);body.append(row,message);paint()
 }else{
  let v=null;
  body.append(elem('p','This practice row needs two zeros and two ones. Tap the blank until it follows the rule.'));
  const row=elem('div',undefined,'repair-demo-bits'),cell=button('·',()=>{v=nextBit(v);paint()});cell.setAttribute('aria-label','Practice blank bit');
  function paint(){cell.textContent=v===null?'·':String(v);cell.setAttribute('aria-label','Practice bit: '+(v===null?'blank':v));message.textContent=v===1?'✓ 0011 has two zeros and two ones.':v===0?'0001 has three zeros. Try again.':'Tap the blank to enter a bit.'}
  row.append(elem('span','0'),elem('span','0'),cell,elem('span','1'));body.append(row,message);paint()
 }
 return box
}

function repairError(id,e){openPanel(id,'REPAIR TERMINAL');$('content').append(elem('p',e.message))}
function networkMessage(id){
 if(id.endsWith('Conduit'))return 'Fix the dungeon’s access network to open the workshop.';
 if(id==='bridge')return IS_MEMORY?'Restore the recovery airlock network.':IS_CONTROL?'Restore the airlock access network.':IS_PROCESSOR?'Restore the depot access network.':'Restore the station access network.';
 return IS_MEMORY?'Restore access to the memory banks.':IS_CONTROL?'Restore access to the rover arena and output studio.':IS_PROCESSOR?'Restore the lock network for the CPU and RAM chambers.':'Restore the lock network for both processor chambers.';
}
function openWire(id){
 let data;try{data=repairPuzzle(id)}catch(e){return repairError(id,e)}
 let p=data.p,entry=repairDraft(id,data),v=entry.values,c;
 openPanel(id,'NETWORK REPAIR');c=$('content');
 c.append(elem('div','99 STUDIO · BRIDGES / HASHI','byte'),speaker('Byte',networkMessage(id)),elem('p','Match each terminal’s cable count. Connect every terminal into one network: no crossing cables, no more than two between neighbouring terminals. This is a fictional repair, not the micro:bit circuit.'),repairPractice('hashi'));
 let board=elem('div',undefined,'repair-network'),field=elem('div',undefined,'repair-field'),info=elem('p','Tap a terminal, then one of its neighbouring terminals. Tap the same neighbour again to cycle 1 → 2 → 0.','repair-info');
 board.append(field);let selected=-1;const history=repairHistory(v,draw,()=>{selected=-1});
 let cols=p.options.boardSize-1;
 // Position each terminal in integer board coordinates; edges and terminals
 // share one coordinate system, independent of viewport size.
 function pos(n){return (n/cols*100)+'%'}
 function draw(){
  field.replaceChildren();let used=Array(p.islands.length).fill(0);
  p.edges.forEach((e,i)=>{used[e.a]+=v[i];used[e.b]+=v[i]});
  p.edges.forEach((e,i)=>{
   if(!v[i])return;let a=p.islands[e.a],b=p.islands[e.b],horizontal=a.r===b.r;
   let link=elem('div',undefined,'repair-link '+(horizontal?'h':'v')+' '+(v[i]===2?'double':'single'));
   link.setAttribute('role','img');link.setAttribute('aria-label',(v[i]===2?'Two cables':'One cable')+' between terminal '+(e.a+1)+' and terminal '+(e.b+1));
   link.style.left=pos(Math.min(a.c,b.c));link.style.top=pos(Math.min(a.r,b.r));
   link.style.width=horizontal?pos(Math.abs(a.c-b.c)):'0';link.style.height=horizontal?'0':pos(Math.abs(a.r-b.r));field.append(link)
  });
  const neighbours=new Set(p.edges.filter(e=>e.a===selected||e.b===selected).map(e=>e.a===selected?e.b:e.a));
  p.islands.forEach((q,i)=>{
   let b=elem('button');b.type='button';b.onclick=e=>{
    if(selected===i){selected=-1;draw()}
    else {let ei=selected<0?-1:p.edges.findIndex(e=>e.a===selected&&e.b===i||e.b===selected&&e.a===i);if(ei>=0)history.commit(()=>{v[ei]=nextCable(v[ei])});else{selected=i;draw()}}
    if(e?.detail===0)field.children[field.children.length-p.islands.length+i]?.focus?.({preventScroll:true})
   };
   b.className='repair-node'+(i===selected?' selected':neighbours.has(i)?' neighbour':'')+(used[i]===q.clue?' balanced':used[i]>q.clue?' overload':'');
   b.style.left=pos(q.c);b.style.top=pos(q.r);
   b.setAttribute('aria-label','Terminal '+(i+1)+', needs '+q.clue+' cables, currently '+used[i]);b.setAttribute('aria-pressed',selected===i);
   b.append(elem('strong',q.clue),elem('small',used[i]+'/'+q.clue));field.append(b)
  });
  info.textContent=selected<0?'Select a terminal, then a highlighted neighbour.':'Tap the highlighted neighbour repeatedly: one cable, two cables, then none. Tap the selected terminal to deselect.';
 }
 draw();c.append(board,info,button('Test connections',()=>{
  if(state[id])return;
  if(repairPassed(data,v)){state[id]=true;finish('Network repaired! +50 XP. Access unlocked.')}
  else feedback(repairIssues(data,v)+' No energy or XP lost.',false)
 }),button('Hint',()=>feedback('Look for a terminal whose number requires every available direction, or one with a single possible neighbour. A double cable counts as two.',true)),history.undo,button('Reset connections',()=>history.commit(()=>{v.fill(0);selected=-1})),elem('p','99 Studio original Hashi generator and deduction checks · no guessing required','faint'));
}
function openBot(id){
 let data;try{data=repairPuzzle(id)}catch(e){return repairError(id,e)}
 let p=data.p,entry=repairDraft(id,data),v=entry.values,n=p.size;
 openPanel(id,'ROBOT MEMORY REPAIR');let c=$('content'),o=botObj(bots.find(b=>b.id===id)),a=elem('div',undefined,'panel-art'),portrait=picture(o.sprite,'Faulty maintenance robot');
 if(typeof local==='undefined'||!local[o.sprite]){portrait.src=rover(o.sprite==='tracked_robot',false,0).toDataURL();portrait.className='bot-face'}
 a.append(portrait,elem('p','The robot’s binary memory has corrupted cells. Restore the missing bits to restart its controller.'));c.append(elem('div','99 STUDIO · BINARY PUZZLE / TAKUZU','byte'),a);
 let rules=elem('ul',undefined,'repair-rules');['Every row and column must contain '+n/2+' zeros and '+n/2+' ones.','Never put three identical digits together horizontally or vertically.','No two completed rows may be identical, and no two completed columns may be identical.'].forEach(s=>rules.append(elem('li',s)));c.append(rules,elem('p','Tap a blank to cycle 0 → 1 → blank. Fixed bits cannot be changed.'),repairPractice('takuzu'));
 let grid=elem('div',undefined,'repair-binary');grid.style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))';
 let progress=elem('p',undefined,'repair-info');const history=repairHistory(v,paint);
 function paint(){grid.replaceChildren();p.displayGrid.flat().forEach((fixed,i)=>{
  let b=elem('button',v[i]===null?'·':String(v[i]));b.type='button';b.onclick=e=>{history.commit(()=>{v[i]=nextBit(v[i])});if(e?.detail===0)grid.children[i]?.focus?.({preventScroll:true})};
  b.disabled=fixed!==null;b.className=(fixed!==null?'fixed ':'')+(v[i]===0?'zero':v[i]===1?'one':'blank');b.setAttribute('aria-label','Row '+(Math.floor(i/n)+1)+', column '+(i%n+1)+(fixed!==null?', fixed ':', ')+(v[i]===null?'blank':v[i]));grid.append(b)
 });let left=v.filter(i=>i===null).length;progress.textContent=left?left+' memory cells to complete.':'All cells entered. Test the controller.'}
 paint();c.append(grid,progress,button('Test robot',()=>{if(state[id])return;if(repairPassed(data,v)){state[id]=true;finish('Robot repaired! +25 XP. Its patrol is disabled.')}else feedback(repairIssues(data,v)+' No energy or XP lost.',false)}),button('Hint',()=>feedback('Look for 00 or 11: a neighbouring gap must be the other digit. When half a row or column is already one digit, every remaining gap must be the other digit.',true)),history.undo,button('Reset memory',()=>history.commit(()=>v.splice(0,v.length,...p.displayGrid.flat()))),elem('p','99 Studio original Takuzu generator and deduction checks · fictional repair task','faint'))
}
// REPAIR PUZZLES END

function openScanner(){const puzzle=scannerPuzzle(state.arc.seed);openPanel('scanner','OPTIONAL · SCANNER VAULT');let c=$('content');c.append(elem('p','Tap to shade or clear a square. A 0 means no shaded squares, 3 means three together. For 1 1, leave a gap between the two squares. Match rows and columns to earn a scanner.'));let grid=elem('div',undefined,'puzzlegrid');function paint(){grid.replaceChildren();let cl=v=>grid.append(elem('span',v.join(' ')));cl([]);puzzle.colClues.forEach(cl);for(let r=0;r<5;r++){cl(puzzle.rowClues[r]);for(let x=0;x<5;x++){let b=button(state.nonogrid[r][x]?'●':'',()=>{state.nonogrid[r][x]^=1;paint();save()});b.className='cell'+(state.nonogrid[r][x]?' on':'');b.setAttribute('aria-label','Row '+(r+1)+' column '+(x+1));b.setAttribute('aria-pressed',!!state.nonogrid[r][x]);grid.append(b)}}}paint();c.append(grid,button('Test pattern',()=>{if(state.nonogrid.every((a,r)=>a.every((v,x)=>v===puzzle.solutionGrid[r][x]))){state.scanner=true;finish(state.archiveReward?'Scanner collected! +50 XP. Remote repair still reaches three tiles.':'Scanner unlocked! +50 XP. Repair robots from two tiles away.')}else feedback('Check both row and column clues.',false)}),elem('p','Source: 99 Club Studio · Nonogram','faint'))}
function openVault(){openPanel('vault','OPTIONAL · SPARE LAMP VAULT');let c=$('content');c.append(elem('p','Fill in 1 to 16. Tap a blank, then a number. Place the missing numbers so each consecutive pair touches along an edge (not diagonally).'),elem('p','Reward: a portable lamp, which extends your visibility and reveals the spare component cache. You can skip this vault.'));let grid=elem('div',undefined,'numbergrid'),pal=elem('div',undefined,'numberpalette'),selected=null;function paint(){grid.replaceChildren();pal.replaceChildren();for(let r=0;r<4;r++)for(let col=0;col<4;col++){let given=PUZZLE.displayGrid[r][col]!==0,b=button(state.grid[r][col]||'·',()=>{selected=[r,col];paint()});b.disabled=given;b.className=given?'given':selected&&selected[0]===r&&selected[1]===col?'selected':'';b.setAttribute('aria-label','Row '+(r+1)+' column '+(col+1)+(given?' fixed ':' value ')+(state.grid[r][col]||'blank'));grid.append(b)}let missing=Array.from({length:16},(_,i)=>i+1).filter(v=>!PUZZLE.givens.some(g=>g.v===v));for(let n of [...missing,0]){let b=button(n||'⌫',()=>{if(!selected)return;let [r,col]=selected;if(n)for(let a=0;a<4;a++)for(let j=0;j<4;j++)if(!PUZZLE.displayGrid[a][j]&&state.grid[a][j]===n)state.grid[a][j]=0;$('feedback').textContent='';state.grid[r][col]=n;paint();save()});b.disabled=!selected;pal.append(b)}}paint();c.append(grid,pal,button('Test number path',()=>{if(state.grid.every((row,r)=>row.every((v,col)=>v===PUZZLE.solutionGrid[r][col]))){state.vault=true;finish(state.storeReward?'Lamp collected! +50 XP. Hidden spare revealed. Floodlight stays on.':'Lamp collected! +50 XP. Wider view and hidden spare revealed.')}else feedback('Not quite. Check that consecutive numbers share a side. No points lost.',false)}),elem('p','Source: 99 Club Studio · Number Path','faint'))}
const chapters=['Power Station','Processor Core','Control Room','Memory Vault','Light & Sound','Sensor Observatory','Maker Workshop','Radio Relay','Rescue Mission'];
function roadmap(){let r=elem('div',undefined,'roadmap');chapters.forEach((n,i)=>r.append(elem('div',(String(i+1).padStart(2,'0'))+'  '+n,i===chapterNo-1?'current':i===chapterNo&&state.complete?'next':'')));return r}
function excursionList(c){
 let k=dungeonAt(),ids=k?[k+'Parts',k+'Spare',k+'Return']:['vault','cache','scanner','storeEnter','archiveEnter','botC'];
 let list=elem('div',undefined,'visits');
 for(let id of ids){
  if(!available(id)||robotRepaired(id,state))continue;
  let o=id==='botC'?botObj(bots[2]):byId[id],wing=id.endsWith('Enter')?id.replace('Enter',''):null;
  let extra=wing?(['Parts','Spare','Reward'].filter(n=>state[wing+n]).length+'/3 finds'):roomAt(o);
  let b=button(o.label+' · '+extra,()=>{closePanel();goTo(o)});list.append(b)
 }
 if(list.children.length)c.append(elem('div','OPTIONAL ROUTES · TAP TO WALK','byte'),list)
}
function wingCount(){return Number(state.storeReward)+Number(state.archiveReward)}
function arcadeCount(){return state.arc.cleared.filter(n=>n===3).length}
// Canonical coding checks use bank data only; offline MakeCode renderer visuals are optional.
function visualKey(code,snippet){
 let h=0xcbf29ce484222325n,source=(snippet?'s:':'p:')+code;
 for(let i=0;i<source.length;i++)h=BigInt.asUintN(64,(h^BigInt(source.charCodeAt(i)))*0x100000001b3n);
 return h.toString(16).padStart(16,'0')
}
function visualRecord(code,snippet){return typeof code==='string'?makecodeVisuals?.[visualKey(code,snippet)]:null}
function makecodeImage(code,snippet,alt=''){
 const art=visualRecord(code,snippet);
 if(!art||!/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(art.image)||!Number.isInteger(art.width)||!Number.isInteger(art.height)||art.width<1||art.height<1||art.width>600||art.height>600)return null;
 const im=elem('img',undefined,'makecode-art');
 im.alt=alt;im.width=art.width;im.height=art.height;im.draggable=false;im.decoding='async';im.src=art.image;
 im.onerror=()=>{im.hidden=true;im.dispatchEvent(new Event('makecode-missing'))};
 return im
}
function visualButton(b,code){const im=makecodeImage(code,true);if(im)b.append(im);return b}
function isCodingCheck(q){return ['order','block-choice','led-grid'].includes(q?.type)}
function codeCheckCorrect(q,value){
 if(q.type==='order')return Array.isArray(value)&&value.length===q.correctOrder.length&&value.every((id,i)=>id===q.correctOrder[i]);
 if(q.type==='block-choice')return value===q.correct;
 if(q.type==='led-grid')return Array.isArray(value)&&value.length===q.lit.length&&new Set(value).size===q.lit.length&&q.lit.every(n=>value.includes(n));
 return false
}
function codingCheck(q,body,accept){
 const consoleBox=elem('div',undefined,'canonical-console');
 const header=elem('div','CODE TERMINAL · '+(q.type==='order'?'ASSEMBLE':q.type==='block-choice'?'DEBUG':'PREDICT'),'byte');
 consoleBox.append(header);
 let done=false;
 const submit=value=>{if(done)return;if(codeCheckCorrect(q,value)){done=true;accept()}else feedback(q.hint,false)};
 function program(){
  if(!q.code)return;
  const tabs=elem('div',undefined,'canonical-tabs'),pre=elem('pre',q.code,'code-text canonical-source'),im=makecodeImage(q.makecode,false,q.code);
  const a=button('Pseudocode',()=>show('pseudo')),b=button('MakeCode JavaScript',()=>show('javascript'));
  const c=im?button('MakeCode blocks',()=>show('blocks')):null;
  function show(mode){
   if(mode==='blocks'&&!c)mode='pseudo';
   pre.hidden=mode==='blocks';pre.textContent=mode==='javascript'?q.makecode:q.code;
   if(im)im.hidden=mode!=='blocks';
   if(c)c.setAttribute('aria-pressed',String(mode==='blocks'));
   a.setAttribute('aria-pressed',String(mode==='pseudo'));b.setAttribute('aria-pressed',String(mode==='javascript'));
   consoleBox.classList.toggle('show-makecode',mode==='blocks');
  }
  if(c){tabs.append(c);im.addEventListener('makecode-missing',()=>{c.hidden=true;show('pseudo')})}
  tabs.append(a,b);consoleBox.append(tabs,pre);if(im)consoleBox.append(im);
  show(c&&q.preferredView==='blocks'?'blocks':'pseudo')
 }
 if(q.type==='order'){
  const list=elem('div',undefined,'canonical-order'),tray=elem('div',undefined,'canonical-tray'),notice=elem('p','','faint'),slots=Array(q.pieces.length).fill(null);
  let selected=null;
  function put(i,id){
   if(done||!q.pieces.some(p=>p.id===id))return;
   let old=slots.indexOf(id),prior=slots[i];if(old>=0)slots[old]=prior;slots[i]=id;selected=null;paint()
  }
  function focusPiece(id,showAction){
   const piece=Array.from(tray.querySelectorAll('.canonical-piece')).find(b=>b.dataset.piece===id);
   if(!piece)return;
   piece.focus({preventScroll:true});
   const action=showAction&&piece.parentElement.querySelector('.canonical-quick-place');
   (action||piece).scrollIntoView({block:'nearest',inline:'nearest'})
  }
  notice.setAttribute('aria-live','polite');
  function paint(){
   list.replaceChildren();tray.replaceChildren();
   slots.forEach((id,i)=>{
    const part=q.pieces.find(p=>p.id===id),b=button((i+1)+'. '+(part?part.label:'Empty slot'),()=>{if(selected)put(i,selected);else if(id){slots[i]=null;paint()}});
    b.className='canonical-slot'+(part?' filled':'');b.setAttribute('aria-label','Slot '+(i+1)+': '+(part?part.label:'empty'));
    b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();put(i,e.dataTransfer.getData('text/plain'))};
    if(part){visualButton(b,part.makecode);b.draggable=true;b.ondragstart=e=>e.dataTransfer.setData('text/plain',id)}list.append(b)
   });
   for(const p of q.pieces){
    const card=elem('div',undefined,'canonical-piece-card');
    const b=button(p.label,()=>{selected=selected===p.id?null:p.id;paint();focusPiece(p.id,true)});
    b.className='canonical-piece';b.dataset.piece=p.id;visualButton(b,p.makecode);b.setAttribute('aria-pressed',String(selected===p.id));b.draggable=true;
    b.ondragstart=e=>e.dataTransfer.setData('text/plain',p.id);if(slots.includes(p.id))b.classList.add('placed');card.append(b);
    const next=slots.indexOf(null);
    if(selected===p.id&&next>=0&&!slots.includes(p.id)){
     const quick=button('Place in slot '+(next+1),()=>{put(next,p.id);focusPiece(p.id,false)});
     quick.className='canonical-quick-place';card.append(quick)
    }
    tray.append(card)
   }
   notice.textContent=selected?'Selected: '+q.pieces.find(p=>p.id===selected).label+'. Place in the next empty slot or choose a numbered slot.':'Select a block, then place it in a slot. Tap a filled slot to remove it.';
   check.disabled=slots.some(p=>p===null)
  }
  const check=button('Check programme',()=>submit(slots));
  const reset=button('Clear slots',()=>{slots.fill(null);selected=null;paint()});
  const artAvailable=q.pieces.some(p=>visualRecord(p.makecode,true));
  if(artAvailable){consoleBox.classList.add('show-makecode');const mode=button('Hide block graphics',()=>{let show=!consoleBox.classList.contains('show-makecode');consoleBox.classList.toggle('show-makecode',show);mode.textContent=show?'Hide block graphics':'Show block graphics';mode.setAttribute('aria-pressed',String(show))});mode.setAttribute('aria-pressed','true');consoleBox.append(mode)}
  consoleBox.append(elem('p','Select a block and place it in the next empty slot, or choose any numbered slot. Dragging also works with a mouse.'),elem('div','PROGRAMME · START AT 1','byte'),list,elem('div','AVAILABLE BLOCKS','byte'),tray,notice,reset,check);paint()
 }else if(q.type==='block-choice'){
  program();consoleBox.append(elem('p','Select the instruction below.','faint'));
  const opts=elem('div',undefined,'canonical-tray'),order=q.options.map((_,i)=>i);
  // Keep options in the bank's order: the selected index is always canonical.
  for(let i of order){let b=button(q.options[i],()=>{if(i===q.correct)b.classList.add('hit');else b.classList.add('miss');submit(i)});b.className='canonical-piece';visualButton(b,q.blockOptions?.[i]);opts.append(b)}
  consoleBox.append(opts)
 }else if(q.type==='led-grid'){
  program();
  let lit=new Set(),grid=elem('div',undefined,'canonical-led'),status=elem('p','0 LEDs selected','faint');
  grid.setAttribute('role','group');grid.setAttribute('aria-label','LED prediction: five rows, five columns');
  function update(b,n){let on=lit.has(n);b.textContent=on?'●':'○';b.classList.toggle('lit',on);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label','LED x '+n%5+', y '+Math.floor(n/5));status.textContent=lit.size+' LEDs selected'}
  for(let n=0;n<25;n++){let b=button('',()=>{if(lit.has(n))lit.delete(n);else lit.add(n);update(b,n)});update(b,n);grid.append(b)}
  consoleBox.append(elem('div','YOUR PREDICTED DISPLAY','byte'),grid,status,button('Clear LEDs',()=>{lit.clear();Array.from(grid.children).forEach(update)}),button('Check display',()=>submit([...lit])))
 }
 body.append(consoleBox)
}
function openFieldCheck(id){
 if(!fieldUnlocked(id))return;
 const spec=FIELD_BY_ID[id],r=fieldRecord(id),practice=fieldDone(id),batch=practice?fieldRemaining(id).slice(0,2):r.ids,answered=practice?r.practice:r.answered;
 if(!batch.length)return;
 openPanel(id,spec.label);let c=$('content'),body=elem('div');
 c.append(elem('div',(practice?'OPTIONAL PRACTICE · ':'OPTIONAL · ')+spec.topic.toUpperCase(),'byte'),elem('p',practice?'Try a fresh pair of checks. These are new questions from the same bank, not a repeat for XP.':'A short check of what you already know. Try it, use the hints if needed and return to exploring.','faint'),body);
 function show(){
  body.replaceChildren();$('feedback').textContent='';let qid=batch.find(q=>!answered.includes(q));
  if(!qid){body.append(elem('div',practice?'Practice complete · '+fieldRemaining(id).length+' fresh checks remaining':'Field check complete · +'+(r.ids.length*10)+' XP','bigreward'));returnAction('Return to world',()=>finish('Field check saved. Keep exploring.'));$('close').focus({preventScroll:true});return}
  let q=QMAP[qid];body.append(elem('div','CHECK '+(batch.filter(q=>answered.includes(q)).length+1)+' / '+batch.length,'byte'),elem('p',q.question));if(q.code&&!isCodingCheck(q))body.append(elem('pre',q.code,'code-text'));
  function accept(){if(!answered.includes(qid))answered.push(qid);refresh();body.querySelectorAll('button').forEach(b=>b.disabled=true);let next=button(batch.every(q=>answered.includes(q))?'Finish checks':'Next check',show);body.append(next);next.focus();feedback(q.explanation,true)}
  if(q.type==='multiple-choice'){let options=elem('div',undefined,'choices'),order=q.options.map((_,i)=>i),shift=(state.arc.seed+r.answered.length)%order.length;order=order.slice(shift).concat(order.slice(0,shift));for(let i of order){let b=button(q.options[i],()=>{if(i===q.correct){b.classList.add('hit');accept()}else{b.classList.add('miss');feedback(q.hint,false)}});options.append(b)}body.append(options)}
  else if(q.type==='drag-drop')patchPanel(q,body,accept);
  else if(isCodingCheck(q))codingCheck(q,body,accept)
 }
 show()
}
function openExtraMath(p,record,spec){
 openPanel(spec.id,spec.label);let c=$('content'),board=elem('div',undefined,'math-board'),values=Array(p.engineId==='brokencalc'?p.targets.length:p.code.length).fill(''),sel=0,display=elem('p','','experiment-value'),cells=[];
 c.append(elem('div','99 STUDIO · OPTIONAL MATHS'+(record.won?' · PRACTICE':' · +25 XP FIRST COMPLETION'),'byte'),speaker('Byte',spec.task),elem('p',p.instruction));
 function paint(){for(let [i,b] of cells.entries()){b.textContent=values[i]||'□';b.classList.toggle('selected',i===sel);b.setAttribute('aria-pressed',String(i===sel))}display.textContent=p.engineId==='brokencalc'?'Target '+(sel+1)+': '+p.targets[sel].target+' · '+(values[sel]||'Enter expression'):'Equation lock '+(sel+1)+' / '+cells.length}
 function cell(i,label){let b=button('□',()=>{sel=i;paint()});b.className='math-cell blank';b.setAttribute('aria-label',label);cells.push(b);return b}
 if(p.engineId==='brokencalc'){
  for(let [i,t]of p.targets.entries()){let row=elem('div',undefined,'mem-calc-row');row.append(elem('b','Target '+t.target),cell(i,'Expression for '+t.target));board.append(row)}
 }else{let i=0;for(let r of p.rows){let row=elem('div',undefined,'mem-calc-row');row.append(elem('b',r.a),cell(i++,'Missing operation '+i),elem('b',r.b+' = '+r.result));board.append(row)}}
 let keys=elem('div',undefined,'math-keypad'),controls=elem('div',undefined,'experiment-controls');let working=p.engineId==='brokencalc'?p.keys.filter(k=>k!=='='):['+','-','×','÷'];
 for(let k of working)keys.append(button(k==='-'?'−':k,()=>{if(p.engineId==='brokencalc'){if(values[sel].length<48)values[sel]+=k}else{values[sel]=k;sel=(sel+1)%cells.length}paint()}));
 controls.append(button('Undo',()=>{values[sel]=values[sel].slice(0,-1);paint()}),button('Clear this',()=>{values[sel]='';paint()}),button('Next',()=>{sel=(sel+1)%cells.length;paint()}));
 c.append(board,display,keys,controls,button('Check puzzle',()=>{
  if(!mathPassed(p,values)){feedback('At least one target or equation is not right. Keep trying; no energy or XP lost.',false);return}
  let first=!record.won;record.won=true;refresh();c.replaceChildren(elem('div','✓ Challenge solved'+(first?' · +25 XP':' · practice complete'),'bigreward'),elem('p','Return for a new puzzle whenever you like.'));returnAction('Return to world',()=>finish('Maths challenge saved.'))
 }),elem('p',p.engineId==='brokencalc'?'Use only working keys. Multiplication happens before addition. Any valid expression that reaches the target is accepted.':'Choose exactly one operator per row. Each equation has one permissible solution.','faint'));paint()
}

// A spatial-deduction challenge: no time limit, guessing penalty or hidden click traps.
function openHiddenGems(p,record,spec){
 openPanel(spec.id,spec.label);
 const c=$('content'),marks=new Map(),history=[],buttons=new Map(),modes=new Map(),board=elem('div',undefined,'gem-board'),status=elem('p','','gem-status'),clueHelp=elem('p','Tap a numbered sensor to highlight its neighbours, including diagonals.','gem-clue-help');
 let mode='gem',focus=null;
 status.setAttribute('role','status');board.setAttribute('aria-label','Hidden gems puzzle board');
 const adjacent=(a,b)=>{const [r,x]=a.split(':').map(Number),[u,v]=b.split(':').map(Number);return a!==b&&Math.abs(r-u)<=1&&Math.abs(x-v)<=1};
 const gems=()=>[...marks].filter(([,v])=>v==='gem').map(([k])=>k);
 function hint(){
  const candidates=Object.entries(p.clues).map(([k,target])=>{
   const cells=[...buttons.keys()].filter(u=>adjacent(k,u)&&!Object.hasOwn(p.clues,u));
   const marked=cells.filter(u=>marks.get(u)==='gem').length,unknown=cells.filter(u=>!marks.has(u)).length;
   return {k,target,marked,unknown,need:target-marked};
  });
  const bad=candidates.find(x=>x.need<0||x.need>x.unknown),move=candidates.find(x=>x.unknown>0&&(x.need===0||x.need===x.unknown));
  const chosen=bad||move;
  if(chosen){
   focus=chosen.k;paint();
   const {target,marked,unknown,need}=chosen;
   if(bad){feedback('Look at the highlighted sensor: its count cannot fit your current marks. Recheck those squares.',false);return}
   feedback('Look at the highlighted sensor. It counts '+target+', with '+marked+' marked and '+unknown+' unknown. How many more crystals does it need?',true);return;
  }
  const remaining=p.gemCount-gems().length,unmarked=[...buttons.keys()].filter(k=>!Object.hasOwn(p.clues,k)&&!marks.has(k)).length;
  feedback(remaining<0||remaining>unmarked?'The total cannot fit your current marks. Check the marked crystals and empty squares.':'Compare the total: '+remaining+' crystals still needed across '+unmarked+' unknown squares. Can the total tell you which are empty or filled?',remaining>=0&&remaining<=unmarked);
 }
 function paint(){
  const found=gems().length;status.textContent=found+' / '+p.gemCount+' crystals marked';
  for(const [k,b] of buttons){
   const [r,x]=k.split(':').map(Number),clue=Object.hasOwn(p.clues,k),v=marks.get(k);
   b.textContent=clue?String(p.clues[k]):v==='gem'?'◆':v==='empty'?'×':'·';
   b.className='gem-cell '+(clue?'sensor':v||'unknown')+(focus===k?' focused':focus&&adjacent(focus,k)?' neighbour':'');
   b.setAttribute('aria-label','Row '+(r+1)+', column '+(x+1)+', '+(clue?'sensor '+p.clues[k]:v==='gem'?'crystal':v==='empty'?'empty':'unknown'));
   if(clue)b.setAttribute('aria-pressed',String(focus===k));
   else b.setAttribute('aria-pressed',String(v==='gem'));
  }
  for(const [k,b] of modes)b.setAttribute('aria-pressed',String(mode===k));
  if(focus){let available=[...buttons.keys()].filter(k=>adjacent(k,focus)&&!Object.hasOwn(p.clues,k)),marked=available.filter(k=>marks.get(k)==='gem').length;clueHelp.textContent='Sensor '+p.clues[focus]+': '+marked+' crystal'+(marked===1?'':'s')+' currently marked next to it.'}
  else clueHelp.textContent='Tap a numbered sensor to highlight its neighbours, including diagonals.';
 }
 c.append(elem('div','99 STUDIO · OPTIONAL MATHS'+(record.won?' · PRACTICE':' · +25 XP FIRST COMPLETION'),'byte'),elem('p','Locate '+p.gemCount+' hidden crystals. Each number counts crystals in the eight surrounding squares, including diagonals. Numbered squares never hide crystals.','gem-rules'));
 const controls=elem('div',undefined,'gem-modes');
 for(const [k,label] of [['gem','◆ Crystal'],['empty','× Empty'],['clear','· Clear']]){let b=button(label,()=>{mode=k;paint()});modes.set(k,b);controls.append(b)}
 c.append(status,controls,board,clueHelp);
 for(let r=0;r<p.size;r++)for(let x=0;x<p.size;x++){
  const k=r+':'+x,b=button('',()=>{
   if(Object.hasOwn(p.clues,k)){focus=focus===k?null:k;paint();return}
   let before=marks.get(k)||null,after=mode==='clear'||before===mode?null:mode;
   if(before===after)return;history.push([k,before]);if(after)marks.set(k,after);else marks.delete(k);$('feedback').textContent='';$('feedback').className='feedback';paint()
  });buttons.set(k,b);board.append(b)
 }
 const actions=elem('div',undefined,'actions');
 actions.append(button('Undo',()=>{const h=history.pop();if(h){if(h[1])marks.set(h[0],h[1]);else marks.delete(h[0]);$('feedback').textContent='';$('feedback').className='feedback';paint()}}),button('Hint',hint),button('Check puzzle',()=>{
  if(gems().length!==p.gemCount){feedback('Mark exactly '+p.gemCount+' crystals before checking. No energy lost.',false);return}
  if(!mathPassed(p,gems())){feedback('Some sensor counts disagree. Tap the clues and compare their surrounding crystal counts. No energy lost.',false);return}
  const first=!record.won;record.won=true;refresh();c.replaceChildren(elem('div','✓ Crystals recovered'+(first?' · +25 XP':' · practice complete'),'bigreward'),elem('p','Return for a fresh sensor grid whenever you like.'));returnAction('Return to world',()=>finish('Maths challenge saved.'));$('close').focus({preventScroll:true})
 }));c.append(actions);paint()
}

function openMathChallenge(id){
 const final=id==='finalMath',spec=final?FINALE_MATH_SPEC:MATH_BY_ID[id],record=final?state.finale.math:mathRecord(id);if(final?!finalReady():!mathUnlocked(id))return;
 let p;try{p=nextMathPuzzle(spec,final?2:chapterNo,state.arc.seed,record);save()}catch(e){openPanel(id,spec.label);$('content').append(elem('p',e.message));return}
 if(p.engineId==='mathsmines')return openHiddenGems(p,record,spec);
 if(['brokencalc','operationgrid'].includes(p.engineId))return openExtraMath(p,record,spec);
 openPanel(id,spec.label);let c=$('content'),board=elem('div',undefined,'math-board'),cells=[],values=[],selected=0,info=elem('p','','math-note'),wasWon=record.won,diamondCards=[],diamondTabs=[];
 c.append(elem('div',final?'99 STUDIO · TRANSFER CALIBRATION':'99 STUDIO · OPTIONAL MATHS'+(wasWon?' · PRACTICE':' · +25 XP FIRST COMPLETION'),'byte'));
 if(p.engineId==='numberwheels')c.append(elem('p','Multiply the two side numbers for the top. Add them for the bottom. '+(chapterNo>=3?'Either side order works. ':'' )+'Tap a blank, then use the keypad.','math-diamond-rules'));
 else c.append(speaker('Byte',spec.task),elem('p',p.instruction),elem('p','Tap a missing value, then enter it with the keypad. No timer. A new puzzle is generated each time you enter.','faint'));
 function refreshCells(){for(let i=0;i<cells.length;i++){let b=cells[i];b.textContent=values[i]||'□';b.classList.toggle('selected',i===selected);b.setAttribute('aria-pressed',String(i===selected));b.setAttribute('aria-label',b.dataset.name+(values[i]?', '+values[i]:', blank'))}info.textContent=values.filter(x=>x!=='').length+'/'+cells.length+' filled';for(let i=0;i<diamondCards.length;i++){let active=diamondCards[i].contains(cells[selected]);diamondCards[i].hidden=!active;diamondTabs[i].setAttribute('aria-pressed',String(active))}}
 function blank(label){let i=cells.length,b=button('□',()=>{selected=i;refreshCells()});b.className='math-cell blank';b.dataset.name=label;cells.push(b);values.push('');return b}
 function given(v){return elem('span',String(v),'math-cell given')}
 function cell(v,label){return v===null?blank(label):given(v)}
 if(p.engineId==='arithmagon'){
  let triangle=elem('div',undefined,'math-triangle');
  const coords=[[50,13],[84,82],[16,82]],names=['A','B','C'];
  function tile(v,name,x,y,corner){let wrap=elem('div',undefined,'math-triangle-tile'+(corner?' corner':''));wrap.style.left=x+'%';wrap.style.top=y+'%';wrap.append(elem('small',name),cell(v,name));triangle.append(wrap)};
  p.displayCorners.forEach((v,i)=>tile(v,names[i],...coords[i],true));
  p.links.forEach((l,i)=>{let a=coords[l.a],b=coords[l.b];tile(p.displayLinks[i],names[l.a]+(l.operation==='multiply'?' × ':' + ')+names[l.b],(a[0]+b[0])/2,(a[1]+b[1])/2,false)});
  board.append(triangle)
 }else if(p.engineId==='numberwheels'){
  board.classList.add('math-diamonds');const nav=elem('div',undefined,'math-diamond-nav');board.append(nav);
  for(let [i,d] of p.items.entries()){
   let card=elem('div',undefined,'math-diamond');
   card.append(elem('b','RECORD '+(i+1),'math-diamond-title'));
   for(let [k,label] of [['top','Product (×)'],['left','Left'],['right','Right'],['bottom','Sum (+)']]){
    let wrap=elem('div',undefined,'math-diamond-'+k);
    wrap.append(elem('small',label),cell(d.hidden.includes(k)?null:d[k],'Record '+(i+1)+' '+label));card.append(wrap);
   }const first=cells.findIndex(b=>card.contains(b));const tab=button('Record '+(i+1),()=>{selected=first;refreshCells()});nav.append(tab);diamondTabs.push(tab);diamondCards.push(card);board.append(card)
  }
 }else if(p.engineId==='symbols'){
  for(let e of p.equations)board.append(elem('div',e.text,'math-symbol-equation'));
  for(let name of p.names){let line=elem('div',undefined,'math-balance-row');line.append(elem('b',name+' ='),blank('Value of '+name));board.append(line)}
 }else if(p.engineId==='numbertrail'){
  board.classList.add('math-trail');for(let row=0;row<3;row++){
   let strip=elem('div',undefined,'math-trail-row '+(row%2?'reverse':'forward'));
   for(let col=0;col<4;col++){let i=row*4+col,slot=elem('div',undefined,'math-trail-slot');slot.append(elem('small',String(i+1)),cell(p.displayValues[i],'Step '+(i+1)));strip.append(slot)}
   board.append(strip)
  }
 }else if(p.engineId==='pyramid'){
  board.classList.add('math-pyramid');for(let [r,row] of p.rows.entries()){let line=elem('div',undefined,'math-pyramid-row');for(let [col,v] of row.entries())line.append(cell(p.missingSet.includes(r+':'+col)?null:v,'Layer '+(r+1)+', brick '+(col+1)));board.append(line)}
 }else if(p.engineId==='functionmachine'){
  let ops=elem('div',undefined,'math-ops');ops.append(elem('b','IN'));for(let op of p.operations)ops.append(elem('span','→'),elem('b',op.op+' '+op.value));ops.append(elem('span','→'),elem('b','OUT'));board.append(ops);
  for(let [i,r] of p.rows.entries()){let line=elem('div',undefined,'math-machine-row');line.append(cell(r.hide==='input'?null:r.input,'Row '+(i+1)+' input'),elem('span','→'),cell(r.hide==='output'?null:r.output,'Row '+(i+1)+' output'));board.append(line)}
 }else for(let [i,row] of p.rows.entries()){let line=elem('div',undefined,'math-balance-row'),[left,right]=row.display.split('□');line.append(elem('span',left),blank('Equation '+(i+1)),elem('span',right));board.append(line)}
 let keypad=elem('div',undefined,'math-keypad'+(p.engineId==='numberwheels'?' math-diamond-keypad':'')),tools=elem('div',undefined,'actions');
 function digit(d){if(values[selected].length<4)values[selected]+=String(d);refreshCells()}
 for(let d=1;d<=9;d++)keypad.append(button(String(d),()=>digit(d)));
 keypad.append(button('⌫',()=>{values[selected]=values[selected].slice(0,-1);refreshCells()}),button('0',()=>digit(0)),button('Next',()=>{selected=(selected+1)%cells.length;refreshCells();cells[selected].focus({preventScroll:true})}));
 let test=button('Check puzzle',()=>{
  if(values.some(x=>x==='')){feedback('Fill every missing value before checking.',false);return}
  if(!mathPassed(p,values)){
   if(p.engineId==='numberwheels'){feedback('Check each record: multiply the two sides for the top, add them for the bottom. No energy lost.',false);return}
   let expected=mathTargetValues(p),wrong=values.filter((v,i)=>Number(v)!==expected[i]).length;feedback(wrong+' '+(wrong===1?'value needs':'values need')+' another look. Check '+(p.engineId==='pyramid'?'the two bricks directly below each total.':p.engineId==='numbertrail'?'the rule as you move along the numbered trail.':p.engineId==='functionmachine'?'each stage, or work backwards from the output.':p.engineId==='arithmagon'?'the two corner values on each link.':p.engineId==='symbols'?'the first equation, then use its value in the next.':'that both sides of the equation are equal.')+' No energy lost.',false);return
  }
  let first=!record.won;record.won=true;refresh();if(final){c.replaceChildren(elem('div','✓ Maths signal verified','bigreward'),elem('p',finaleSolvedMessage('math')));returnAction('Return to world',()=>finish('Transfer calibration saved.'));return}c.replaceChildren(elem('div','✓ Challenge solved'+(first?' · +25 XP':' · practice complete'),'bigreward'),elem('p','Nice work. You can return for a different puzzle whenever you like.'));returnAction('Return to world',()=>finish('Maths challenge saved.'));$('close').focus({preventScroll:true})
 });
 tools.append(test,button('Clear all',()=>{values.fill('');selected=0;refreshCells()}));c.append(board,info,keypad,tools);refreshCells()
}
function mathsList(c){
 const here=dungeonAt();c.append(elem('div','MATHS CHALLENGES · '+mathCount()+'/'+MATH_STATIONS.length,'byte'),elem('p','Extra Σ stations in the wings. Fresh puzzle on every visit; first completion earns XP.','faint'));
 for(let s of MATH_STATIONS){let o=byId[s.id],card=elem('div',undefined,'field-card math-card');card.append(elem('b',s.label),elem('p',DUNGEONS[s.wing].name+' · '+(mathDone(s.id)?'Completed · replay available':mathUnlocked(s.id)?'Ready to try':'Unlocks after the '+(s.tier===1?'first':'second')+' wing lock'),'faint'));
  if(here===s.wing&&mathUnlocked(s.id))card.append(button(mathDone(s.id)?'Replay challenge':'Walk to challenge',()=>{closePanel();goTo(o)}));
  c.append(card)
 }
}
function fieldList(c){
 c.append(elem('div','FIELD CHECKS · '+fieldCount()+'/'+FIELD_STATIONS.length,'byte'),elem('p','Visit the ? markers for two quick, topic-related questions, then return for unused questions. Optional and separate from the main mission.','faint'));
 for(let spec of FIELD_STATIONS){
  let o=byId[spec.id],r=fieldRecord(spec.id),card=elem('div',undefined,'field-card');
  card.append(elem('b',spec.label),elem('p',roomAt(o)+' · '+spec.topic+(spec.pool.some(id=>isCodingCheck(QMAP[id]))?' · Coding terminal':'')+' · '+(fieldDone(spec.id)?'Complete · '+(fieldRemaining(spec.id).length?fieldRemaining(spec.id).length+' fresh checks available':'all questions seen'):fieldUnlocked(spec.id)?(r.answered.length+'/'+r.ids.length+' checks'):'Unlocks after the related main task'),'faint'));
  if(!dungeonAt()&&available(spec.id)&&(!fieldDone(spec.id)||fieldRemaining(spec.id).length))card.append(button(fieldDone(spec.id)?'Walk to practice':'Walk to check',()=>{closePanel();goTo(o)}));
  c.append(card)
 }
}
function openExpeditions(){
 openPanel('expeditions','OPTIONAL EXPEDITIONS');let c=$('content'),here=dungeonAt(),access=wingAccess();
 c.append(elem('div','MAIN MISSION '+coreCount()+'/14 · WINGS '+wingCount()+'/2 · ARCADES '+arcadeCount()+'/2','byte'),elem('p','Two six-room wings are separate adventures. Restore their locks and robots, collect upgrades and repair a mystery arcade cabinet in each wing. You can explore before or after the main mission.','faint'));
 for(let k of ['store','archive']){
  let d=DUNGEONS[k],b=bays.find(a=>a.k===k),card=elem('div',undefined,'expedition-card '+k),unlocked=available(k+'Enter'),stage=state.arc.cleared[b.i]||0;
  card.append(elem('div',d.name.toUpperCase(),'byte'),elem('p',state[k+'Reward']?'Upgrade recovered · '+d.reward:state[k+'Visited']?'Repair tasks '+dungeonCount(k)+'/4 · '+d.reward+' to recover':unlocked?(access.fresh.includes(k)?'Newly unlocked · ':'Ready to explore · ')+d.reward+' to find':'Locked · '+(k==='store'?(IS_MEMORY?'choose a data record first':IS_CONTROL?'choose a control mission first':IS_PROCESSOR?'choose a program job first':'choose a power source first'):(IS_MEMORY?'complete the array workbench first':IS_CONTROL?'complete the event workbench first':IS_PROCESSOR?'complete the block workbench first':'complete the hardware lab first'))),elem('p',state.arc.online[b.i]?titles[b.game]+' · '+stage+'/3 stages cleared':'Mystery arcade · salvage the parts and restore the cabinet','faint'));
  if(here===k){card.append(elem('p',dungeonMessage(k),'faint'));if(!state[k+'Reward'])card.append(button('Walk to next repair',()=>{closePanel();goTo(coreObjective())}));card.append(button('Arcade inventory & parts',()=>rack(b,false)),button('Walk to exit',()=>{closePanel();goTo(byId[k+'Return'])}))}
  else if(here){card.append(elem('p','Return to the main station to visit this wing.','faint'))}
  else{let walk=button('Walk to '+d.name,()=>{closePanel();goTo(byId[k+'Enter'])});walk.disabled=!unlocked;card.append(walk)}
  c.append(card)
 }
 fieldList(c);mathsList(c);
}
function journal(){openPanel('journal','FIELD JOURNAL');let c=$('content');if(state[EXPERIMENT.gate])c.append(button('Walk to '+(IS_MEMORY?'Array Inspector':IS_CONTROL?'Decision Simulator':IS_PROCESSOR?'Step Debugger':'Supply Switchboard'),()=>{closePanel();goTo(byId[EXPERIMENT.id])}));c.append(button('Exploration map',openExploration),button('Wings & arcades',openExpeditions),button('Chapters',chapterMenu));let charge=button('Recharge at checkpoint',()=>{closePanel();recharge(false)});charge.disabled=state.cells===3;c.append(elem('p','Suit '+state.cells+'/3 · Game hazards only. Step off striped vents and out of orange squares before the bar drains. Recharging returns you to safety.','faint'),charge);if(collection.unseen)c.append(elem('div','★ New wardrobe reward!','bigreward'));c.append(button('Wardrobe & companions · '+(collection.suits.length+collection.pets.length-1)+'/'+(SUITS.length+PETS.length-1),wardrobePanel));
 if(state.complete)c.append(button('Replay ending',()=>completion(true)));
 if(finalReady()&&!dungeonAt())c.append(button('Transfer chamber · '+finalCount()+'/4 signals',()=>{closePanel();goTo(byId.finalEntry)}));
 else if(!dungeonAt())c.append(button('Guide to main task',()=>{closePanel();guide()}));
 let current=bays.find(b=>b.k===dungeonAt());
 if(current){c.append(elem('p','You are in '+DUNGEONS[current.k].name+'. '+dungeonMessage(current.k),'card'));if(!state[current.k+'Reward'])c.append(button('Walk to next repair',()=>{closePanel();goTo(coreObjective())}));c.append(button('Walk to station exit',()=>{closePanel();goTo(byId[current.k+'Return'])}),button('Arcade inventory · '+current.room.label,()=>rack(current,false)))}
 else c.append(elem('p','Mystery arcades · Enter Emergency Stores or Signal Archive. Open the Journal inside to track parts and find the cabinet.','card'));
 for(let b of bays)if(state.arc.online[b.i]){
  let n=state.arc.cleared[b.i];c.append(elem('p',titles[b.game]+' · '+(n===3?'★ Retro Champion · +75 XP':n+'/3 cleared · Win all three for +75 XP'),n===3?'bigreward':'card'))
 }
 excursionList(c);fieldList(c);mathsList(c);
 c.append(elem('p',saveOK?'Progress saves on this device.':'Storage is unavailable. Keep the game open to continue.','faint'));
 if(IS_MEMORY){c.append(memoryDiagram());for(let [label,flag]of memoryChecklist())c.append(elem('div',(flag?'✓ ':'□ ')+label,'card'));c.append(elem('p','Data experiments are virtual; RAM and flash are physically on the main processor, not separate chips.','faint'),roadmap());return}
 if(IS_CONTROL){c.append(controlDiagram());if(state.complete)c.append(controlReport());for(let [label,flag]of controlChecklist())c.append(elem('div',(flag?'✓ ':'□ ')+label,'card'));c.append(elem('p','Separate chapter save · two optional wings · fresh puzzle seeds and arcade choices.','faint'),roadmap());return}
 if(IS_PROCESSOR){c.append(processorDiagram());if(state.complete)c.append(processorReport());let labels=[['Repair kit',state.toolkit],['Depot access',state.bridge],['Counting job',state.source],['Working code',state.io],['Data rover',state.botA],['USB / SWD',state.selector],['Target flash',state.reg],['Flash bot',state.botB],['Processor access',state.rail],['CPU',state.target],['Execution diagnostic',state.quiz],['RAM',state.interface],['Power-cycle test',state.usbquiz],['Program online',state.complete]];for(let [n,ok]of labels)c.append(elem('div',(ok?'✓ ':'□ ')+n,'card'));c.append(elem('p','The two optional wings have their own puzzle seed, salvage and arcade cabinet for this chapter. Progress is saved separately from Chapter 1.','faint'),roadmap());return}
 let a=elem('div',undefined,'panel-art');a.append(picture('board-back-top-256','Educational rear view of the V2 micro:bit'),elem('p','Real board view. Locations are approximate in the original model; the power-path connections are verified. Our rooms are a fictional learning representation.'));c.append(a,diagram());if(state.complete)c.append(report());let items=[['Source selected',!!state.source],['Protection inspected',state.selector],['Regulator restored',state.reg],['Target processor checked',state.target],['Interface processor checked',state.interface],['Repair kit',state.toolkit],['Auxiliary conduit',state.bridge],['Hardware lab',state.io],['Dual-rail monitor',state.rail],['Processor diagnostic',state.quiz],['USB diagnostic',state.usbquiz],['Protection rover',state.botA],['Monitor robot',state.botB],['Optional interface bot',state.botC],['Spare fuse',state.storeSpare],['Data module',state.archiveSpare],['Portable lamp',state.vault],['Scanner upgrade',state.scanner],['Spare component',state.cache],['Stores power cell',state.storeParts],['Archive power cell',state.archiveParts],['Emergency Stores: floodlight',state.storeReward],['Signal Archive: remote repair module',state.archiveReward],['Power schematic + code-console access',state.complete]];for(let [title,ok]of items)c.append(elem('div',(ok?'✓ ':'□ ')+title,'card'));c.append(elem('p','Optional dungeons: find the amber hatch in the Spare Lamp Vault after connecting power, and the blue hatch in the Scanner Vault after the hardware lab. Each has its own repair sequence and reward. No dungeon is required for completing Chapter 1.','faint'),roadmap())}
function report(){
 let a=elem('div',undefined,'card');
 a.append(elem('div','POWER SCHEMATIC · V2.21','byte'),elem('p',state.source==='usb'?'USB J3 → R13 → D51':'Battery J2 → D59 → D57'),elem('p','Combined supply → regulator U3 → both chips'),elem('p','U2 runs your program. U5 handles USB data. The battery pack supplies power only.'));
 let lamp=elem('div',undefined,'railtest lit'),active=true;
 lamp.append(elem('span',undefined,'led-dot'),elem('b','U2 on'),elem('span',undefined,'led-dot'),elem('b','U5 on'));
 let test=button('Disconnect simulated supply',()=>{
  active=!active;lamp.className='railtest'+(active?' lit':'');
  lamp.children[1].textContent='U2 '+(active?'on':'off');lamp.children[3].textContent='U5 '+(active?'on':'off');
  test.textContent=active?'Disconnect simulated supply':'Reconnect simulated supply'
 });
 a.append(lamp,test);
 return a
}
function completion(replay=false){
 if(IS_MEMORY)return memoryCompletion(replay);if(IS_CONTROL)return controlCompletion(replay);if(IS_PROCESSOR)return processorCompletion(replay);
 state.complete=true;openPanel('complete','CHAPTER 01 · POWER RESTORED');
 let c=$('content'),a=elem('div',undefined,'story-frame');
 a.classList.add('heartFrame');a.append(picture('story-restored','Restored micro:bit showing a red heart beside the exploration rover'));
 let finds=['vault','cache','scanner','botC','storeReward','archiveReward','storeSpare','archiveSpare','storeParts','archiveParts'].filter(id=>state[id]).length;
 c.append(a,storyDialogue([['You','Look, the heart is glowing!'],['Byte','Both chips have power. I’m calling the rover now…']]),elem('div','STATION 07   ▰▰▰   ONLINE     /     ROVER   · · ·','signal'),
  storyDialogue([['You','Still no answer. Power alone isn’t enough, is it?'],['Byte','Right. Something is wrong with its program. Next stop: the Processor Core!']]),
  elem('div','Power schematic recovered · Code console access'+(replay?'':' · +50 XP'),'bigreward'),
  elem('p',xp()+' XP · 14/14 tasks · Transfer signals '+finalCount()+'/4 · '+finds+'/10 extras'+(finds===10?' · All ten salvage finds recovered.':' · Use the Journal to track the rest.')),
  report(),elem('p','Main mission complete. Wings '+wingCount()+'/2 · Arcades '+arcadeCount()+'/2 · Field checks '+fieldCount()+'/'+FIELD_STATIONS.length+'.','card'),button('Explore wings & arcades',openExpeditions),button('Continue to Chapter 2 · Processor Core',()=>chapterSwitch(2)),elem('p','Your Power Station progress is saved. Return at any time using Journal → Chapters.','faint'),roadmap())
 returnAction('Explore the repaired station',()=>finish('Chapter complete. Your schematic is in the Journal.'));
}
// CHAPTER 2: shared station runtime, processor-specific mission panels.
// A limited, transparent simulator; it does not compile or flash real hardware.
function chapterSwitch(n){
 save();
 try{localStorage.setItem('ttc-lostsignal-active-chapter',String(n))}catch{}
 const url=new URL('./',location.href);url.searchParams.set('chapter',String(n));location.replace(url.href)
}
function chapterMenu(){
 openPanel('chapters','STATION LOG · CHAPTERS');let c=$('content');
 c.append(speaker('Byte','Each chapter has its own saved position, tasks, map and optional wings. Your outfits and companions travel with you.'));
 let started=false,unlocked=false,started3=false,unlocked3=false,started4=false,unlocked4=false;try{started4=!!localStorage.getItem('ttc-lostsignal-chapter4-v1');unlocked4=JSON.parse(localStorage.getItem('ttc-lostsignal-chapter3-v1'))?.complete===true||collection.suits.includes('controller');started3=!!localStorage.getItem('ttc-lostsignal-chapter3-v1');unlocked3=JSON.parse(localStorage.getItem('ttc-lostsignal-chapter2-v1'))?.complete===true||collection.suits.includes('coder');started=!!localStorage.getItem('ttc-lostsignal-chapter2-v1');unlocked=JSON.parse(localStorage.getItem('ttc-lostsignal-chapter1-expanded-v2'))?.complete===true||localStorage.getItem('ttc-lostsignal-processor-unlocked')==='yes'||collection.suits.includes('commander')}catch{}
 for(let [i,title] of chapters.entries()){
  let n=i+1,b=button(String(n).padStart(2,'0')+'  '+title+(n===chapterNo?' · current':n>4?' · coming later':''),()=>chapterSwitch(n));
  b.disabled=n===chapterNo||n>4||n===4&&!unlocked4&&!started4||n===2&&!unlocked&&!started||n===3&&!unlocked3&&!started3;c.append(b)
 }
 if(chapterNo===2&&!unlocked3&&!started3)c.append(elem('p','Complete Processor Core to unlock the Control Room.','faint'));
 if(chapterNo===1&&!unlocked&&!started)c.append(elem('p','Restore power in Chapter 1 to unlock Processor Core.','faint'));
}
function processorIntro(){
 openPanel('intro','INCOMING TRANSMISSION · 02',true);let c=$('content'),a=elem('div',undefined,'story-frame');
 a.append(picture('story-restored','Powered micro:bit beside the silent rover'));c.append(a,storyDialogue([['You','The power is back, but the rover still won’t move. What’s wrong?'],['Byte','Its counting program is missing. Power is only half the story!'],['You','So we have to give the processor instructions.'],['Byte','Exactly. Find the kit, rebuild the counter, then follow the program into the main chip and test it.']]),elem('p','This is a fictional station inspired by the functional parts of micro:bit V2.21. It is not the physical layout of the silicon.','faint'),button('Enter Processor Core',()=>{state.intro=true;finish('Find the kit. Tap Guide if you need a hand.')}));
}
function processorStep(){return state.source==='battery'?2:1}
function processorGoal(){return processorStep()===2?'count pairs of supplies':'count each supply'}
function processorChoice(id){
 let step=id==='battery'?2:1;
 openPanel(id,'PROGRAM WORKBENCH');let c=$('content');
 c.append(speaker('Byte',step===1?'Choose a counter for single supply items. A press records one item.':'Choose a counter for pairs of supply items. Each press records two items.'),elem('p','Both jobs use the same real programming path. Your choice changes what the code needs to do.'),button(step===1?'Choose single count':'Choose pair count',()=>{state.source=id;finish('Program job selected. +25 XP. Visit the Block Workbench.')}));
}

function normalCode(a){const used=new Set();return Array.from({length:3},(_,i)=>{let id=a?.[i];if(!CODE_TILES.some(t=>t.id===id)||used.has(id))return null;used.add(id);return id})}
function trialCode(slots,events){
 let n=0,shown=null,log=[],started=false;
 function exec(ids){for(let id of ids){let t=CODE_TILES.find(p=>p.id===id);if(!t)continue;if(t.kind==='set')n=t.value;else if(t.kind==='change')n+=t.value;else if(t.kind==='show')shown=n;log.push({id,count:n,shown})}}
 exec([slots[0]]);started=true;let initial=n,initialShown=shown,outputs=[];
 for(let e of events){if(e==='A')exec(slots.slice(1));outputs.push({value:n,shown})}
 return {initial,initialShown,outputs,log,started}
}
function workingCode(slots,step){
 if(slots.some(id=>id===null))return false;
 let r=trialCode(slots,['A','B','A']);
 return r.initial===0&&r.outputs.every((v,i)=>v.value===[step,step,step*2][i]&&v.shown===v.value)&&slots[0]==='zero';
}
function processorCodeText(slots,view){
 const b=id=>CODE_TILES.find(t=>t.id===id);
 function line(id){let t=b(id);if(!t)return view==='pseudo'?'    [empty slot]':'    // empty slot';if(view==='pseudo')return '    '+(t.kind==='set'?'SET count TO '+t.value:t.kind==='change'?'CHANGE count BY '+t.value:'SHOW NUMBER count');return '    '+(t.kind==='set'?'count = '+t.value:t.kind==='change'?'count += '+t.value:'basic.showNumber(count)')}
 return view==='pseudo'?['ON START',line(slots[0]),'END ON START','WHEN BUTTON A PRESSED DO',...slots.slice(1).map(line),'END WHEN'].join('\n'):['let count = 0',line(slots[0]),'input.onButtonPressed(Button.A, function () {',...slots.slice(1).map(line),'})'].join('\n')
}
function processorCodeConsole(body,onDone){
 let selected=null,view='blocks',preview=false,slots=state.code=normalCode(state.code),testing=false,runCount=0,events=[];
 let board=elem('div',undefined,'code-editor'),palette=elem('div',undefined,'code-palette'),show=elem('div',undefined,'code-board'),out=elem('div','Waiting for test','logScreen'),status=elem('p','Choose a block and tap an empty slot, or drag it there.'),tabs=elem('div',undefined,'actions'),code=elem('pre',undefined,'code-text');
 let test=button('Test program',()=>begin()),runA=button('Press A',()=>event('A')),runB=button('Press B',()=>event('B')),restart=button('Reset simulation',()=>begin()),go=button('Save working program',()=>{if(!workingCode(slots,processorStep())){feedback('The diagnostic must pass before the program can be saved.',false);return}state.code=normalCode(slots);state.testedIO=true;save();onDone()});
 runA.disabled=runB.disabled=restart.disabled=true;go.disabled=true;
 function changed(){testing=false;events=[];go.disabled=true;runA.disabled=runB.disabled=restart.disabled=true;out.textContent='Program edited';$('feedback').textContent='';save();paint()}
 function put(i,id){if(!CODE_TILES.some(t=>t.id===id))return;let old=slots.indexOf(id);if(old>=0)slots[old]=null;slots[i]=id;selected=null;changed()}
 function paint(){
  board.replaceChildren();palette.replaceChildren();
  for(let t of CODE_TILES){let b=button(t.label,()=>{selected=selected===t.id?null:t.id;paint()});b.className='code-block '+t.color+(selected===t.id?' code-selected':'');b.draggable=true;b.setAttribute('aria-pressed',selected===t.id);b.ondragstart=e=>e.dataTransfer.setData('text/plain',t.id);if(slots.includes(t.id))b.classList.add('placed');palette.append(b)}
  function holder(i){let t=CODE_TILES.find(x=>x.id===slots[i]),b=button(t?t.label:'＋ Drop block',()=>{if(selected)put(i,selected);else if(t){slots[i]=null;changed()}else status.textContent='Select a block first, then tap this slot.'});b.className='code-slot '+(t?'filled '+t.color:'');b.setAttribute('aria-label',(i===0?'On start':'On A pressed')+' slot '+(i===0?1:i)+': '+(t?t.label:'empty'));b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();put(i,e.dataTransfer.getData('text/plain'))};if(t){b.draggable=true;b.ondragstart=e=>e.dataTransfer.setData('text/plain',t.id)}return b}
  let start=elem('div',undefined,'code-event'),active=elem('div',undefined,'code-event input-event');
  start.append(elem('div','on start','code-head'),holder(0));active.append(elem('div','on button A pressed','code-head'),holder(1),holder(2));board.append(start,active);
  code.textContent=processorCodeText(slots,view);code.hidden=view==='blocks';board.hidden=view!=='blocks';palette.hidden=view!=='blocks';test.disabled=slots.some(i=>!i);
  status.textContent=selected?'Selected: '+CODE_TILES.find(t=>t.id===selected).label+'. Tap a slot.':'Choose a block and tap a slot. Tap a placed block to remove it.';
 }
 function begin(){if(slots.some(i=>!i))return;testing=true;events=[];go.disabled=true;runA.disabled=runB.disabled=restart.disabled=false;let r=trialCode(slots,[]);out.textContent='RAM count: '+r.initial+'   ·   Display: '+(r.initialShown??'blank');feedback('Startup has run. Try A, B and A, in that order.',true)}
 function event(e){if(!testing)return;if(events.length>=8){begin();return}events.push(e);let r=trialCode(slots,events),v=r.outputs.at(-1);out.textContent='RAM count: '+v.value+'   ·   Display: '+(v.shown??'blank');if(events.join('')==='ABA'&&workingCode(slots,processorStep())){go.disabled=false;feedback('Diagnostic passed: A adds '+processorStep()+', B leaves the count alone, and the display follows the value.',true)}else if(events.length>=3){feedback('Expected A, B, A to give '+processorStep()+', '+processorStep()+', '+(processorStep()*2)+'. '+(events.join('')==='ABA'?'Check the blocks and try again.':'Reset the simulation and test those three presses.'),false)}}
 for(let [id,label] of [['blocks','Blocks'],['pseudo','Pseudocode'],['js','MakeCode JavaScript']])tabs.append(button(label,()=>{view=id;paint()}));
 show.append(out,elem('div','SIMULATED micro:bit · A and B','byte'),runA,runB,restart);
 body.append(elem('p','Build a program to '+processorGoal()+'. At startup the count must be zero. Each A click adds '+processorStep()+' and displays the new count; B does nothing.'),tabs,board,palette,code,status,test,show,go,elem('p','Training blocks model real MakeCode instructions. This simulator executes the chosen blocks locally; it does not download to a real board.','faint'));paint()
}
function processorQuiz(group){
 const titles=IS_MEMORY?{io:'ARRAY WORKBENCH',quiz:'DATA DIAGNOSTIC',usbquiz:'MEMORY DIAGNOSTIC'}:IS_CONTROL?{io:'EVENT WORKBENCH',quiz:'LOGIC DIAGNOSTIC',usbquiz:'CONTROL DIAGNOSTIC'}:{io:'BLOCK WORKBENCH',quiz:'EXECUTION DIAGNOSTIC',usbquiz:'WORKING MEMORY DIAGNOSTIC'};
 openPanel(group,titles[group]);let c=$('content'),body=elem('div'),ids=ACTIVE_GROUPS[group];c.append(body);
 function show(){body.replaceChildren();$('feedback').textContent='';let i=ids.findIndex(id=>!state.answers.includes(id));if(i<0){state[group]=true;refresh();body.append(elem('div','✓ '+ids.length+' checks passed · +'+(10*ids.length)+' XP','bigreward'));returnAction('Return to world',()=>finish('Diagnostic complete. Follow the next station objective.'));$('close').focus({preventScroll:true});return}
 let q=QMAP[ids[i]];body.append(elem('div','CHECK '+(i+1)+' / '+ids.length,'byte'),elem('p',q.question));if(q.code)body.append(elem('pre',q.code,'code-text'));
 function accept(){if(!state.answers.includes(q.id))state.answers.push(q.id);refresh();body.querySelectorAll('button').forEach(b=>b.disabled=true);feedback(q.explanation,true);body.append(button(i+1===ids.length?'Finish checks':'Next check',show))}
 if(q.type==='drag-drop')patchPanel(q,body,accept);
 else if(q.type==='multiple-choice'){let opts=elem('div',undefined,'choices'),order=q.options.map((_,j)=>j),shift=(i+group.length)%order.length;for(let j of order.slice(shift).concat(order.slice(0,shift)))opts.append(button(q.options[j],()=>{if(j===q.correct)accept();else feedback(q.hint,false)}));body.append(opts)}
 }
 if(IS_MEMORY&&group==='io'&&!state.testedIO)memoryArray(body,()=>{state.testedIO=true;save();show()});
 else if(IS_MEMORY)show();
 else if(IS_CONTROL&&group==='io'&&!state.testedIO)controlEvents(body,()=>{state.testedIO=true;save();show()});
 else if(IS_CONTROL)show();
 else if(group==='io'&&!state.testedIO)processorCodeConsole(body,show);
 else if(group==='usbquiz'&&!state.testedUSB)memoryCycle(body,()=>{state.testedUSB=true;save();show()});
 else show()
}
function processorDiagram(){
 let v=elem('div',undefined,'pathdiagram');for(let [label,live] of [['Computer',!!state.source],['USB → U5',state.selector],['SWD → U2',state.selector],['Flash',state.reg],['CPU + RAM',state.target&&state.interface]]){if(v.children.length)v.append(elem('span','→','arrow'));v.append(elem('div',label,'pathnode '+(live?'live':'')))}return v
}
function processorTrace(){
 openPanel('selector','FOLLOW PROGRAM DATA');let c=$('content');
 c.append(speaker('Byte','The USB connector leads to the interface processor U5, which uses SWD to program the main chip U2. Power is already restored. Data follows a different path.'),elem('p','Trace the program from the computer towards target flash. SWD is a programming and debug connection, not an ordinary user data bus.'));
 let path=elem('div',undefined,'tracepath'),steps=['Computer','USB J3','Interface U5 / DAPLink','SWD','Target U2 / flash'],i=0;
 for(let [j,n] of steps.entries()){if(j)path.append(elem('span','→','trace-arrow'));let b=button(n,()=>{if(j!==i){feedback('Follow the data path from the computer, one step at a time.',false);return}b.classList.add('traced');b.disabled=true;i++;if(i===steps.length){state.selector=true;refresh();feedback('Path linked. +25 XP. The target can receive its program.',true);returnAction('Continue to flash',()=>finish('Follow the program to the flash programmer.'))}else feedback(n+' linked.',true)});path.append(b)}
 c.append(path)
}
function processorFlash(){
 openPanel('reg','FLASH PROGRAMMER · U2');let c=partPanel('','cpu-qfn-128','Main nRF52833 processor','Flash is memory inside the target chip. It stores the program even when power is removed. U2 has 512 KiB of physical flash; some is used by the runtime. The interface chip programs it using SWD.');
 c.append(processorDiagram(),elem('pre',processorCodeText(state.code,'pseudo'),'code-text'),button('Transfer repaired program',()=>{if(!workingCode(normalCode(state.code),processorStep())){feedback('Return to the Block Workbench to save a working program.',false);return}state.reg=true;finish('Program saved to target flash. +25 XP. Repair the maintenance bot and bus access lock.')}))
}
function processorChip(id){
 let cpu=id==='target';openPanel(id,cpu?'CORTEX-M4 CORE':'RAM WORKSPACE');
 let c=partPanel('','cpu-qfn-128','Target nRF52833 SoC',cpu?'The Cortex-M4 CPU executes instructions. Flash and RAM sit inside the same chip. The blocks you assemble are translated into machine instructions; a high-level block can require many instructions.':'RAM holds working values while the program runs. The target has 128 KiB of physical RAM, but the runtime uses some of it. It is not a separate component.');
 let display=elem('div','READY · count 0','logScreen'),n=0,step=processorStep(),b=button(cpu?'Execute button A event':'Set a working value',()=>{n+=step;display.textContent=(cpu?'CPU executes CHANGE · ':'RAM stores count = ')+n;verify.disabled=false;feedback(cpu?'The CPU ran the event instructions and updated the working value.':'The named variable now contains a different value.',true)}),verify=button(cpu?'Verify execution':'Verify RAM',()=>{state[id]=true;finish((cpu?'CPU verified.':'RAM verified.')+' +25 XP. Try the diagnostic terminal.');});verify.disabled=true;c.append(display,b,verify)
}
function memoryCycle(body,done){
 let n=0,power=true,stage=0,screen=elem('div','FLASH · program stored','logScreen'),work=elem('p','RAM count: 0'),step=processorStep();
 let a=button('Press A',()=>{if(!power)return;n+=step;work.textContent='RAM count: '+n+' · Display: '+n;if(stage===0){stage=1;off.disabled=false}if(stage===3){stage=4;go.disabled=false}});
 let off=button('Remove simulated power',()=>{if(stage!==1)return;stage=2;power=false;n=null;work.textContent='RAM unavailable · working value lost';screen.textContent='FLASH · program retained';off.disabled=true;a.disabled=true;on.disabled=false;feedback('Flash retains the program. The working value is lost without power.',true)});
 let on=button('Restore power',()=>{if(stage!==2)return;stage=3;power=true;n=0;work.textContent='RAM count: 0 · startup reran';screen.textContent='FLASH · same program';a.disabled=false;on.disabled=true;feedback('The stored program restarted and initialized count to zero. Press A again.',true)});
 let go=button('Begin diagnostic checks',done);off.disabled=on.disabled=go.disabled=true;
 body.append(speaker('Byte','Try the counter, remove simulated power, restore it, and test again. Notice what happened to the program and its working number.'),screen,work,a,off,on,go,elem('p','This is simulated power cycling only. Do not disconnect or alter a real board as part of the game.','faint'))
}
function processorReport(){
 let a=elem('div',undefined,'card');a.append(elem('div','PROGRAM PATH · V2.21','byte'),processorDiagram(),elem('p','U5 receives the file through USB and programs U2 via SWD. The nRF52833 target stores the program in on-chip flash; the CPU uses working RAM. On restart the program remains, while a normal volatile variable is reinitialised.'),elem('pre',processorCodeText(state.code,'pseudo'),'code-text'));return a
}
function processorCompletion(replay=false){
 state.complete=true;openPanel('complete','CHAPTER 02 · PROGRAM ONLINE');let c=$('content'),a=elem('div',undefined,'story-frame');a.append(picture('story-restored','Powered micro:bit and exploration rover'));
 c.append(a,storyDialogue([['Byte','Signal received. Our pulse counter is running!'],['Rover','Beep! Test presses counted correctly. Ready for the next instruction.'],['You','It can follow a program again! Can we teach it to react to what’s around it?'],['Byte','That’s our next mission. The Control Room is waiting.']]),elem('div','PROGRAM READY · CONTROL ROOM NEXT','signal'),elem('div','Code Runner outfit unlocked'+(replay?'':' · +50 XP'),'bigreward'),elem('p',xp()+' XP · 14/14 tasks · Transfer signals '+finalCount()+'/4'),processorReport(),elem('p','Main mission complete. Wings '+wingCount()+'/2 · Arcades '+arcadeCount()+'/2 · Field checks '+fieldCount()+'/'+FIELD_STATIONS.length+'.','card'),button('Explore wings & arcades',openExpeditions),button('Continue to Chapter 3 · Control Room',()=>chapterSwitch(3)),button('Choose chapter',chapterMenu),roadmap());returnAction('Explore Processor Core',()=>finish('Chapter complete. Explore the optional wings or visit the Journal.'))
}
function processorHint(){
 return !state.toolkit?'Find the kit or tap Guide.':!state.bridge?'Unlock the depot conduit.':!state.source?'Pick a counting job.':!state.io?'Build and test the program.':!state.botA?'Repair the faulty data rover.':!state.selector?'Trace USB data through U5 and SWD.':!state.reg?'Save the code into target flash.':!state.botB?'Repair the flash maintenance bot.':!state.rail?'Unlock access to the CPU and memory rooms.':!state.target||!state.interface||!state.quiz||!state.usbquiz?'Test CPU instructions and RAM, including a simulated restart.':!state.complete?'Send the working program report to Byte.':'Program online. Explore optional rooms or replay the ending.'
}
// END CHAPTER 2 PANELS


// Live, reversible models. Inputs and readouts are local to this visit, never game progress.
function openExperiment(){
 openPanel(EXPERIMENT.id,EXPERIMENT.label);
 let c=$('content');
 c.append(elem('div','OPTIONAL EXPERIMENT · NO SCORE OR TIME LIMIT','byte'));
 if(IS_MEMORY)memoryArray(c,null);else if(IS_CONTROL)controlLive(c);else if(IS_PROCESSOR)traceExperiment(c);else powerExperiment(c)
}

// Virtual supply exhibit, independent of the player's repaired-board state.
function powerPathState(usb,battery){
 usb=!!usb;battery=!!battery;let supply=usb||battery;
 return {usb,battery,supply,target:supply,interface:supply,data:usb,
 message:!supply?'No power source: both chips are off.':usb&&battery?'Both sources are connected. Protection keeps the sources from feeding each other. USB data cable connected.':usb?'USB can supply power and carry data to the computer.':'Battery powers both chips on V2.21, but does not carry USB data.'}
}
function inPowerLab(){return !IS_PROCESSOR&&!!state.io&&state.x>=1&&state.x<=9&&state.y>=19&&state.y<=32}
function activatePowerLab(which){
 if(!inPowerLab())return;
 powerLab.read=which==='read';
 if(which==='usb'||which==='battery')powerLab={...powerLab,[which]:!powerLab[which]};
 refresh()
}
function powerLabMessage(){
 if(!inPowerLab()||state.y<24)return '';
 let p=powerPathState(powerLab.usb,powerLab.battery);
 if(powerLab.read)return 'Monitor · USB '+(p.usb?'ON':'OFF')+' / battery '+(p.battery?'ON':'OFF')+' · '+(p.usb?'Both chips on. USB data connected.':p.battery?'Battery powers both chips. No USB data.':'Both chips off. No USB data.');
 if(!p.supply)return 'USB OFF / battery OFF · Try a switch, then read the monitor below.';
 return 'Virtual supply lab · '+(p.usb?'USB ON':'USB OFF')+' / '+(p.battery?'battery ON':'battery OFF')+' · '+p.message
}

// Isolated demo on U2. The example code persists in flash. Startup sets count to zero.
function demoStep(model,action){
 let {on,count}=model;
 if(action==='power'){on=!on;count=on?0:null}
 else if(action==='count'&&on)count++;
 return {on,count,last:action}
}
function inDepot(){return IS_PROCESSOR&&!IS_CONTROL&&!IS_MEMORY&&state.x>=1&&state.x<=10&&state.y>=18&&state.y<=31}
function useMemory(action){
 if(!inDepot())return;
 memoryLab=demoStep(memoryLab,action);refresh()
}
function memoryHint(){
 if(!inDepot())return '';
 if(state.y<23)return state.bridge&&state.y>=20&&!queued&&performance.now()>=until?'Optional memory demo ↓   Guide continues the mission.':'';
 let {on,count,last}=memoryLab;
 if(last==='read')return on?'Flash keeps the program. RAM count = '+count+'.':'Flash still holds the program. The old RAM count is gone.';
 if(!on)return 'Demo off · Code kept in flash. Turn power back on.';
 if(last==='power')return 'Same code! On start sets count to 0 in RAM. Try A.';
 if(count)return 'RAM count = '+count+' · Switch demo power off, then on.';
 return 'Memory demo · Press A twice. Then try the power switch.'
}
function drawDemoFloor(){
 if(!IS_PROCESSOR||IS_CONTROL||IS_MEMORY||dungeonAt())return;
 ctx.save();ctx.textAlign='center';ctx.font='bold 11px monospace';
 function stripe(x,y,w,h,col){box(x-2,y-2,w+4,h+4,'#071624');box(x,y,w,h,col)}
 if(seenBox(1,23,10,9,1)){
  let col=memoryLab.on?'#6fc7c7':'#445969';
  stripe(95,26*S,3,48,col);stripe(287,26*S,3,48,col);stripe(95,27*S+15,195,3,col);
  stripe(191,27*S+15,3,54,col);
  box(128,23*S+1,128,19,'#10232f');ctx.fillStyle='#a1f5df';ctx.fillText('MEMORY DEMO +1',192,23*S+15);
  for(let x of [96,192,288]){box(x-4,27*S+12,9,9,'#0a1722');box(x-2,27*S+14,5,5,col)}
 }
 if(seenBox(13,23,8,9,1)){
  let col=state.vault?'#a9f6de':'#ffcf7d';
  for(let x of [13,20])for(let y=24;y<=30;y++){
   box(x*S+12,y*S+2,8,28,'#101722');box(x*S+14,y*S+4,4,21,col)
  }
  ctx.fillStyle=col;ctx.fillText(state.vault?'LAMP ONLINE':'↓ LAMP VAULT',17*S,23*S+18);
  for(let y=24;y<28;y++)for(let i=-4;i<=4;i++)box(17*S+2*i,y*S+15-Math.abs(i),2,3,col);
  if(state.vault)glow(17*S,29*S,96,col,.4)
 }
 ctx.restore()
}
function drawMemory(o){
 let {on,count,last}=memoryLab,x=o.x*S,y=o.y*S,w=o.w*S,cx=x+w/2,key=o.memoryDemo;
 const mint='#7cf3cf',gold='#ffce7d',ink='#0a1928',blue='#83ceff';
 ctx.save();ctx.textAlign='center';
 function txt(s,x,y,c,n=10){ctx.fillStyle=c;ctx.font='bold '+n+'px monospace';ctx.fillText(s,x,y)}
 box(x+3,y+9,w-6,54,'#0a111e');box(x+1,y+4,w-2,52,'#40576c');box(x+3,y+6,w-6,45,'#213749');box(x+3,y+4,w-6,2,last===key?gold:'#8da5b3');
 for(let i=8;i<w-6;i+=9)box(x+i,y+54,4,5,'#b19668');
 if(key==='read'){
  for(let [a,title,value,color] of [[x+34,'FLASH','A: +1',gold],[x+94,'RAM',on?String(count):'—',on?mint:'#92a5b7']]){
   box(a-28,y+10,56,36,ink);txt(title,a,y+22,color);txt(value,a,y+39,color,14)
  }
 }else{
  let power=key==='power',color=on?(power?mint:blue):'#a1afbe';
  txt(power?'POWER':'BUTTON',cx,y+17,'#d6edff');
  box(cx-18,y+21,36,27,ink);box(cx-15,y+23,30,20,color);box(cx-15,y+23,30,3,'#ffffff77');
  txt(power?(on?'ON':'OFF'):'A',cx,y+38,ink,13)
 }
 ctx.restore()
}
function drawPowerLabTraces(){
 if(IS_PROCESSOR||dungeonAt()||!seenBox(1,24,9,9,2))return;
 const p=powerPathState(powerLab.usb,powerLab.battery),active=state.io;
 // Floor markings are simplified exhibit paths, not actual PCB traces.
 const trace=(x1,y1,x2,y2,on,col)=>{
  box(Math.min(x1,x2)-3,Math.min(y1,y2)-3,Math.abs(x2-x1)+6,Math.abs(y2-y1)+6,'#0b1c27');
  box(Math.min(x1,x2)-1,Math.min(y1,y2)-1,Math.abs(x2-x1)+2,Math.abs(y2-y1)+2,on?col:'#42606b')
 };
 let usb=3*S,batt=8*S,centre=5*S+16,join=28*S+16;
 for(let [x,on] of [[usb,p.usb],[batt,p.battery]]){
  trace(x,27*S,x,join,active&&on,'#ffd486');
  trace(x,join,centre,join,active&&on,'#ffd486')
 }
 // Shared rail overlays the two arms only past their meeting point.
 trace(centre,join,centre,29*S,active&&p.supply,'#ffd486');
 // Data is a separate dotted cyan cable, no implication of power flowing down it.
 for(let y=27*S+6;y<29*S;y+=8)box(usb-6,y,2,4,active&&p.data?'#79dcff':'#365963')
}
function drawPowerLabFixture(o){
 let x=o.x*S,y=o.y*S,w=o.w*S,h=o.h*S,p=powerPathState(powerLab.usb,powerLab.battery),enabled=state.io;
 ctx.drawImage(shade(Math.min(w,70)),x+2,y+h-10);box(x+2,y+3,w-4,h-6,'#283e49');box(x+4,y+5,w-8,3,'#829599');box(x+4,y+h-6,w-8,2,'#13242a');
 ctx.save();ctx.textAlign='center';
 function textAt(s,a,b,col,size=10){ctx.font='bold '+size+'px monospace';ctx.fillStyle=col;ctx.fillText(s,a,b)}
 function lamp(a,b,on,col){
  box(a-6,b-6,12,12,'#101f27');box(a-4,b-4,8,8,on?col:'#495c60');
  if(on){box(a-2,b-2,4,4,'#e7fff0');glow(a,b,17,col,.38)}
 }
 if(o.powerDemo==='read'){
  textAt(powerLab.read?'MONITOR • LIVE READING':'VIRTUAL SUPPLY MONITOR',x+w/2,y+13,'#cadcde',10);
  for(let [n,a,on,col] of [['U2',x+30,p.target,'#a1edbc'],['U5',x+80,p.interface,'#a1edbc'],['DATA',x+130,p.data,'#79dcff']]){
   box(a-22,y+18,44,30,'#0d202b');lamp(a,y+28,enabled&&on,col);
   textAt(n,a,y+45,'#d6e9e9',10)
  }
  textAt(!enabled?'COMPLETE LAB CHECK':p.supply?'SHARED SUPPLY ON':'SHARED SUPPLY OFF',x+w/2,y+58,p.supply&&enabled?'#a1edbc':'#9cbfc7',10)
 }else{
  let usb=o.powerDemo==='usb',on=enabled&&p[o.powerDemo],a=x+w/2;
  textAt(usb?'USB':'BATTERY',a,y+15,'#e1ece4');
  box(a-15,y+20,30,20,'#15252d');box(a-12,y+23,24,14,on?'#80674b':'#415c63');box(a+(on?1:-10),y+25,9,10,on?'#ffe1a0':'#a3b3b6');
  lamp(a,y+47,on,'#ffd486');textAt(on?'ON':'OFF',a,y+59,'#deece7',9)
 }
 ctx.restore()
}

function powerExperiment(c){
 let usb=false,battery=false;
 let board=elem('div',undefined,'experiment-board'),sources=elem('div',undefined,'experiment-pair'),paths=elem('div',undefined,'experiment-pair'),chips=elem('div',undefined,'experiment-pair');
 let u=button('Connect USB',()=>{usb=!usb;paint()}),b=button('Connect battery',()=>{battery=!battery;paint()});
 function node(label){let n=elem('div',undefined,'experiment-node');n.append(elem('b',label),elem('span','OFF'));return n}
 let up=node('USB protection'),bp=node('Battery protection'),rail=node('Regulator U3 · shared supply'),targetChip=node('Main chip U2'),interfaceChip=node('USB chip U5'),data=node('USB data link');
 function set(n,on,yes='POWERED',no='OFF'){n.className='experiment-node'+(on?' energized':'');n.children[1].textContent=on?yes:no}
 function paint(){
  u.textContent=usb?'Disconnect USB':'Connect USB';u.setAttribute('aria-pressed',String(usb));
  b.textContent=battery?'Disconnect battery':'Connect battery';b.setAttribute('aria-pressed',String(battery));
  let power=powerPathState(usb,battery).supply;
  set(up,usb,'CONNECTED','DISCONNECTED');set(bp,battery,'CONNECTED','DISCONNECTED');
  set(rail,power,'SUPPLY AVAILABLE','NO SUPPLY');set(targetChip,power);set(interfaceChip,power);
  set(data,usb,'DATA CABLE CONNECTED','NO USB DATA CABLE');
  feedback(powerPathState(usb,battery).message,true)
 }
 sources.append(u,b);paths.append(up,bp);chips.append(targetChip,interfaceChip);
 board.append(sources,paths,elem('div','↓       ↓','experiment-arrow'),rail,elem('div','↓       ↓','experiment-arrow'),chips,data);
 c.append(speaker('Byte','Try the two supply switches. Watch which parts of the board wake up, and what happens to the data link.'),board,elem('p','Simplified V2.21 power path. Indicators show availability, not measured voltage or current. The USB switch means a data cable to a computer. Nothing is connected to a physical board.','faint'));
 paint()
}
function traceExperiment(c){
 const slots=normalCode(state.code);
 if(!workingCode(slots,processorStep())){c.append(elem('p','A working counter is needed before the debugger can run. Return to the Block Workbench.'));return}
 let events=[],pending=[],index=0;
 let board=elem('div',undefined,'experiment-board'),readouts=elem('div',undefined,'experiment-pair'),ram=elem('div','RAM count: 0','experiment-value'),display=elem('div','Display: blank','experiment-value'),instructions=elem('div',undefined,'experiment-program'),msg=elem('p','Waiting for a button event.','experiment-status');
 msg.setAttribute('role','status');
 let lines=slots.slice(1).map(id=>elem('div',CODE_TILES.find(t=>t.id===id).label,'experiment-instruction'));
 instructions.append(elem('div','WHEN BUTTON A PRESSED','byte'),...lines);
 let controls=elem('div',undefined,'experiment-controls'),a=button('Press A',()=>startA()),b=button('Press B',()=>{msg.textContent='No B event in this program. RAM and display stay the same.';lines.forEach(l=>l.className='experiment-instruction')}),next=button('Step instruction',()=>advance()),reset=button('Restart counter',()=>restart());
 function values(v){ram.textContent='RAM count: '+v.count;display.textContent='Display: '+(v.shown??'blank')}
 function enabled(){a.disabled=b.disabled=pending.length>0;next.disabled=!pending.length}
 function restart(){events=[];pending=[];index=0;let r=trialCode(slots,[]);values({count:r.initial,shown:r.initialShown});lines.forEach(l=>l.className='experiment-instruction');msg.textContent='Startup ran: count is zero. Waiting for a button event.';enabled()}
 function startA(){if(pending.length)return;if(events.length>=100){msg.textContent='Restart the counter to continue this short experiment.';return}events.push('A');pending=trialCode(slots,events).log.slice(-2);index=0;lines.forEach((l,i)=>l.className='experiment-instruction'+(i===0?' current':''));msg.textContent='A event received. Step through the two instructions.';enabled()}
 function advance(){if(!pending.length)return;let v=pending.shift();values(v);lines.forEach((l,i)=>l.className='experiment-instruction'+(i===index?' executed':i===index+1?' current':''));index++;msg.textContent=pending.length?'The variable changed. The display has not updated yet.':'Display updated. Ready for another event.';enabled()}
 controls.append(a,b,next,reset);readouts.append(ram,display);board.append(readouts,instructions,msg,controls);
 c.append(speaker('Byte','The rover is running your counter. Use the debugger to slow down the program and see what happens one instruction at a time.'),board,elem('p','This is a block-level trace of your saved counter, not a real machine-instruction debugger. A new press is accepted after the current event finishes.','faint'));restart()
}

// Chapter 3 — V2.21 input, event, decision and output systems.
// All graded questions are existing canonical quiz records. These experiments
// model physical inputs and deterministic training code, never real hardware control.
// WALKABLE SENSOR TEST: no assessment, XP, or alteration of the saved program.
const CONTROL_PADS=[{x:20,y:51,w:2,h:2,label:'LOW',offset:-1},{x:23,y:51,w:2,h:2,label:'BOUNDARY',offset:0},{x:26,y:51,w:2,h:2,label:'HIGH',offset:1}];
function controlPadAt(x,y){return IS_CONTROL&&state.reg&&CONTROL_PADS.find(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h)}
function controlPadReading(p){let m=controlMission(),reading=m.threshold+p.offset,rule=checkControlRule(state.controlRule,state.source)||defaultControlRule();return {reading,unit:m.unit,sensor:m.sensor,output:controlOutput(rule,reading,m)}}
// Optional application: test a service beacon at two new simulated readings.
const CONTROL_BEACON={x:16,y:50,w:3,h:3,samples:[{x:16,y:51,w:3,h:1,usb:85,battery:24},{x:16,y:52,w:3,h:1,usb:145,battery:33}]};
function controlBeaconAt(x,y){return IS_CONTROL&&state.reg&&CONTROL_BEACON.samples.find(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h)}
function controlBeaconReading(p){let m=controlMission(),reading=p[state.source==='battery'?'battery':'usb'],rule=checkControlRule(state.controlRule,state.source)||defaultControlRule();return {reading,unit:m.unit,sensor:m.sensor,output:controlOutput(rule,reading,m)}}
function drawControlBeacon(){
 if(!IS_CONTROL||dungeonAt()||!state.reg)return;
 let b=CONTROL_BEACON;if(!seenBox(b.x,b.y,b.w,b.h,1))return;
 let x=b.x*S,y=b.y*S,w=b.w*S,p=controlBeaconAt(state.x,state.y),v=p?controlBeaconReading(p):null,c=v?(v.output==='warning'?'#ff796b':'#a0f5be'):'#698c9b';
 // Recessed service station: a flush-mounted light bank, linked to two sample plates.
 box(x+2,y+2,w-4,29,'#12303b');box(x+4,y+4,w-8,25,'#091a24');box(x+4,y+4,w-8,2,'#7899a5');box(x+4,y+28,w-8,2,'#304d5a');
 box(x+8,y+8,18,18,'#203e4b');box(x+10,y+10,14,14,'#051017');
 let pat=v?(v.output==='warning'?['10001','01010','00100','01010','10001']:['00000','00001','00010','10100','01000']):['00000','00000','00100','00000','00000'];
 for(let r=0;r<5;r++)for(let j=0;j<5;j++)if(pat[r][j]==='1')box(x+12+j*2,y+12+r*2,2,2,c);
 if(v)glow(x+17,y+17,30,c,.65);
 ctx.save();ctx.textAlign='left';ctx.fillStyle='#dceef1';ctx.font='bold 9px monospace';ctx.fillText('SERVICE',x+31,y+13);ctx.fillText('BEACON',x+31,y+24);ctx.restore();
 for(let [i,q] of b.samples.entries()){
  let z=q.y*S,read=controlBeaconReading(q),active=p===q,frame=active?c:'#436773';
  box(x+5,z+2,w-10,S-4,'#182f3b');box(x+7,z+4,w-14,2,frame);box(x+7,z+26,w-14,2,frame);
  ctx.save();ctx.textAlign='center';ctx.font='bold 10px monospace';ctx.fillStyle='#dceef1';ctx.fillText((i===0?'SAMPLE A':'SAMPLE B'),x+w/2,z+14);ctx.font='10px monospace';ctx.fillText(read.reading+read.unit,x+w/2,z+24);ctx.restore();
 }
}
function controlPadMessage(){if(!IS_CONTROL||!state.reg||state.x<16||state.x>30||state.y<40||state.y>52)return '';let beacon=controlBeaconAt(state.x,state.y);if(beacon){let v=controlBeaconReading(beacon);return 'Service beacon · simulated '+v.sensor+' '+v.reading+v.unit+' → '+v.output.toUpperCase()}let p=controlPadAt(state.x,state.y);if(!p)return state.x<=19&&state.y>=49?'Optional: predict the beacon light, then step onto sample A or B.':'Optional: step onto a sensor test pad or find the service beacon.';let v=controlPadReading(p);return 'Test pad · simulated '+v.sensor+' '+v.reading+v.unit+' → '+v.output.toUpperCase()}
function drawControlPads(){
 if(!IS_CONTROL||dungeonAt()||!state.reg)return;
 for(let p of CONTROL_PADS){
  if(!seenBox(p.x,p.y,p.w,p.h,1))continue;
  let x=p.x*S,y=p.y*S,w=p.w*S,h=p.h*S,active=controlPadAt(state.x,state.y)===p,v=controlPadReading(p),c=active?(v.output==='warning'?'#ff796b':'#a0f5be'):'#668b94';
  box(x+2,y+2,w-4,h-4,'#0e2631');box(x+5,y+5,w-10,2,c);box(x+5,y+h-7,w-10,2,c);box(x+5,y+7,2,h-14,c);box(x+w-7,y+7,2,h-14,c);
  ctx.save();ctx.textAlign='center';ctx.font='bold 9px monospace';ctx.fillStyle='#dbedf0';ctx.fillText(p.label,x+w/2,y+13);
  ctx.font='10px monospace';ctx.fillText(v.reading+v.unit,x+w/2,y+24);ctx.restore();
  if(active){let pattern=v.output==='warning'?['10001','01010','00100','01010','10001']:['00000','00001','00010','10100','01000'];for(let r=0;r<5;r++)for(let j=0;j<5;j++)if(pattern[r][j]==='1'){let u=x+20+j*5,z=y+30+r*5;box(u,z,3,3,c);glow(u+1,z+1,9,c,.45)}}
  else {for(let j=0;j<5;j++)box(x+20+j*5,y+42,3,3,'#3b5d63')}
 }
}
function controlMission(source=state.source){return source==='battery'?{sensor:'temperature',name:'High temperature warning',threshold:30,op:'>',unit:' °C',samples:[25,30,35],makecode:'input.temperature()'}:{sensor:'light level',name:'Low light warning',threshold:100,op:'<',unit:'',samples:[60,100,180],makecode:'input.lightLevel()'}}
function controlCompare(reading,op,threshold){return op==='<'?reading<threshold:op==='>'?reading>threshold:op==='≤'?reading<=threshold:op==='≥'?reading>=threshold:reading===threshold}
function controlWarn(reading,mission=controlMission()){return controlCompare(reading,mission.op,mission.threshold)}
function defaultControlRule(source=state.source){let m=controlMission(source);return {op:m.op,then:'warning',otherwise:'OK'}}
function controlOutput(rule,n,mission){return controlCompare(n,rule.op,mission.threshold)?rule.then:rule.otherwise}
function checkControlRule(rule,source){if(!rule||!['<','>','≤','≥'].includes(rule.op)||!['warning','OK'].includes(rule.then)||!['warning','OK'].includes(rule.otherwise))return null;let m=controlMission(source);return [m.threshold-1,m.threshold,m.threshold+1].every(n=>controlOutput(rule,n,m)===(controlWarn(n,m)?'warning':'OK'))?{op:rule.op,then:rule.then,otherwise:rule.otherwise}:null}
function controlCode(rule,m){return 'FOREVER\n    SET reading TO '+m.sensor+'\n    IF reading '+(rule.op==='≤'?'<=':rule.op==='≥'?'>=':rule.op)+' '+m.threshold+' THEN\n        SHOW ICON '+(rule.then==='warning'?'no':'yes')+'\n    ELSE\n        SHOW ICON '+(rule.otherwise==='warning'?'no':'yes')+'\n    END IF\nEND FOREVER'}
function controlJS(rule,m){let op=rule.op==='≤'?'<=':rule.op==='≥'?'>=':rule.op,icon=k=>k==='warning'?'No':'Yes';return 'basic.forever(function () {\n    let reading = '+m.makecode+'\n    if (reading '+op+' '+m.threshold+') {\n        basic.showIcon(IconNames.'+icon(rule.then)+')\n    } else {\n        basic.showIcon(IconNames.'+icon(rule.otherwise)+')\n    }\n})'}
function controlCodeView(c,rule,m){let code=elem('pre',controlCode(rule,m),'code-text'),tabs=elem('div',undefined,'experiment-controls');tabs.append(button('Pseudocode',()=>code.textContent=controlCode(rule,m)),button('MakeCode JavaScript',()=>code.textContent=controlJS(rule,m)));c.append(tabs,code)}
function controlChecklist(){return [['Repair kit',state.toolkit],['Airlock conduit',state.bridge],['Mission selected',state.source],['Event workbench',state.io],['Input rover repaired',state.botA],['Input lab',state.selector],['Decision rule',state.reg],['Controller bot repaired',state.botB],['Output access',state.rail],['Rover interlock',state.target],['Logic diagnostic',state.quiz],['Warning display',state.interface],['Control diagnostic',state.usbquiz],['Control room online',state.complete]]}
function controlDiagram(){let a=elem('div',undefined,'pathdiagram');for(let [name,on]of [['Input',state.selector],['Decision',state.reg],['Output',state.interface]]){if(a.children.length)a.append(elem('span','→','arrow'));a.append(elem('div',name,'pathnode '+(on?'live':'')))}return a}
function controlIntro(){
 openPanel('intro','INCOMING TRANSMISSION · 03',true);let c=$('content'),a=elem('div',undefined,'story-frame');
 a.append(picture('story-restored','Powered micro:bit with the repaired rover'));
 c.append(a,storyDialogue([['Rover','Beep! I can count things, but I have no idea when it is safe to move.'],['You','We need to teach you how to react.'],['Byte','The micro:bit can read its surroundings. We’ll build a warning system, then use logic to keep the rover safe.'],['Rover','Please turn the lights on when it gets dark!']]),elem('p','Welcome to the Control Room. This fictional station models the real V2.21 input, processor and output functions. Sensors and code are simulated.','faint'),button('Enter the Control Room',()=>{state.intro=true;finish('Collect your kit and repair the airlock conduit.')}));
}
function controlChoice(id){
 const hot=id==='battery';
 openPanel(id,hot?'MISSION · TEMPERATURE':'MISSION · LIGHT');
 $('content').append(speaker('Byte',hot?'The rover needs a warning when the micro:bit temperature reading is above 30°C. At 30°C or below, no warning.':'The rover needs a warning when the light reading is below 100. At 100 or above, no warning.'),elem('p',hot?'The micro:bit measures temperature inside the main processor. That is an estimate of the board temperature, not an exact room thermometer.':'The micro:bit estimates light using its LED matrix. The scale goes from 0 (dark) to 255 (bright).'),button(hot?'Choose temperature mission':'Choose light mission',()=>{state.source=id;finish('Mission accepted · +25 XP. Visit the Event Gallery.')}));
}
// One event model for both the workbench and the optional linked world stations.
function controlEventTransition(display,what){return what==='A'?{display:'event',message:'A event ran: happy face.'}:what==='shake'?{display:'blank',message:'Shake event ran: display cleared.'}: {display,message:'B has no handler: '+(display==='event'?'happy face stays.':'display stays blank.')}}
function controlIcon(kind){return kind==='alert'?['10001','01010','00100','01010','10001']:kind==='ok'?['00000','00001','00010','10100','01000']:kind==='event'?['00000','01010','00000','10001','01110']:['00000','00000','00000','00000','00000']}
function inEventGallery(){return IS_CONTROL&&state.io&&state.x>=16&&state.x<=30&&state.y>=14&&state.y<=24}
function activateEventStation(what){
 if(!inEventGallery())return;
 let result=controlEventTransition(eventLab.display,what);eventLab={display:result.display,last:what,message:result.message};refresh();
}
function controlEventMessage(){
 if(!inEventGallery())return '';
 if(eventLab.last){let next=eventLab.last==='A'?'Try B to the right.':eventLab.last==='B'&&eventLab.display==='event'?'Try shake below.':'Try A at top left.';return 'Event gallery · '+eventLab.message+' '+next}
 return CONTROL_EVENT_STATIONS.some(s=>near(byId[s.id]))?'Optional · Try A, then B, then shake. Watch the same display.':'';
}
function drawEventStation(o){
 let x=o.x*S,y=o.y*S,w=o.w*S,h=o.h*S,last=eventLab.last===o.event,col=last?'#ffd487':'#9fd2d3',pat=controlIcon(eventLab.display);
 // A/B are pushbuttons; shake is a simulated gesture, not a third hardware button.
 ctx.drawImage(shade(56),x+2,y+h-10);box(x+2,y+2,w-4,h-4,'#243e50');box(x+4,y+4,w-8,2,'#7c9ca9');box(x+4,y+h-6,w-8,2,'#132834');
 let sx=x+5,sy=y+5;box(sx,sy,24,24,'#091923');box(sx+1,sy+1,22,1,'#597584');
 for(let r=0;r<5;r++)for(let j=0;j<5;j++){let px=sx+3+j*4,py=sy+3+r*4,lit=pat[r][j]==='1';box(px,py,3,3,lit?'#ff947e':'#34434c');if(lit)glow(px+1,py+1,7,'#ff8063',.38)}
 let bx=x+44,by=y+16;box(bx-10,by-10,20,20,'#152838');box(bx-8,by-8,16,16,col);box(bx-6,by-6,12,12,'#344f60');
 ctx.save();ctx.textAlign='center';ctx.font='bold 11px monospace';ctx.fillStyle='#f3fbfb';if(o.event==='shake'){ctx.fillText('~',bx,by);ctx.font='bold 8px monospace';ctx.fillText('SHAKE',bx,by+12)}else ctx.fillText(o.event,bx,by+4);
 if(h>=64){ctx.font='bold 10px monospace';ctx.fillText(o.eventLabel||o.label,x+w/2,y+43);ctx.font='9px monospace';ctx.fillStyle=col;ctx.fillText(last?'LAST INPUT':'LINKED INPUT',x+w/2,y+55)}
 ctx.restore();if(last)glow(bx,by,24,col,.34);
}
function controlDisplay(){
 let board=elem('div',undefined,'control-leds'),dots=[];
 board.setAttribute('role','img');
 for(let i=0;i<25;i++){let d=elem('span',undefined,'control-led');d.setAttribute('aria-hidden','true');dots.push(d);board.append(d)}
 function paint(kind){
  let icon=controlIcon(kind);
  dots.forEach((d,i)=>d.className='control-led'+(icon[Math.floor(i/5)][i%5]==='1'?' lit':''));board.setAttribute('aria-label',kind==='alert'?'Warning cross':kind==='ok'?'OK check mark':kind==='event'?'Happy face':'Blank display')
 }
 paint('blank');return {board,paint}
}
function controlEvents(body,done){
 let traces=new Set(),display='blank',v=controlDisplay(),log=elem('p','Waiting for an event.','experiment-status');log.setAttribute('role','status');
 let go=button('Begin diagnostic checks',done);go.disabled=true;
 function event(what){traces.add(what);let result=controlEventTransition(display,what);display=result.display;v.paint(display);log.textContent=result.message;go.disabled=traces.size<3}
 let controls=elem('div',undefined,'experiment-controls');
 controls.append(button('Press A',()=>event('A')),button('Press B',()=>event('B')),button('Shake virtual board',()=>event('shake')));
 body.append(speaker('Byte','Try three different inputs. A runs one event handler, shake runs another, and B has no handler in this example.'),elem('pre','WHEN BUTTON A PRESSED DO\n    SHOW ICON happy\nEND WHEN\n\nWHEN SHAKE DO\n    CLEAR SCREEN\nEND WHEN','code-text'),v.board,log,controls,go);
}
function controlSensors(){
 openPanel('selector','INPUT LAB · VIRTUAL SENSORS');let c=$('content'),board=elem('div',undefined,'experiment-board'),seen=new Set(),light=elem('div','Light: not read','experiment-value'),temp=elem('div','Temperature: not read','experiment-value');
 let go=button('Verify both inputs',()=>{state.selector=true;finish('Inputs verified · +25 XP. Follow the link to the Decision Foundry.')});go.disabled=true;
 function sample(kind,val){seen.add(kind+val);if(kind==='light')light.textContent='Light: '+val+' / 255';else temp.textContent='Temperature: '+val+' °C';go.disabled=seen.size<4;feedback(kind==='light'?'The LED matrix estimates the light level.':'The main chip contains a temperature sensor.',true)}
 let buttons=elem('div',undefined,'experiment-controls');buttons.append(button('Dim the light',()=>sample('light',40)),button('Brighten the light',()=>sample('light',200)),button('Cool the board',()=>sample('temp',20)),button('Warm the board',()=>sample('temp',35)));
 board.append(light,temp,buttons);c.append(speaker('Byte','Change the simulated conditions. Take a low and high reading for each input before you build the decision.'),board,go,elem('p','Illustrative, warmed-up sensor readings. Light level may initially read zero while the real sensor starts. Temperature comes from the chip, not a calibrated room thermometer.','faint'));
}
function controlBuild(){
 openPanel('reg','DECISION FOUNDRY · BUILD THE RULE');let c=$('content'),m=controlMission(),op=null,then=null,otherwise=null,verified=false;
 let code=elem('pre',undefined,'code-text'),board=elem('div',undefined,'experiment-board'),controls=elem('div',undefined,'experiment-controls'),v=controlDisplay(),log=elem('p','Build all three parts of the rule.','experiment-status');
 const test=button('Run boundary tests',()=>run()),go=button('Save working rule',()=>{if(!verified)return;state.controlRule={op,then,otherwise};state.reg=true;finish('Decision rule restored · +25 XP. Repair the controller bot before entering the arena.')});
 function paint(){code.textContent='FOREVER\n    SET reading TO '+m.sensor+'\n    IF reading '+(op==='≤'?'<=':op==='≥'?'>=':op||'□')+' '+m.threshold+' THEN\n        '+(then?'SHOW ICON '+(then==='warning'?'no':'yes'):'□')+'\n    ELSE\n        '+(otherwise?'SHOW ICON '+(otherwise==='warning'?'no':'yes'):'□')+'\n    END IF\nEND FOREVER';test.disabled=!(op&&then&&otherwise);go.disabled=!verified}
 function pick(key,val,b,group){if(key==='op')op=val;else if(key==='then')then=val;else otherwise=val;for(let a of group)a.setAttribute('aria-pressed',String(a===b));verified=false;v.paint('blank');log.textContent='Rule edited. Test it at the boundary.';paint()}
 function options(label,key,values){let box=elem('div',undefined,'experiment-controls'),group=[];board.append(elem('div',label,'byte'),box);for(let [value,name]of values){let b=button(name,()=>pick(key,value,b,group));b.setAttribute('aria-pressed','false');group.push(b);box.append(b)}}
 options('Comparison block','op',[['<','Less than (<)'],['>','Greater than (>)'],['≤','At most (≤)'],['≥','At least (≥)']]);
 options('IF branch','then',[['warning','Warning icon'],['OK','OK icon']]);
 options('ELSE branch','else',[['warning','Warning icon'],['OK','OK icon']]);
 function run(){
  let cases=[m.threshold-1,m.threshold,m.threshold+1],results=cases.map(n=>({n,out:controlCompare(n,op,m.threshold)?then:otherwise,want:controlWarn(n,m)?'warning':'OK'}));
  verified=results.every(r=>r.out===r.want);log.textContent=results.map(r=>r.n+m.unit+': '+r.out+(r.out===r.want?' ✓':' ✗')).join(' · ');v.paint(results.at(-1).out==='warning'?'alert':'ok');
  feedback(verified?'All three tests passed, including the exact boundary.':'At least one test failed. Inspect the comparison and both branches, then try again.',verified);paint()
 }
 c.append(speaker('Byte',state.source==='battery'?'The warning must appear only above 30°C. The exact value 30 is safe.':'The warning must appear only below light level 100. The exact value 100 is safe.'),board,code,v.board,log,controls,test,go,elem('p','Training slots illustrate the MakeCode comparison and IF/ELSE blocks; this simulator tests the three readings, not a real downloaded program.','faint'));paint()
}
function controlLive(c,done){
 let m=controlMission(),rule=checkControlRule(state.controlRule,state.source)||defaultControlRule(),v=controlDisplay(),log=elem('p','Choose a test reading.','experiment-status'),rows=elem('div',undefined,'experiment-controls'),tested=new Set(),go=done?button('Verify warning display',()=>{if(tested.size===3)done()}):null;
 if(go)go.disabled=true;
 function read(n){tested.add(n);let warning=controlOutput(rule,n,m)==='warning';v.paint(warning?'alert':'ok');log.textContent=m.sensor+' '+n+m.unit+' · '+(warning?'WARNING':'OK');if(go)go.disabled=tested.size<3}
 for(let n of [m.threshold-1,m.threshold,m.threshold+1])rows.append(button('Reading '+n+m.unit,()=>read(n)));
 c.append(speaker('Byte','Run the stored decision on three values. Watch the LED matrix change when the condition is true or false.'));controlCodeView(c,rule,m);c.append(v.board,log,rows);if(go)c.append(go);c.append(elem('p','Simulated icons and input readings. The experiment does not change the program or real hardware.','faint'))
}
function controlChip(id){
 if(id==='interface'){openPanel(id,'OUTPUT STUDIO · WARNING DISPLAY');controlLive($('content'),()=>{state.interface=true;finish('Warning display verified · +25 XP. Try the control diagnostic.')});return}
 openPanel(id,'ROVER ARENA · SAFETY INTERLOCK');let c=$('content'),a=false,safe=false,seen=new Set(),body=elem('div',undefined,'experiment-board'),out=elem('div','ROVER STOPPED','experiment-value');
 let press=button('Hold A (simulated)',()=>{a=!a;paint()}),change=button('Make conditions safe',()=>{safe=!safe;paint()}),go=button('Verify interlock',()=>{if(seen.size===4){state.target=true;finish('Safety logic verified · +25 XP. Rover command tested.')}});
 let track=elem('canvas');track.width=240;track.height=64;track.className='control-rover-track';track.setAttribute('role','img');
 let buttons=elem('div',undefined,'experiment-controls');buttons.append(press,change);body.append(out,track,buttons);
 function drawTrial(moves){let g=track.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#10202d';g.fillRect(0,0,240,64);g.fillStyle='#365669';g.fillRect(12,27,216,3);g.fillStyle='#849d9e';for(let x=28;x<215;x+=24)g.fillRect(x,36,12,2);g.fillStyle='#8198ad';g.fillRect(20,8,2,48);g.fillRect(218,8,2,48);g.fillStyle=moves?'#79e8b7':'#f9a66d';g.fillRect(moves?220:22,10,4,44);g.drawImage(rover(false,true,0),moves?188:24,12);g.fillStyle='#deeef0';g.font='9px monospace';g.fillText('START',9,61);g.fillText('CHECKPOINT',177,61);track.setAttribute('aria-label',moves?'Both conditions true: rover travels to checkpoint.':'Rover stays at start. One or both conditions are false.')}
 
 function paint(){seen.add(Number(a)+2*Number(safe));press.textContent=a?'Release A':'Hold A (simulated)';press.setAttribute('aria-pressed',String(a));change.textContent=safe?'Make conditions unsafe':'Make conditions safe';change.setAttribute('aria-pressed',String(safe));out.className='experiment-value'+(a&&safe?' control-ready':'');out.textContent=(a&&safe?'ROVER CAN MOVE':'ROVER STOPPED')+' · '+seen.size+'/4 states explored';go.disabled=seen.size<4;drawTrial(a&&safe)}
 c.append(speaker('Byte','Holding A requests movement, but the rover should only move if conditions are safe as well. Try all four combinations. This is an AND condition.'),elem('pre','IF button A is pressed AND safe THEN\n    ALLOW movement\nELSE\n    STOP\nEND IF','code-text'),body,go,elem('p','Each virtual trial starts at the same position. Only when both conditions are true does the rover reach the checkpoint. This is a teaching simulation, not real motor or safety-controller code.','faint'));paint()
}
function controlReport(){let c=elem('div',undefined,'card'),m=controlMission();c.append(controlDiagram(),elem('p','The '+m.sensor+' input is processed by U2. The warning rule uses IF/ELSE; both conditions in the rover interlock must be true.'),elem('pre',controlCode(checkControlRule(state.controlRule,state.source)||defaultControlRule(),m),'code-text'));return c}
function controlCompletion(replay=false){state.complete=true;openPanel('complete','CHAPTER 03 · CONTROL ROOM ONLINE');let c=$('content');c.append(storyDialogue([['Rover','Beep! I know when to warn you, and I move only when it’s safe.'],['You','Inputs, decisions and outputs! So the program can make choices.'],['Byte','Exactly. But the rover needs to remember more than one reading next time. Ready for the Memory Vault?']]),elem('div','CONTROL ROOM ONLINE · MEMORY VAULT NEXT','signal'),elem('div','Signal Technician outfit unlocked'+(replay?'':' · +50 XP'),'bigreward'),elem('p',xp()+' XP · 14/14 tasks · Transfer signals '+finalCount()+'/4'),controlReport(),elem('p','Main mission complete. Wings '+wingCount()+'/2 · Arcades '+arcadeCount()+'/2 · Field checks '+fieldCount()+'/'+FIELD_STATIONS.length+'.','card'),button('Explore wings & arcades',openExpeditions),button('Continue to Chapter 4 · Memory Vault',()=>chapterSwitch(4)),button('Choose chapter',chapterMenu),roadmap());returnAction('Explore the Control Room',()=>finish('Chapter complete. Optional discoveries remain.'))}
function controlHint(){return !state.toolkit?'Find the repair kit.':!state.bridge?'Repair the airlock conduit.':!state.source?'Choose a light or temperature mission.':!state.io?'Try the button and gesture events.':!state.botA?'Repair the input rover.':!state.selector?'Sample the virtual light and temperature sensors.':!state.reg?'Build and test your warning decision.':!state.botB?'Repair the controller bot.':!state.rail?'Restore access to the test arena.':!state.target||!state.quiz?'Test the rover interlock and check logic.':!state.interface||!state.usbquiz?'Verify the output display and control diagnostic.':'Transmit the report.'}
// Separate authored room architecture. Large quiet floor panels; glass-like
// input apertures, decision fork and marked arena distinguish the new space.
function controlDeck(){
 return stamp('control:deck:main',32*S,CFG.rows*S,({c,p,plate,cut,oval,pool})=>{
  p(0,0,32*S,CFG.rows*S,'#060e18');
  let palette=[['#24343a','#53666b','#a1c1c4'],['#35333b','#67605d','#e5c87a'],['#203c42','#387b82','#86d5ce'],['#273548','#576c88','#b8cded'],['#353f33','#658265','#b5d18d']];
  for(let key0 of floors){let [x,y]=key0.split(',').map(Number);if(x>=32)continue;let r=CFG.rooms.find(z=>x>=z.r[0]&&x<=z.r[2]&&y>=z.r[1]&&y<=z.r[3]),tone=palette[r?.theme%5||0];p(x*S,y*S,S,S,tone[0]);if(!r){let horizontal=floors.has(key(x-1,y))&&floors.has(key(x+1,y));if(horizontal){p(x*S,y*S+12,S,8,'#12232d');p(x*S,y*S+15,S,2,'#557877')}else{p(x*S+12,y*S,8,S,'#12232d');p(x*S+15,y*S,2,S,'#557877')}}}
  for(let r of CFG.rooms.filter(z=>z.r[0]<32)){
   let [a,b,d,e]=r.r,x=a*S,y=b*S,w=(d-a+1)*S,h=(e-b+1)*S,[base,rail,light]=palette[r.theme%5];
   // Room-scale seams and glass/metal perimeter not a high-frequency tile pattern.
   for(let i=96;i<w;i+=96)p(x+i,y+5,1,h-10,'#0b131b38');
   for(let i=96;i<h;i+=96)p(x+5,y+i,w-10,1,'#0b131b38');
   // Wall perimeter is supplied by the shared boundary renderer.
   let mx=x+w/2,my=y+h/2;
   if(r.id==='training'||r.id==='diodes'){for(let i=-1;i<=1;i++){let xx=mx+i*43;plate(xx-14,my-14,28,28,5,rail,'#102836','#111e2c');oval(xx,my,8,8,light+'80');oval(xx,my,4,4,light);pool(xx,my,24,light+'1e')}}
   if(r.id==='reg'){p(mx-3,y+18,6,h/2-18,rail);p(mx-w/4,my-3,w/2,6,rail);for(let i of [-1,1]){p(mx+i*w/4-3,my,6,h/2-18,rail);plate(mx+i*w/4-15,y+h-36,30,20,4,light,'#253d36','#10251e')}plate(mx-20,my-19,40,38,5,light,'#3d5544','#1b2c26');p(mx-8,my-5,16,10,light)}
   if(r.id==='target'){for(let i of [-1,1]){p(mx+i*42-2,y+9,4,h-18,rail);for(let j=0;j<3;j++)p(mx+i*42-8,my-23+j*23,16,3,light+'90')}oval(mx,my,38,22,'#152735');oval(mx,my,34,19,rail);oval(mx,my,31,16,base)}
   if(r.id==='interface'){for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(i===2||j===2){oval(mx-24+i*12,my-24+j*12,4,4,'#59736d');}}
   for(let [xx,yy]of [[x+12,y+12],[x+w-12,y+h-12]])pool(xx,yy,48,light+'26')
  }
  drawJoinedCorners(c,CFG.rooms,false)
 })
}
function controlMachine(o,on){
 const role=o.id||o.sprite,lit=on?'#bdf7bb':'#687f80';
 if(!['usb','battery','io','selector','reg','target','interface','experimentControl'].includes(role))return processorMachine(o,on);
 return stamp('control:machine:'+role+':'+on,64,64,({p,plate,cut,oval,pool})=>{
  plate(2,34,60,26,4,'#b7d2d4','#3c555d','#162c37');
  p(8,55,48,2,'#8c9f9d');
  if(role==='usb'||role==='selector'){
   // Large domed aperture and frosted light probe.
   plate(11,16,42,36,5,'#b4d4d8','#425f70','#1a303c');
   oval(32,28,18,12,'#172932');oval(32,27,14,9,'#65959c');oval(32,26,10,6,lit);oval(29,23,4,2,'#d5ffeb');if(on)pool(32,27,27,'#8affe33b');
   for(let x of [15,47])p(x,45,3,5,lit)
  }else if(role==='battery'){
   plate(18,8,28,44,5,'#d6d9d1','#50646a','#192c36');cut(26,14,12,30,3,'#26353c');p(29,23,6,23,'#ec9075');oval(32,46,9,5,'#ec9075');for(let i=0;i<4;i++)p(39,17+i*6,4,2,'#dad3af')
  }else if(role==='io'||role==='target'){
   plate(8,15,48,37,5,'#dae0c9','#52646a','#203440');p(13,20,38,12,'#142c37');for(let i=0;i<4;i++)p(17+i*8,24,5,4,i===0?lit:'#607376');oval(21,41,8,6,'#9a7a52');oval(21,38,8,5,'#dbad62');oval(43,41,8,6,'#3a7187');oval(43,38,8,5,'#87cbd0')
  }else if(role==='reg'||role==='experimentControl'){
   plate(8,10,48,44,4,'#d3dfbe','#385947','#1a2c27');cut(13,15,38,29,3,'#102923');p(31,18,2,11,lit);p(22,28,20,2,lit);for(let x of [22,40]){p(x,29,2,10,lit);oval(x+1,39,4,3,lit)}p(27,48,10,2,lit);if(on)pool(32,27,23,'#9afdc339')
  }else{
   plate(9,9,46,43,4,'#d4d7ce','#42616a','#162a32');cut(15,14,34,32,3,'#101b25');
   for(let r=0;r<5;r++)for(let j=0;j<5;j++){let a=on&&(r===0||r===4||j===2);oval(20+j*6,19+r*5,2,2,a?'#ff726a':'#5a363b');if(a)pool(20+j*6,19+r*5,5,'#ff625744')}
  }
 })
}

// Chapter 4 — fictional memory campus; actual RAM/flash roles and array semantics.
function memoryMission(source=state.source){return source==='battery'?{name:'Temperature',unit:' °C',values:[21,24,19,27,23],sensor:'input.temperature()'}:{name:'Light',unit:'',values:[65,120,80,145,95],sensor:'input.lightLevel()'}}
function memoryChecklist(){return [['Repair kit',state.toolkit],['Airlock network',state.bridge],['Data mission',state.source],['Array workbench',state.io],['Index rover',state.botA],['Index library',state.selector],['Iteration engine',state.reg],['Iterator bot',state.botB],['Memory access',state.rail],['Volatile RAM test',state.target],['Data diagnostic',state.quiz],['Flash log test',state.interface],['Memory diagnostic',state.usbquiz],['Record transmitted',state.complete]]}
function memoryDiagram(){let a=elem('div',undefined,'pathdiagram');for(let [name,on] of [['Collect',state.source],['Index',state.selector],['Loop',state.reg],['RAM',state.target],['Flash',state.interface]]){if(a.children.length)a.append(elem('span','→','arrow'));a.append(elem('div',name,'pathnode '+(on?'live':'')))}return a}
function memoryMissionHint(){return !state.toolkit?'Find the repair kit.':!state.bridge?'Repair the airlock access network.':!state.source?'Choose the light or temperature record.':!state.io?'Collect readings into an array.':!state.botA?'Repair the index rover.':!state.selector?'Read the stored values by their index.':!state.reg?'Test a loop that totals the recorded values.':!state.botB?'Repair the iterator bot.':!state.rail?'Unlock the memory banks.':!state.target||!state.quiz?'Test volatile RAM and review stored data.':!state.interface||!state.usbquiz?'Test what the flash data log retains.':'Send the recovered record.'}
function memoryIntro(){
 openPanel('intro','INCOMING TRANSMISSION · 04',true);let c=$('content'),art=elem('div',undefined,'story-frame');art.append(picture('story-restored','Powered micro:bit and rover'));
 c.append(art,storyDialogue([['Rover','Beep! I made five readings, but I can only remember the last one.'],['You','We need to keep a whole record, not just one number.'],['Byte','Exactly. Explore the Memory Vault. Collect an array, learn how to read it, then discover what survives a restart.'],['Rover','Please save my readings before we lose power again!']]),elem('p','A fictional learning station inspired by micro:bit V2.21. The main processor U2 contains both RAM and flash; the rooms are not a physical chip floorplan.','faint'),button('Enter the Memory Vault',()=>{state.intro=true;finish('Find the repair kit. Tap Guide if you need a hand.')}));
}
function memoryChoice(id){
 let m=memoryMission(id);openPanel(id,'DATA DISPATCH · '+m.name.toUpperCase());
 $('content').append(speaker('Byte','The rover will collect five '+m.name.toLowerCase()+' readings. We want to keep each one and later calculate a total to check our software.'),elem('p','Both missions take the same route. Light readings use the micro:bit scale 0–255; temperature is a simulated reading from the processor.'),button('Choose '+m.name.toLowerCase()+' record',()=>{state.source=id;finish('Record selected. +25 XP. Visit the Array Workbench.')}));
}
function memRow(values,label,selected=-1){let a=elem('div',undefined,'mem-row');for(let i=0;i<5;i++){let b=elem('div',undefined,'mem-value'+(i===selected?' mem-selected':''));b.append(elem('small','Index '+i),elem('b',i<values.length?String(values[i]):'—'));a.append(b)}a.setAttribute('aria-label',label);return a}
function memoryArray(c,next){
 let m=memoryMission(),list=[],out=elem('div',undefined,'card'),note=elem('p','','experiment-value'),controls=elem('div',undefined,'experiment-controls');
 let record=button('Capture next reading',()=>{if(list.length<5)list.push(m.values[list.length]);paint()}),reset=button('Clear array',()=>{list=[];paint()}),go=button(next?'Continue to checks':'Finish experiment',()=>{if(list.length===5){if(next)next();else finish('Array experiment complete. No XP awarded.')}});
 function paint(){out.replaceChildren(memRow(list,'Array contents'),note);note.textContent='Length: '+list.length+' · Latest reading: '+(list.at(-1)??'none')+' · '+(list.length===5?'Record complete.':'Capture a sample.');record.disabled=list.length===5;go.disabled=list.length!==5}
 controls.append(record,reset);let code=elem('pre','let readings: number[] = []\n// Once per captured reading:\nreadings.push('+m.sensor+')','code-text');
 c.append(speaker('Byte','When we store each reading in an array, all earlier readings remain available. Capture five samples. The first position is index 0.'),out,controls,code,go,elem('p','Five deterministic simulated readings, not a connected board. The inspector is reversible and never changes your game save.','faint'));paint()
}
function memoryIndex(){
 openPanel('selector','INDEX LIBRARY');let c=$('content'),m=memoryMission(),read=new Set(),out=elem('div',undefined,'experiment-value'),row=elem('div',undefined,'mem-row'),go=button('Confirm index test',()=>{if(read.size===5){state.selector=true;finish('Every stored reading retrieved. +25 XP.')}});go.disabled=true;
 for(let [i,v]of m.values.entries()){let b=button('Read ['+i+']',()=>{read.add(i);out.textContent='readings['+i+'] = '+v+m.unit+' · '+read.size+'/5 addresses read';b.classList.add('traced');go.disabled=read.size!==5});row.append(b)}
 c.append(speaker('Byte','The numbers in square brackets are positions, not the values. Tap each address and watch which reading comes out.'),memRow(m.values,'Stored array'),row,out,elem('pre','SET readings TO ['+m.values.join(', ')+']\nSHOW NUMBER readings[0]','code-text'),go);out.textContent='No index selected.'
}
function memoryIteration(){
 openPanel('reg','ITERATION ENGINE');let c=$('content'),m=memoryMission(),mode=null,i=0,total=0,trace=[],out=elem('div',undefined,'card'),code=elem('pre','','code-text'),choices=elem('div',undefined,'experiment-controls'),result=elem('p','','experiment-value');
 let add=button('CHANGE total BY reading',()=>{mode='add';restart()}),overwrite=button('SET total TO reading',()=>{mode='set';restart()}),step=button('Step once',()=>{if(mode&&i<m.values.length){let value=m.values[i++];total=mode==='add'?total+value:value;trace.push(value+' → '+total);paint()}}),reset=button('Restart trial',restart),
 go=button('Accept working loop',()=>{if(i===5&&total===m.values.reduce((a,b)=>a+b,0)&&mode==='add'){state.reg=true;finish('All five values processed. +25 XP.')}});
 function restart(){i=0;total=0;trace=[];paint()}
 function paint(){out.replaceChildren(memRow(m.values,'Current array',i?i-1:-1),result,elem('p',trace.join('  |  ')||'Ready to run.','faint'));result.textContent='Visited '+i+'/5 · total = '+total+(i===5?(mode==='add'?' · Total verified':' · Only the last reading remains'):'');step.disabled=!mode||i===5;go.disabled=i!==5||mode!=='add';add.classList.toggle('traced',mode==='add');overwrite.classList.toggle('traced',mode==='set');code.textContent='SET total TO 0\nFOR EACH reading IN readings DO\n    '+(mode==='add'?'CHANGE total BY reading':mode==='set'?'SET total TO reading':'[choose instruction]')+'\nEND FOR\nSHOW NUMBER total'}
 choices.append(add,overwrite);let runs=elem('div',undefined,'experiment-controls');runs.append(step,reset);
 c.append(speaker('Byte','Build a loop whose total includes all five readings. Choose the instruction, then step through the five iterations. If it only remembers the final value, try the other instruction.'),choices,code,out,runs,go);paint()
}
function memoryChip(id){
 let ram=id==='target',m=memoryMission(),working=[],log=[],on=true,cycled=false,retained=false,savedBefore=false;openPanel(id,ram?'RAM BANK · WORKING MEMORY':'FLASH ARCHIVE · DATA LOG');let c=$('content'),out=elem('div',undefined,'card'),note=elem('p','','experiment-value'),row=elem('div',undefined,'experiment-controls');
 let capture=button(ram?'Capture RAM reading':'Log next reading',()=>{if(!on||working.length>=3)return;let v=m.values[working.length];working.push(v);if(!ram&&log.length<3)log.push(v);paint()}),
 off=button('Switch simulated power off',()=>{if(!on)return;savedBefore=working.length===3;working=[];on=false;paint()}),
 restart=button('Switch simulated power on',()=>{if(on)return;on=true;cycled=savedBefore;retained=!ram&&log.length===3;paint()}),
 accept=button(ram?'Confirm RAM test':'Confirm flash log test',()=>{if(cycled&&(ram?working.length===0:retained)){state[id]=true;finish((ram?'Working memory resets.':'Logged data remains.')+' +25 XP.')}}),
 reset=button('Reset experiment',()=>{working=[];log=[];on=true;cycled=false;retained=false;savedBefore=false;paint()});
 function paint(){out.replaceChildren(note,elem('p','RAM array · '+(working.length?working.join('  |  '):'empty'), 'card'));if(!ram)out.append(elem('p','Flash log · '+(log.length?log.join('  |  '):'empty'),'card'));note.textContent=(on?'POWER ON':'POWER OFF')+' · '+(cycled?(ram?'Working array cleared by restart.':'Working array empty; stored log retained.'):'Capture three readings, switch off, then on.');capture.disabled=!on||working.length>=3||cycled;off.disabled=!on||working.length!==3||cycled;restart.disabled=on;accept.disabled=!cycled||!on||(!ram&&!retained)}
 row.append(capture,off,restart,reset);
 c.append(speaker('Byte',ram?'This working array is in RAM. Collect three values, then interrupt power and restart the program. Ordinary variables have to be initialised again.':'The micro:bit V2 MakeCode Datalogger extension can write records to on-chip flash. Capture three readings, switch off, then on. The RAM array starts empty but the stored log persists.'),out,row,accept,elem('p',ram?'The simulation models an ordinary array initialised empty by the program.':'This virtual power-cycle models retention of an existing data log, not the consequences of flashing a new program. The code and data share the main chip’s flash, not a separate USB storage device.','faint'));paint()
}
function memoryCompletion(replay=false){
 state.complete=true;openPanel('complete','CHAPTER 04 · MEMORY VAULT RECOVERED');let c=$('content');c.append(storyDialogue([['Rover','Beep! All five readings recovered. I can remember my journey now.'],['You','We can process a series of measurements and even retain a log when we restart.'],['Byte','The signal is still weak. Next we’ll investigate how the micro:bit makes light and sound.']]),elem('div','MEMORY VAULT ONLINE · LIGHT & SOUND NEXT','signal'),elem('div','Memory Keeper outfit unlocked'+(replay?'':' · +50 XP'),'bigreward'),memoryDiagram(),elem('p',xp()+' XP · 14/14 main tasks · Transfer signals '+finalCount()+'/4'),elem('p','RAM holds working values while powered; flash can store program/data across a power cycle. The array indexes start at zero, and the loop processes each reading.'),elem('p','Main mission complete · Wings '+wingCount()+'/2 · Arcades '+arcadeCount()+'/2 · Field checks '+fieldCount()+'/'+FIELD_STATIONS.length+'.','card'),button('Explore wings & arcades',openExpeditions),button('Choose chapter',chapterMenu),roadmap());returnAction('Explore the Memory Vault',()=>finish('Chapter complete. Optional discoveries remain.'))
}
// Distinct archival architecture: broad access aisles, inset storage bays and
// a long memory-bank motif. No physical component placement is implied.
function memoryDeck(){return stamp('memory:deck:main',32*S,CFG.rows*S,({c,p,plate,cut,oval,pool})=>{
 p(0,0,32*S,CFG.rows*S,'#0b0c18');
 const tones=[['#26283b','#53576e','#b7c7dd'],['#373141','#72667e','#f0cc88'],['#292f45','#625883','#c2b3ee'],['#263641','#4e7280','#9ce0eb'],['#393147','#8b6d9d','#dfb9f1']];
 for(let k of floors){let [x,y]=k.split(',').map(Number);if(x>=32)continue;let r=CFG.rooms.find(a=>x>=a.r[0]&&x<=a.r[2]&&y>=a.r[1]&&y<=a.r[3]),t=tones[r?.theme%5||0];p(x*S,y*S,S,S,t[0]);if(!r){let hor=floors.has(key(x-1,y))&&floors.has(key(x+1,y));if(hor){p(x*S,y*S+12,S,8,'#181624');p(x*S,y*S+15,S,2,'#786389')}else{p(x*S+12,y*S,8,S,'#181624');p(x*S+15,y*S,2,S,'#786389')}}}
 for(let r of CFG.rooms.filter(z=>z.r[0]<32)){let [a,b,d,e]=r.r,x=a*S,y=b*S,w=(d-a+1)*S,h=(e-b+1)*S,[base,rail,light]=tones[r.theme%5],cx=x+w/2,cy=y+h/2;
  // Wide carpet-like aisle and sparse machinery markings, not a repeated dotted tile.
  // Keep the archive aisle without a second decorative wall frame.
  p(cx-25,y+12,50,h-24,'#171b2b55');p(cx-27,y+12,2,h-24,rail);p(cx+25,y+12,2,h-24,rail);
  for(let i=128;i<h;i+=128)p(x+10,y+i,w-20,1,'#0b111b55');
  if(['training','diodes','target','interface'].includes(r.id)){
   let num=r.id==='target'?4:5,ww=34,gap=8,from=cx-(num*(ww+gap)-gap)/2;
   for(let i=0;i<num;i++){let xx=from+i*(ww+gap);plate(xx,cy-22,ww,44,4,rail,'#1b2032','#0d121e');p(xx+5,cy-14,ww-10,2,light);p(xx+5,cy+12,ww-10,2,rail);c.save();c.fillStyle=light;c.font='bold 11px monospace';c.textAlign='center';c.fillText(String(i).padStart(2,'0'),xx+ww/2,cy+4);c.restore()}
  }
  if(r.id==='reg'){for(let i=0;i<4;i++){let xx=cx-70+i*46;plate(xx,cy-18,34,36,5,rail,'#282238','#181323');p(xx+6,cy-9,22,2,light);p(xx+6,cy+6,22,2,rail);if(i<3)p(xx+34,cy-1,12,3,rail)}}
  for(let xx of [x+12,x+w-12])for(let yy of [y+12,y+h-12])pool(xx,yy,44,light+'29');
 }
 drawJoinedCorners(c,CFG.rooms,false)
})}
function memoryMachine(o,on){
 let role=o.id||o.sprite,lit=on?'#e7ccff':'#676678';
 if(!['usb','battery','io','selector','reg','target','interface','experimentMemory','network_rack'].includes(role))return processorMachine(o,on);
 return stamp('memory:machine:'+role+':'+on,64,64,({p,plate,cut,oval,pool})=>{
  plate(2,35,60,26,4,'#a7a4bd','#48445c','#201e31');p(7,54,50,2,'#9b87bb');
  if(role==='target'||role==='interface'||role==='network_rack'){
   plate(9,5,46,46,5,'#b0a4c4','#4d405e','#221b34');cut(15,11,34,33,3,'#171922');
   for(let row=0;row<4;row++){p(18,14+7*row,28,5,'#39334d');for(let j=0;j<3;j++){p(20+j*9,15+7*row,4,3,on?lit:'#635e73');if(on)pool(22+j*9,16+7*row,5,'#c6a2ff26')}}
  }else{
   plate(8,12,48,40,5,'#c1adc9','#51465f','#211d31');cut(13,17,38,25,3,'#141923');
   for(let i=0;i<5;i++){p(15+i*7,22,5,11,on?lit:'#555265');if(on)pool(17+i*7,27,9,'#e5bcff28')}
   for(let i=0;i<3;i++)p(21+i*9,45,5,3,i===0?lit:'#867295')
  }
 })
}

function interact(id){if(!ready||panel)return;id=id||target()?.id;let bot=bots.find(b=>b.id===id),o=bot?botObj(bot):byId[id];if(!o||!(bot?nearBot(o):near(o))||!available(id))return;route=[];queued=null;held=null;robotSpeech=null;if(o.memoryDemo)return useMemory(o.memoryDemo);if(o.powerDemo)return activatePowerLab(o.powerDemo);if(o.event&&state.io)return activateEventStation(o.event);if(o.arcade)return rack(o.arcade,true);if(o.finale)return openFinale(o.finale);if(o.field)return openFieldCheck(id);if(o.math)return openMathChallenge(id);if(o.experiment)return openExperiment();if(id==='toolkit'){state.toolkit=true;ping('Repair kit collected! +20 XP. Fix the auxiliary conduit and the robots.')}else if(id==='bridge'||id==='rail'||id==='storeConduit'||id==='archiveConduit')openWire(id);else if(id==='usb'||id==='battery')openSource(id);else if(id==='io'||id==='quiz'||id==='usbquiz')openQuizGroup(id);else if(id==='selector')openSelector();else if(id==='reg')openReg();else if(id==='target'||id==='interface')openChip(id);else if(id==='vault')openVault();else if(id==='scanner')openScanner();else if(id==='cache'){state.cache=true;ping('Spare component recovered! +15 XP. Saved to journal.')}else if(id==='storeEnter'||id==='archiveEnter')enterDungeon(id.replace('Enter',''));else if(id==='storeReturn'||id==='archiveReturn')leaveDungeon(id.replace('Return',''));else if(id==='storeLogic'||id==='archiveLogic')openDungeonLogic(id);else if(id==='storeParts'||id==='archiveParts'){state[id]=true;ping('Supply token +15 XP. Arcade power cell recovered.')}else if(id==='storeSpare'||id==='archiveSpare'){state[id]=true;ping((id==='storeSpare'?'Spare fuse':'Data module')+' recovered! +25 XP.')}else if(id==='storeReward'||id==='archiveReward')claimDungeon(id.replace('Reward',''));else if(bot){if(robotRepaired(id,state))talkToRobot(bot);else openBot(id)}else if(id==='exit')completion()}
$('action').onclick=()=>interact();$('journal').onclick=journal;$('close').onclick=closePanel;$('reset').onclick=()=>{if(busy||panel)return;openPanel('reset','RESTART CHAPTER?');$('content').append(elem('p','This will erase current chapter progress, dungeon rewards and arcade stages. Your unlocked wardrobe, companions and installed artwork are kept.'),button('Restart chapter',()=>{closePanel();resetGame()}));returnAction('Keep playing')};function resetGame(){let previous=state.arc.seed;state=fresh();if(previous===state.arc.seed)state.arc.seed=previous%2147483646+1;configure();bots=CFG.bots.map(b=>({...b,index:0,last:0}));route=[];queued=null;anim=null;held=null;notice='';until=0;robotSpeech=null;worldTime=0;shieldUntil=0;clearAlarm();panel=null;petReset();resize();refresh();intro()}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',a:'left',s:'down',d:'right',W:'up',A:'left',S:'down',D:'right'};addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'&&!panel&&!e.repeat&&!e.ctrlKey&&!e.metaKey){e.preventDefault();openExploration()}else if(e.key.toLowerCase()==='c'&&!panel&&!e.repeat&&!e.ctrlKey&&!e.metaKey){e.preventDefault();wardrobePanel()}else if(e.key.toLowerCase()==='g'&&!panel&&!e.repeat&&!e.ctrlKey&&!e.metaKey){guide()}else if(keys[e.key]&&!panel){e.preventDefault();route=[];queued=null;held=keys[e.key];move(held)}else if((e.key==='e'||e.key==='E')&&!panel){e.preventDefault();interact()}else if(e.key==='Escape'&&panel)closePanel();else if(panel&&e.key==='Tab'){let a=[...$('dialog').querySelectorAll('button:not(:disabled):not([hidden])')],i=a.indexOf(document.activeElement);if(a.length&&e.shiftKey&&i<=0){e.preventDefault();a.at(-1).focus()}else if(a.length&&!e.shiftKey&&(i===a.length-1||i<0)){e.preventDefault();a[0].focus()}}});addEventListener('keyup',e=>{if(keys[e.key]===held)held=null});addEventListener('blur',()=>{held=null;route=[];queued=null});for(let b of document.querySelectorAll('[data-dir]')){let d=b.dataset.dir;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);route=[];queued=null;held=d;move(d)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>held=null;b.onclick=e=>{if(e.detail===0)move(d)}}
canvas.addEventListener('pointerdown',e=>{if(panel)return;let r=canvas.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)*vw/r.width+cx)/S),y=Math.floor(((e.clientY-r.top)*vh/r.height+cy)/S);let o=allObjects().find(o=>o.id&&available(o.id)&&x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);if(o)goTo(o);else{queued=null;route=findRoute(x,y)||[];refresh();if(!route.length&&!walkable(x,y)){
 let hit=objects.find(a=>a.id&&x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h&&!a.pickup);
 if(hit||gateByCell.has(key(x,y)))ping(hit&&done(hit.id)?hit.label+' · already checked.':(hit?.label||'Door')+(showGoldTrail?' · locked. Follow the gold trail.':' · locked. Try Guide for the next step.'))
}}});
if(IS_MEMORY&&document.querySelector){document.title='The Lost Signal · Chapter 04 · Memory Vault';$('scene').setAttribute('aria-label','Explore the Memory Vault. Tap equipment to walk and interact.');$('pathbar').setAttribute('aria-label','Data storage progress');let h=document.querySelector('.title');if(h)h.textContent='MEMORY VAULT';let foot=document.querySelector('footer');if(foot?.firstChild)foot.firstChild.textContent='Fictional interior of a real micro:bit V2.21. Data storage grounded in ';let e=document.querySelector('.eyebrow');if(e)e.textContent='THE LOST SIGNAL · 04 / 09';for(let [i,t]of ['RECORD','INDEX','LOOP','RAM','FLASH'].entries())$('p'+i).textContent=t;}else if(IS_CONTROL&&document.querySelector){document.title='The Lost Signal · Chapter 03 · Control Room';$('scene').setAttribute('aria-label','Explore the Control Room. Tap equipment to walk and interact.');$('pathbar').setAttribute('aria-label','Control program progress');let h=document.querySelector('.title');if(h)h.textContent='CONTROL ROOM';let e=document.querySelector('.eyebrow');if(e)e.textContent='THE LOST SIGNAL · 03 / 09';for(let [i,t]of ['MISSION','INPUT','RULE','LOGIC','OUTPUT'].entries())$('p'+i).textContent=t;}else if(IS_PROCESSOR&&document.querySelector){document.title='The Lost Signal · Chapter 02 · Processor Core';$('scene').setAttribute('aria-label','Explore Processor Core. Tap equipment to walk and interact.');$('pathbar').setAttribute('aria-label','Program path progress');let foot=document.querySelector('footer');if(foot?.firstChild)foot.firstChild.textContent='Fictional interior of a real micro:bit V2.21. Program path grounded in ';let h=document.querySelector('.title');if(h)h.textContent='PROCESSOR CORE';let e=document.querySelector('.eyebrow');if(e)e.textContent='THE LOST SIGNAL · 02 / 09';for(let [i,t]of ['PROGRAM','LINK','FLASH','CPU','RAM'].entries())$('p'+i).textContent=t;}
init().then(()=>{configure();if(!walkable(state.x,state.y)){state=fresh();configure()}ready=true;petReset();refresh();if(!state.intro)intro();else if(!state.complete)ping('Welcome back. Tap Guide to continue.');requestAnimationFrame(loop)}).catch(e=>{$('mission').textContent='Artwork could not load.';console.error(e)});

}
startAdventure().catch(e=>{document.getElementById('mission').textContent=e.message+' Try reloading while online.';console.error(e)});

// Release companion: compact landscape control dock and 44px navigation targets.
