// Static release checks and service-worker/route logic tests; no licensed pack data.
import fs from 'node:fs';import crypto from 'node:crypto';import path from 'node:path';import vm from 'node:vm';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),root=path.join(dir,'../..');
const read=x=>fs.readFileSync(path.join(dir,x),'utf8'),html=read('index.html'),sw=read('sw.js'),manifest=JSON.parse(read('manifest.webmanifest'));
const gameFile=html.match(/src="\.\/(game-[a-f0-9]{12}\.js)"/)[1],game=read(gameFile),artFile=game.match(/fetch\('\.\/(art-[a-f0-9]{12}\.json)'\)/)[1],dungeonFile=game.match(/fetch\('\.\/(dungeon-art-[a-f0-9]{12}\.json)'\)/)[1],art={...JSON.parse(read(artFile)),...JSON.parse(read(dungeonFile))};
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,f))).digest('hex').slice(0,12);
assert.equal(gameFile,'game-'+hash(gameFile)+'.js');assert.equal(artFile,'art-'+hash(artFile)+'.json');assert.equal(dungeonFile,'dungeon-art-'+hash(dungeonFile)+'.json');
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
// Dungeon integrity: independently enumerate 4×4 Latin grids and prove each logical puzzle has one solution.
const dp=JSON.parse(game.match(/const DUNGEON_PUZZLES=(.+?);\nconst DUNGEONS/)[1]),perms=[];
function perm(a=[],left=[1,2,3,4]){if(!left.length){perms.push(a);return}for(const v of left)perm([...a,v],left.filter(x=>x!==v))}perm();
function unique(p){let answers=[];function visit(rows){if(rows.length===4){let ok=p.engineId==='futoshiki'?p.hSigns.every((row,r)=>row.every((s,c)=>!s||(s==='<'?rows[r][c]<rows[r][c+1]:rows[r][c]>rows[r][c+1])))&&p.vSigns.every((row,r)=>row.every((s,c)=>!s||(s==='^'?rows[r][c]<rows[r+1][c]:rows[r][c]>rows[r+1][c]))):p.cages.every(c=>c.cells.reduce((sum,[r,x])=>sum+rows[r][x],0)===c.target);if(ok)answers.push(rows);return}let r=rows.length;for(let a of perms)if(a.every((n,c)=>(!p.displayGrid[r][c]||p.displayGrid[r][c]===n)&&!rows.some(row=>row[c]===n)))visit([...rows,a])}visit([]);assert.equal(answers.length,1);assert.deepEqual(answers[0],p.solutionGrid)}
for(const p of Object.values(dp))unique(p);
const cfg=JSON.parse(game.slice(game.indexOf('CFG=')+4,game.indexOf(',QUESTIONS=')));
const obj=new Map(cfg.objects.filter(o=>o.id).map(o=>[o.id,o]));assert.equal(new Set(cfg.objects.filter(o=>o.id).map(o=>o.id)).size,cfg.objects.filter(o=>o.id).length);
const blocked=new Set();for(const o of cfg.objects){for(let x=o.x;x<o.x+o.w;x++)for(let y=o.y;y<o.y+o.h;y++){assert(Object.hasOwn(cfg.floors,x+','+y),o.id+' outside floor');if(o.id!=='cache'&&!o.pickup)blocked.add(x+','+y)}}
function reachable(start,closed){let seen=new Set([start.join(',')]),q=[start],gates=new Set(cfg.gates.filter(g=>closed.includes(g.id)).flatMap(g=>g.cells.map(c=>c.join(','))));for(let i=0;i<q.length;i++){let [x,y]=q[i];for(let [dx,dy]of [[0,1],[1,0],[0,-1],[-1,0]]){let a=x+dx,b=y+dy,k=a+','+b;if(Object.hasOwn(cfg.floors,k)&&!blocked.has(k)&&!gates.has(k)&&!seen.has(k)){seen.add(k);q.push([a,b])}}}return seen}
function nearSet(s,o){for(let x=o.x-1;x<=o.x+o.w;x++)for(let y=o.y-1;y<=o.y+o.h;y++)if(Math.max(o.x-x,0,x-(o.x+o.w-1))+Math.max(o.y-y,0,y-(o.y+o.h-1))===1&&s.has(x+','+y))return true;return false}
for(const [k,dy] of [['store',0],['archive',14]]){let start=[36,3+dy],both=[k+'Gate1',k+'Gate2'],first=reachable(start,both),second=reachable(start,[both[1]]),full=reachable(start,[]);assert(nearSet(first,obj.get(k+'Return'))&&nearSet(first,obj.get(k+'Parts'))&&nearSet(first,obj.get(k+'Conduit')));assert(!nearSet(first,obj.get(k+'Logic')));assert(nearSet(second,obj.get(k+'Logic'))&&!nearSet(second,obj.get(k+'Reward')));assert(nearSet(full,obj.get(k+'Reward'))&&full.size>=220);let b=cfg.bots.find(b=>b.id===k+'Bot');for(let i=0;i<b.path.length;i++){let [x,y]=b.path[i],[u,v]=b.path[(i+1)%b.path.length];assert.equal(Math.abs(x-u)+Math.abs(y-v),1);assert(second.has(x+','+y));}}

