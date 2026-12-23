// Static release checks and service-worker/route logic tests; no licensed pack data.
import fs from 'node:fs';import crypto from 'node:crypto';import path from 'node:path';import vm from 'node:vm';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),root=path.join(dir,'../..');
const read=x=>fs.readFileSync(path.join(dir,x),'utf8'),html=read('index.html'),sw=read('sw.js'),manifest=JSON.parse(read('manifest.webmanifest'));
const gameFile=html.match(/src="\.\/(game-[a-f0-9]{12}\.js)"/)[1],game=read(gameFile),artFile=game.match(/fetch\('\.\/(art-[a-f0-9]{12}\.json)'\)/)[1],art=JSON.parse(read(artFile));
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,f))).digest('hex').slice(0,12);
assert.equal(gameFile,'game-'+hash(gameFile)+'.js');assert.equal(artFile,'art-'+hash(artFile)+'.json');
const bankPath=process.env.TTC_CANONICAL_BANK||path.join(root,'assets/quiz/questions.json'),bank=JSON.parse(fs.readFileSync(bankPath,'utf8'));
assert(html.includes('rel="manifest"')&&html.includes('apple-touch-icon')&&html.includes('src="./'+gameFile+'"'));assert(manifest.start_url==='./'&&manifest.scope==='./'&&manifest.display==='standalone');
for(const s of manifest.icons){assert(fs.existsSync(path.join(dir,s.src)));if(s.type==='image/png'){const b=fs.readFileSync(path.join(dir,s.src));assert(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));const n=parseInt(s.sizes);assert.equal(b.readUInt32BE(16),n);assert.equal(b.readUInt32BE(20),n)}}
new vm.Script(game);new vm.Script(sw);assert(game.includes("fetch('/assets/quiz/questions.json'"));assert(!game.includes('data:image/png;base64,iVBOR'));assert(!html.includes('data:image/png;base64,iVBOR'));
const ids=JSON.parse(game.match(/QUESTION_IDS=(\[[^;]+?\]), LOCAL_KEY/)[1]);const all=new Map(Object.values(bank.weeks).filter(x=>!x.locked).flatMap(w=>w.questions).map(q=>[q.id,q]));assert.equal(ids.length,7);assert.equal(new Set(ids).size,7);for(const id of ids){assert(all.has(id));assert(!game.includes(all.get(id).question),'question text duplicated in game source')}
const keys=JSON.parse(game.match(/ART_KEYS=(\[[^;]+?\]), QUESTION_IDS/)[1]);assert(keys.every(k=>art[k]));for(const [k,v] of Object.entries(art)){assert(v.startsWith('data:image/png;base64,'),k);const b=Buffer.from(v.split(',')[1],'base64');assert(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),k)}
for (const scene of ['story-intro','story-restored']) {assert(game.includes("picture('"+scene+"'"));const b=Buffer.from(art[scene].split(',')[1],'base64');assert.equal(b.readUInt32BE(16),400);assert.equal(b.readUInt32BE(20),224)}
assert(html.includes('.story-frame img:only-child')&&html.includes('aspect-ratio:400/224'));assert(!game.includes("picture('rover_robot','Stranded rover')"));
const routeSource=game.slice(game.indexOf('const ROUTES='),game.indexOf('const colors=',game.indexOf('const ROUTES=')));const logic={};vm.createContext(logic);vm.runInContext(routeSource+'this.ROUTES=ROUTES;this.evalRoute=evaluateRoute;',logic);
for(const d of Object.values(logic.ROUTES)){assert(!logic.evalRoute(d,d.scramble).pass);assert(logic.evalRoute(d,d.masks.map(()=>0)).pass)}
const cacheContent=new Map(),handlers={},deleted=[],scope='https://techtinker.club/quiz/lost-signal/';let online=true;
const cache={addAll:async requests=>{for(const r of requests){assert.equal(r.cache,'reload');cacheContent.set(r.url,'cached:'+r.url)}},put:async(r,x)=>cacheContent.set(r.url,x),match:async r=>cacheContent.get(typeof r==='string'?r:r.url)};
const caches={open:async()=>cache,keys:async()=>['other-app-cache','ttc-lost-signal-old'],delete:async x=>{deleted.push(x);return true},match:async()=>{throw Error('Global cache lookup would mix releases')}};
const swCtx={URL,Request,Set,Map,Promise,console,self:{registration:{scope},location:{origin:'https://techtinker.club'},addEventListener:(k,v)=>handlers[k]=v,skipWaiting:()=>{},clients:{claim:async()=>{}}},caches,fetch:async r=>{if(!online)throw Error('offline');return {ok:true,clone:()=>({ok:true})}}};
vm.createContext(swCtx);vm.runInContext(sw,swCtx);
let p;handlers.install({waitUntil:x=>p=x});await p;
for(const file of [gameFile,artFile,'index.html'])assert(cacheContent.has(new URL(file,scope).href));
assert(cacheContent.has('https://techtinker.club/assets/quiz/questions.json'));
assert(!cacheContent.has(new URL('art.json',scope).href)&&!cacheContent.has(new URL('game.js',scope).href));
// Old worker only intercepts its exact unversioned URLs. New names must bypass it.
const oldUrls=new Set(['./','./index.html','./game.js','./art.json','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','/assets/quiz/questions.json'].map(f=>new URL(f,scope).href));
assert(!oldUrls.has(new URL(gameFile,scope).href)&&!oldUrls.has(new URL(artFile,scope).href));
handlers.activate({waitUntil:x=>p=x});await p;assert.deepEqual(deleted,['ttc-lost-signal-old']);
function request(url,mode='cors'){let result;handlers.fetch({request:{url,method:'GET',mode},respondWith:x=>result=x});return result}
online=false;assert.equal(await request(scope,'navigate'),'cached:'+scope+'index.html');assert.equal(await request('https://techtinker.club/assets/quiz/questions.json'),'cached:https://techtinker.club/assets/quiz/questions.json');assert.equal(await request(scope+artFile),'cached:'+scope+artFile);assert.equal(await request(scope+gameFile),'cached:'+scope+gameFile);
assert.equal(request(scope+'game.js'),undefined);assert.equal(request(scope+'art.json'),undefined);assert.equal(request('https://techtinker.club/quiz/'),undefined);
console.log('PWA immutable build assets, old-worker bypass, scoped offline cache, manifest/icons, canonical question IDs, scene art and route repairs: PASS');