const cacheContent=new Map(),handlers={},deleted=[],scope='https://techtinker.club/quiz/lost-signal/';let online=true;
const cache={addAll:async requests=>{for(const r of requests){assert.equal(r.cache,'reload');cacheContent.set(r.url,'cached:'+r.url)}},put:async(r,x)=>cacheContent.set(r.url,x),match:async r=>cacheContent.get(typeof r==='string'?r:r.url)};
const caches={open:async()=>cache,keys:async()=>['other-app-cache','ttc-lost-signal-old'],delete:async x=>{deleted.push(x);return true},match:async()=>{throw Error('Global cache lookup would mix releases')}};
const swCtx={URL,Request,Set,Map,Promise,console,self:{registration:{scope},location:{origin:'https://techtinker.club'},addEventListener:(k,v)=>handlers[k]=v,skipWaiting:()=>{},clients:{claim:async()=>{}}},caches,fetch:async r=>{if(!online)throw Error('offline');return {ok:true,clone:()=>({ok:true})}}};
vm.createContext(swCtx);vm.runInContext(sw,swCtx);
let p;handlers.install({waitUntil:x=>p=x});await p;
for(const file of [gameFile,artFile,dungeonFile,'index.html'])assert(cacheContent.has(new URL(file,scope).href));
assert(cacheContent.has('https://techtinker.club/assets/quiz/questions.json'));
assert(!cacheContent.has(new URL('art.json',scope).href)&&!cacheContent.has(new URL('game.js',scope).href));
// Old worker only intercepts its exact unversioned URLs. New names must bypass it.
const oldUrls=new Set(['./','./index.html','./game.js','./art.json','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','/assets/quiz/questions.json'].map(f=>new URL(f,scope).href));
assert(!oldUrls.has(new URL(gameFile,scope).href)&&!oldUrls.has(new URL(artFile,scope).href));
handlers.activate({waitUntil:x=>p=x});await p;assert.deepEqual(deleted,['ttc-lost-signal-old']);
function request(url,mode='cors'){let result;handlers.fetch({request:{url,method:'GET',mode},respondWith:x=>result=x});return result}
online=false;assert.equal(await request(scope,'navigate'),'cached:'+scope+'index.html');assert.equal(await request('https://techtinker.club/assets/quiz/questions.json'),'cached:https://techtinker.club/assets/quiz/questions.json');assert.equal(await request(scope+artFile),'cached:'+scope+artFile);assert.equal(await request(scope+dungeonFile),'cached:'+scope+dungeonFile);assert.equal(await request(scope+gameFile),'cached:'+scope+gameFile);
assert.equal(request(scope+'game.js'),undefined);assert.equal(request(scope+'art.json'),undefined);assert.equal(request('https://techtinker.club/quiz/'),undefined);
console.log('PWA immutable build assets, old-worker bypass, scoped offline cache, manifest/icons, canonical question IDs, scene art and route repairs: PASS');

// Chapter contract. No question text, solutions or executable test hooks in the app shell.
assert.deepEqual([...ids].sort(),['w1-q1','w1-q10','w1-q2','w1-q5','w1-q6','w1-q7','w1-q9']);
const groups=vm.runInNewContext('('+game.match(/const GROUPS=(.+?),QMAP=/)[1]+')');
assert.deepEqual(Object.values(groups).flat().sort(),[...ids].sort());
assert.equal(cfg.rooms.length,21);assert.equal(cfg.bots.length,5);
assert.ok(html.includes('id="playfield"')&&html.includes('id="guide"')&&html.includes('safe-area-inset-bottom'));
assert.ok(game.includes('ttc-lostsignal-chapter1-expanded-v2')&&game.includes('ttc-lost-signal-art-v1'));
const hints={};vm.createContext(hints);
vm.runInContext(routeSource+'\n'+game.slice(game.indexOf('function wireHint('),game.indexOf('function openWire('))+';this.hint=wireHint',hints);
for(const route of Object.values(logic.ROUTES)){
 const result=logic.evalRoute(route,route.scramble);
 assert.match(hints.hint(route,route.scramble,result),/IN|row|branch/);
}
console.log('Chapter 1 IDs, terminal groups, rooms, save keys, guide and unsolved conduit feedback: PASS');

// Collection contract: earned-only, validated selection, persistent cosmetics independent of campaign.
const wardrobeModel=game.slice(game.indexOf('// WARDROBE MODEL START'),game.indexOf('// WARDROBE MODEL END'));
const wardrobeVM={};vm.createContext(wardrobeVM);
vm.runInContext(wardrobeModel+';this.normalise=normaliseCollection;this.earn=earnCollection;this.suits=SUITS;this.pets=PETS;',wardrobeVM);
const normal=x=>JSON.parse(JSON.stringify(x));
let coll=wardrobeVM.normalise({suits:['gold','invalid'],pets:['invalid'],skin:'invalid',pet:'comet'});
assert.deepEqual(normal(coll),{suits:['explorer','gold'],pets:['none'],skin:'explorer',pet:'none',unseen:false});
coll=wardrobeVM.normalise(null);assert.equal(wardrobeVM.earn(coll,{}).length,0);
assert.deepEqual(normal(wardrobeVM.earn(coll,{toolkit:true,bridge:true})).sort(),['copper','pip']);
assert.equal(wardrobeVM.earn(coll,{toolkit:true,bridge:true}).length,0);
assert.equal(wardrobeVM.earn(coll,{arc:{cleared:[2,2]}}).length,0);
assert.deepEqual(normal(wardrobeVM.earn(coll,{arc:{cleared:[3,0]}})).sort(),['orbit','violet']);
assert.deepEqual(normal(wardrobeVM.earn(coll,{arc:{cleared:[3,3]}})).sort(),['comet','gold']);
wardrobeVM.earn(coll,{vault:true,scanner:true,complete:true,storeReward:true,archiveReward:true});
assert.equal(coll.suits.length,7);assert.equal(coll.pets.length,6);
coll.skin='gold';coll.pet='comet';let re=wardrobeVM.normalise(normal(coll));assert.equal(re.skin,'gold');assert.equal(re.pet,'comet');assert.equal(wardrobeVM.earn(re,{}).length,0);
assert(game.includes("ttc-lostsignal-wardrobe-v1")&&game.includes("petStep(from,t)")&&game.includes("companionPose(t)")&&game.includes("Wardrobe & companions")&&game.includes("Star Invaders")&&!game.includes("Comet Orchard"));
console.log('Wardrobe achievement unlocks, no duplicate rewards, locked selection rejection, persisted collection and champion flags: PASS');

// Exploration and updates: preserve hidden rooms, gates, migration, and the player's local data.
const mapModel=game.slice(game.indexOf('// EXPLORATION MODEL START'),game.indexOf('// EXPLORATION MODEL END'));
const mapVM={};vm.createContext(mapVM);
vm.runInContext(mapModel+';this.fresh=newMap;this.restore=restoreMap;this.survey=surveyMap;this.corners=cornerPieces;',mapVM);
const plain=x=>JSON.parse(JSON.stringify(x));
const tileSet=new Set(['1,1','2,1','3,1','4,1','5,1','1,2','1,3','3,3','4,3']);
const has=(x,y)=>tileSet.has(x+','+y),passed=(x,y)=>has(x,y)&&x!==3;
let found=mapVM.survey([1,1],6,has,passed);
assert(found.includes('3,1'));assert(!found.includes('4,1'));assert(!found.includes('3,3'));assert(found.includes('1,3'));
found=mapVM.survey([1,1],2,has,has);assert(!found.includes('4,1'));
let oldMap=mapVM.restore(null);assert(oldMap.legacy);assert.equal(oldMap.walked.length,0);
assert.deepEqual(plain(mapVM.restore({seen:['1,1','1,1','-5,2','99,30'],walked:['2,1','1,1'],show:false,initialised:true})),{seen:['1,1','2,1'],walked:['2,1','1,1'],show:false,legacy:false,initialised:true});
for(let room of cfg.rooms)for(let corner of mapVM.corners(room,(x,y)=>Object.hasOwn(cfg.floors,x+','+y)))assert(!Object.hasOwn(cfg.floors,corner.x+','+corner.y));
const regRoom=cfg.rooms.find(r=>r.id==='reg');assert(mapVM.corners(regRoom,(x,y)=>Object.hasOwn(cfg.floors,x+','+y)).some(c=>c.x===29&&c.y===7));
const releaseModel=game.slice(game.indexOf('// RELEASE DETECTION START'),game.indexOf('// RELEASE DETECTION END'));
const releaseVM={};vm.createContext(releaseVM);vm.runInContext(releaseModel+';this.diff=releaseDiff;',releaseVM);
assert.equal(releaseVM.diff(gameFile,html),'current');assert.equal(releaseVM.diff(gameFile,'<script src="./game-0123456789ab.js" defer></script>'),'game-0123456789ab.js');
assert.equal(releaseVM.diff(gameFile,'<html><h1>Not available</h1></html>'),null);
assert(html.includes('id="minimap"')&&html.includes('id="check-update"')&&html.includes('id="reload-update"'));
assert(game.includes('drawJoinedCorners(c,CFG.rooms,k)')&&game.includes('discoverExploration();save();refreshMiniMap()'));
console.log('Exploration: fog stops at locked gates, migration validates keys, corner joins never paint floor, explicit update detects immutable build: PASS');

// Every wall junction is derived from topology: connected edges symmetric, no floor altered,
// and all three topologies are actually present in the current chapter.
vm.runInContext('this.wallGraph=wallConnections;this.junction=isWallJunction',mapVM);
let wallGraph=mapVM.wallGraph(cfg.rooms,(x,y)=>Object.hasOwn(cfg.floors,x+','+y)),degree={};
for(let [tile,neighbors] of wallGraph){
 assert(!Object.hasOwn(cfg.floors,tile));degree[neighbors.size]=(degree[neighbors.size]||0)+1;
 for(let n of neighbors){assert(wallGraph.get(n).has(tile));let [x,y]=tile.split(',').map(Number),[u,v]=n.split(',').map(Number);assert.equal(Math.abs(x-u)+Math.abs(y-v),1)}
}
assert(degree[3]>0&&degree[4]>0);assert([...wallGraph].some(([k,n])=>n.size===2&&mapVM.junction(k,n)));
assert(game.includes('c.getImageData(px,py,S,S)')&&game.includes('profile(cell,n)')&&game.includes('c.putImageData(out,px,py)'));
console.log('Connected wall network: L corners, T intersections and four-way intersections all present; no floor or gate painted:',degree);
