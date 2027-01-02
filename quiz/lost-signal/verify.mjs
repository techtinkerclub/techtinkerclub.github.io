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
new vm.Script(game);new vm.Script(sw);
// Repaired robots are optional characters, never new puzzles or reward flags.
const robotModel=game.slice(game.indexOf('// FRIENDLY ROBOT MODEL START'),game.indexOf('// FRIENDLY ROBOT MODEL END'));
const {robotRepaired,robotReply}=vm.runInNewContext(robotModel+';({robotRepaired,robotReply})');
const labels={selector:'test console',rail:'test lock'};
for(const id of ['botA','botB','botC','storeBot','archiveBot','unknown']){
 for(let bits=0;bits<64;bits++){
  const s={[id]:!!(bits&1),selector:!!(bits&2),rail:!!(bits&4),storeLogic:!!(bits&8),storeConduit:!!(bits&16),storeReward:!!(bits&32),archiveLogic:!!(bits&8),archiveConduit:!!(bits&16),archiveReward:!!(bits&32)};
  const before=JSON.stringify(s);
  assert.equal(robotRepaired(id,s),id!=='unknown'&&!!(bits&1));
  const reply=robotReply(id,s,labels);
  assert.equal(!!reply,robotRepaired(id,s));assert.equal(JSON.stringify(s),before);
  if(reply&&id==='botA')assert.equal(reply.includes('test console'),!s.selector);
  if(reply&&id==='botB')assert.equal(reply.includes('test lock'),!s.rail);
  if(reply&&id.endsWith('Bot')&&id!=='unknown')assert.equal(reply.includes('Collect the upgrade'),!!(bits&8)&&!!(bits&16)&&!(bits&32));
 }
}
assert(game.includes("robotRepaired(id,state))talkToRobot(bot);else openBot(id)"));
assert(game.includes("!available(id)||robotRepaired(id,state)"));
// Optional-route discovery is based on existing gate and save flags. Never changes state.
// Exhaust locked, newly unlocked, visited, partial/rewarded and inside-wing states.
const discoveryModel=game.slice(game.indexOf('// WING DISCOVERY MODEL START'),game.indexOf('// WING DISCOVERY MODEL END'));
const discover=vm.runInNewContext(discoveryModel+';wingDiscovery');
for(let mask=0;mask<256;mask++){
 const s={storeVisited:!!(mask&1),archiveVisited:!!(mask&2),storeReward:!!(mask&4),archiveReward:!!(mask&8),storeConduit:!!(mask&16),archiveConduit:!!(mask&32)};
 const allow=k=>k==='store'?!!(mask&64):!!(mask&128),before=JSON.stringify(s);
 const expected=['store','archive'].filter(k=>allow(k)&&!s[k+'Visited']&&!s[k+'Reward']&&!s[k+'Conduit']);
 for(const here of [null,'store','archive']){
  const r=discover(s,here,allow);
  assert.deepEqual([...r.fresh],expected);assert.equal(r.completed,+s.storeReward + +s.archiveReward);
  assert.equal(r.label,!here&&expected.length?'Wings '+expected.length+' new':'Wings '+r.completed+'/2');
  assert.equal(JSON.stringify(s),before);
 }
}
assert(game.includes("fetch('/assets/quiz/questions.json'"));assert(!game.includes('data:image/png;base64,iVBOR'));assert(!html.includes('data:image/png;base64,iVBOR'));
const ids=JSON.parse(game.match(/QUESTION_IDS=(\[[^;]+?\]), LOCAL_KEY/)[1]);const all=new Map(Object.values(bank.weeks).filter(x=>!x.locked).flatMap(w=>w.questions).map(q=>[q.id,q]));assert.equal(ids.length,7);assert.equal(new Set(ids).size,7);for(const id of ids){assert(all.has(id));assert(!game.includes(all.get(id).question),'question text duplicated in game source')}
const keys=JSON.parse(game.match(/ART_KEYS=(\[[^;]+?\]), QUESTION_IDS/)[1]);assert(keys.every(k=>art[k]));for(const [k,v] of Object.entries(art)){assert(v.startsWith('data:image/png;base64,'),k);const b=Buffer.from(v.split(',')[1],'base64');assert(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),k)}
for (const scene of ['story-intro','story-restored']) {assert(game.includes("picture('"+scene+"'"));const b=Buffer.from(art[scene].split(',')[1],'base64');assert.equal(b.readUInt32BE(16),400);assert.equal(b.readUInt32BE(20),224)}
assert(html.includes('.story-frame img:only-child')&&html.includes('aspect-ratio:400/224'));assert(!game.includes("picture('rover_robot','Stranded rover')"));
const routeSource=game.slice(game.indexOf('const ROUTES='),game.indexOf('const colors=',game.indexOf('const ROUTES=')));const logic={IS_PROCESSOR:false};vm.createContext(logic);vm.runInContext(routeSource+'this.ROUTES=ROUTES;this.evalRoute=evaluateRoute;',logic);
for(const d of Object.values(logic.ROUTES)){assert(!logic.evalRoute(d,d.scramble).pass);assert(logic.evalRoute(d,d.masks.map(()=>0)).pass)}
// Dungeon integrity: independently enumerate 4×4 Latin grids and prove each logical puzzle has one solution.
const dp=JSON.parse(game.match(/const DUNGEON_PUZZLES=(.+?);\nconst FINALE_LOGIC_POOLS/)[1]),perms=[];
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

// Official renderer image cache is keyed only by exact code and mode, never by answers.
const visualsName=game.match(/fetch\('\.\/(makecode-visuals-[a-f0-9]{12}\.json)'\)/)[1];assert.equal(visualsName,'makecode-visuals-'+hash(visualsName)+'.json');
const visuals=JSON.parse(read(visualsName));assert.equal(visuals.format,'ttc-makecode-visuals-v1');assert.equal(visuals.provenance.run,51087537654);
const visualKey=vm.runInNewContext(game.slice(game.indexOf('function visualKey('),game.indexOf('function visualRecord('))+';visualKey');
const expectedVisuals=new Set();
for(let i=1;i<=6;i++){let q=all.get('w13-q'+i),sources=[...(q.makecode?[[q.makecode,false]]:[]),...(q.pieces||[]).map(p=>[p.makecode,true]),...(q.blockOptions||[]).map(p=>[p,true])];for(const [code,mode] of sources){let key=visualKey(code,mode),entry=visuals.images[key];assert(entry,'missing renderer image for '+q.id);expectedVisuals.add(key);assert(/^[a-f0-9]{16}$/.test(entry.source));assert(entry.width>0&&entry.height>0);assert.match(entry.image,/^data:image\/webp;base64,/);let b=Buffer.from(entry.image.split(',')[1],'base64');assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');assert(!visuals.images[visualKey(code+' ',mode)]);}}
assert.equal(expectedVisuals.size,19);assert.equal(Object.keys(visuals.images).length,19);
assert(cacheContent.has(scope+visualsName));assert.equal(await request(scope+visualsName),'cached:'+scope+visualsName);
console.log('19 canonical MakeCode renderer visuals, exact source/mode keys, immutable cache offline: PASS');
console.log('PWA immutable build assets, old-worker bypass, scoped offline cache, manifest/icons, canonical question IDs, scene art and route repairs: PASS');

// Chapter contract. No question text, solutions or executable test hooks in the app shell.
assert.deepEqual([...ids].sort(),['w1-q1','w1-q10','w1-q2','w1-q5','w1-q6','w1-q7','w1-q9']);
const groups=vm.runInNewContext('('+game.match(/const GROUPS=(.+?),QMAP=/)[1]+')');
assert.deepEqual(Object.values(groups).flat().sort(),[...ids].sort());
assert.equal(cfg.rooms.length,23);assert.equal(cfg.bots.length,5);
assert.ok(html.includes('id="playfield"')&&html.includes('id="guide"')&&html.includes('safe-area-inset-bottom'));
assert.ok(game.includes('ttc-lostsignal-chapter1-expanded-v2')&&game.includes('ttc-lost-signal-art-v1'));
// New repair interface uses the original upstream engine bundle (not legacy toy routes).
const vendorFile=html.match(/src="\.\/(repair-engines-[a-f0-9]{12}\.js)"/)[1];
assert.equal(vendorFile,'repair-engines-'+hash(vendorFile)+'.js');
assert(html.indexOf(vendorFile)<html.indexOf(gameFile));
assert(cacheContent.has(new URL(vendorFile,scope).href));
assert.equal(await request(scope+vendorFile),'cached:'+scope+vendorFile);
const vendor=read(vendorFile),repairVM={Buffer};vm.createContext(repairVM);
vm.runInContext(vendor,repairVM);
const sourceHashes=[...vendor.matchAll(/\/\* upstream: assets\/99club\/([^ ]+) \| Git blob ([a-f0-9]{40}) \*\/\n/g)];
assert.equal(sourceHashes.length,7);
for(const [i,m] of sourceHashes.entries()){let end=i+1<sourceHashes.length?sourceHashes[i+1].index:vendor.length;let bytes=Buffer.from(vendor.slice(m.index+m[0].length,end).replace(/\n;\n\n?$/,''));let hash=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');assert.equal(hash,m[2],m[1]+' copied byte-for-byte')}
const repairCode=game.slice(game.indexOf('// REPAIR PUZZLES START'),game.indexOf('// REPAIR PUZZLES END'));
vm.runInContext(repairCode+';this.make=makeRepairPuzzle;this.pass=repairPassed;this.issues=repairIssues;this.cable=nextCable;this.bit=nextBit;',repairVM);
const N=repairVM.TT99NumberLogicGames;assert.equal(N.DEDUCTION.VERSION,'2.10.0');
let checked=0,signatures=new Set();
for(const chapter of [1,2])for(const id of ['bridge','rail','storeConduit','archiveConduit','botA','botB','botC','storeBot','archiveBot'])for(let seed=1;seed<=12;seed++){
 const d=repairVM.make(id,chapter,seed),p=d.p;
 assert(N.validate(p).ok);assert(N.DEDUCTION.audit(p).solved);
 const answer=d.engine==='hashi'?p.edges.map(e=>e.solution):p.solutionGrid.flat();
 const start=d.engine==='hashi'?p.edges.map(()=>0):p.displayGrid.flat();
 assert(!repairVM.pass(d,start));assert(repairVM.pass(d,answer));
 const wrong=answer.slice();wrong[0]=d.engine==='hashi'?(wrong[0]+1)%3:1-wrong[0];assert(!repairVM.pass(d,wrong));
 if(d.engine==='hashi'){assert(p.edges.some(e=>e.solution===0));assert(p.edges.some(e=>e.solution===2))}
 const again=repairVM.make(id,chapter,seed);assert.equal(JSON.stringify(d),JSON.stringify(again));
 signatures.add(JSON.stringify(d.engine==='hashi'?p.islands:p.displayGrid));checked++;
}
assert(signatures.size>checked*.8);
// Rule diagnostics must describe a violated rule, not compare to the hidden solution.
const mkNet=(islands,edges)=>({engine:'hashi',p:{islands,edges}});
const crossing=mkNet([{r:0,c:1,clue:1},{r:2,c:1,clue:1},{r:1,c:0,clue:1},{r:1,c:2,clue:1}],[{a:0,b:1},{a:2,b:3}]);
assert.match(repairVM.issues(crossing,[1,1]),/cross/);
const separated=mkNet([{r:0,c:0,clue:1},{r:0,c:1,clue:1},{r:2,c:0,clue:1},{r:2,c:1,clue:1}],[{a:0,b:1},{a:2,b:3}]);
assert.match(repairVM.issues(separated,[1,1]),/separate/);assert.match(repairVM.issues(separated,[0,0]),/still need/);assert.match(repairVM.issues(separated,[2,0]),/too many/);
let binary={engine:'takuzu',p:{size:4}};
assert.match(repairVM.issues(binary,[0,0,0,1,...Array(12).fill(null)]),/Three/);
assert.match(repairVM.issues(binary,[0,0,1,0,...Array(12).fill(null)]),/too many/);
// identical complete rows with remaining rows/cols not exceeding balance
assert.match(repairVM.issues(binary,[0,1,0,1,0,1,0,1,...Array(8).fill(null)]),/identical/);
assert.match(repairVM.issues(binary,Array(16).fill(null)),/blank/);
assert.deepEqual([0,1,2].map(repairVM.cable),[1,2,0]);assert.deepEqual([null,0,1].map(repairVM.bit),[0,1,null]);
assert(html.includes('repair-practice-toggle')&&html.includes('min-height:44px'));

assert(game.includes('repairDraft')&&game.includes("state[id]=true;finish('Network repaired!")&&game.includes("state[id]=true;finish('Robot repaired!"));
console.log('99 Studio repair engines copied verbatim; '+checked+' unique, deduction-solvable seeded repairs; incorrect and blank entries rejected; offline bundle: PASS');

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
const mapVM={IS_MEMORY:false,IS_PROCESSOR:false,IS_CONTROL:false,CFG:cfg};vm.createContext(mapVM);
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
assert(game.includes('thinWallPlan(width,height,offset,has,t)')&&game.includes('function compactGate(g)'));
console.log('Connected wall network: L corners, T intersections and four-way intersections all present; no floor or gate painted:',degree);

// Chapter 2 extends the same runtime; separate content and saves.
const chapter2=JSON.parse(game.match(/const CHAPTER2_CFG=(.+?);\nif\(IS_PROCESSOR\)/)[1]);
const secondIds=JSON.parse(game.match(/const CHAPTER2_IDS=(\[[^;]+?\]);/)[1]);
const secondGroups=JSON.parse(game.match(/const CHAPTER2_GROUPS=(.+?);/)[1]);
assert.deepEqual(Object.values(secondGroups).flat(),secondIds);assert.equal(secondIds.length,8);assert.equal(new Set(secondIds).size,8);
for(let id of secondIds){assert(all.has(id));assert(!game.includes(all.get(id).question))}
const processorArtFile=game.match(/fetch\('\.\/(processor-art-[a-f0-9]{12}\.json)'\)/)[1];assert.equal(processorArtFile,'processor-art-'+hash(processorArtFile)+'.json');
assert(cacheContent.has(new URL(processorArtFile,scope).href));assert.equal(await request(scope+processorArtFile),'cached:'+scope+processorArtFile);const processorBackground=Buffer.from(JSON.parse(read(processorArtFile)).background.split(',')[1],'base64');assert.equal(processorBackground.readUInt32BE(16),32*32);assert.equal(processorBackground.readUInt32BE(20),25*32);
assert.equal(chapter2.rooms.length,23);assert.equal(chapter2.bots.length,5);assert.equal(chapter2.cols,cfg.cols);assert.equal(chapter2.rows,cfg.rows);
assert.notDeepEqual(chapter2.rooms.slice(0,9),cfg.rooms.slice(0,9));assert.deepEqual(chapter2.objects.filter(o=>o.x>=32),cfg.objects.filter(o=>o.x>=32));
const objects2=new Map(chapter2.objects.filter(o=>o.id).map(o=>[o.id,o])),blocked2=new Set();
for(const o of chapter2.objects)for(let x=o.x;x<o.x+o.w;x++)for(let y=o.y;y<o.y+o.h;y++){let k=x+','+y;assert(Object.hasOwn(chapter2.floors,k));if(o.id!=='cache'&&!o.pickup){assert(!blocked2.has(k),'overlapping objects: '+k);blocked2.add(k)}}
const reach2=closed=>{let gates=new Set(chapter2.gates.filter(g=>closed.includes(g.id)).flatMap(g=>g.cells.map(c=>c.join(',')))),q=[chapter2.start],seen=new Set([chapter2.start.join(',')]);for(let i=0;i<q.length;i++)for(let [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){let a=q[i][0]+dx,b=q[i][1]+dy,k=a+','+b;if(!seen.has(k)&&Object.hasOwn(chapter2.floors,k)&&!gates.has(k)&&!blocked2.has(k)){seen.add(k);q.push([a,b])}}return seen};
const closed2=['selector','reg','target','interface','vault'],start2=reach2(closed2),link2=reach2(['reg','target','interface']),flash2=reach2(['target','interface']),full2=reach2([]);
for(let id of ['toolkit','bridge','usb','battery','io'])assert(nearSet(start2,objects2.get(id)),id);
assert(!nearSet(start2,objects2.get('selector')));assert(nearSet(link2,objects2.get('selector')));assert(!nearSet(link2,objects2.get('reg')));assert(nearSet(flash2,objects2.get('reg'))&&nearSet(flash2,objects2.get('rail')));assert(!nearSet(flash2,objects2.get('target'))&&!nearSet(flash2,objects2.get('interface')));
for(let id of ['target','quiz','interface','usbquiz','exit','vault','scanner','storeEnter','archiveEnter'])assert(nearSet(full2,objects2.get(id)),id);
for(let bot of chapter2.bots.filter(b=>!b.id.startsWith('store')&&!b.id.startsWith('archive'))){for(let i=0;i<bot.path.length;i++){let [x,y]=bot.path[i],[u,v]=bot.path[(i+1)%bot.path.length];assert(full2.has(x+','+y));assert.equal(Math.abs(x-u)+Math.abs(y-v),1)}}
let graph2=mapVM.wallGraph(chapter2.rooms,(x,y)=>Object.hasOwn(chapter2.floors,x+','+y));
for(let [tile,next]of graph2){assert(!Object.hasOwn(chapter2.floors,tile));for(let n of next)assert(graph2.get(n).has(tile))}
const p2=JSON.parse(game.match(/const CHAPTER2_PUZZLES=(.+?);\nif\(IS_PROCESSOR\)/)[1]);
unique(p2.storeLogic);unique(p2.archiveLogic);
let p2path=p2.vault,locs=new Map(p2path.solutionGrid.flatMap((r,y)=>r.map((v,x)=>[v,[x,y]])));for(let i=1;i<16;i++){let [a,b]=locs.get(i),[c,d]=locs.get(i+1);assert.equal(Math.abs(a-c)+Math.abs(b-d),1)}assert(p2path.displayGrid.flat().filter(v=>!v).length>=4);
let p2non=p2.scanner;const rows=a=>a.map(r=>{let n=r.join('').split(/0+/).filter(Boolean).map(s=>s.length);return n.length?n:[0]});assert.deepEqual(rows(p2non.solutionGrid),p2non.rowClues);assert.deepEqual(rows(p2non.solutionGrid[0].map((_,x)=>p2non.solutionGrid.map(r=>r[x]))),p2non.colClues);
const simVM={};vm.createContext(simVM);vm.runInContext(game.match(/const CODE_TILES=\[[\s\S]*?\];/)[0]+game.slice(game.indexOf('function normalCode('),game.indexOf('function processorCodeText('))+';this.working=workingCode;this.trial=trialCode;this.normal=normalCode;',simVM);
let choices=['zero','one','two','show','setone'];for(let step of [1,2]){let counts=0;for(let a of choices)for(let b of choices.filter(z=>z!==a))for(let c of choices.filter(z=>z!==a&&z!==b))if(simVM.working([a,b,c],step))counts++;assert.equal(counts,1);assert(simVM.working(['zero',step===1?'one':'two','show'],step));assert(!simVM.working(['zero','show',step===1?'one':'two'],step))}
assert.deepEqual(plain(simVM.normal(['zero','zero','INVALID'])),['zero',null,null]);
assert(game.includes('ttc-lostsignal-chapter2-v1')&&game.includes("url.searchParams.set('chapter',String(CHAPTER_NUMBER))")&&game.includes('Continue to Chapter 2 · Processor Core'));
console.log('Chapter 2: immutable theme, eight canonical IDs, distinct reachable 14-objective layout, patrol/wall topology, four 99 Studio puzzles, two executable code variants, independent saves and chapter navigation: PASS');

// Chapter 2 has a genuinely separate environment, not a tint on the old station.
assert(game.includes('if(IS_PROCESSOR)return processorDeck(k)'));
assert(game.includes('if(IS_PROCESSOR)return processorGate(g)'));
assert(game.includes('IS_PROCESSOR?processorMachine(o,live):machine(o,live)'));
assert(game.includes("stamps.delete('processor:deck:dungeon')"));
assert(game.includes("c.restore();drawJoinedCorners(c,CFG.rooms,k)"));
assert(game.includes('siliconPalette')&&game.includes('lithographic')&&game.includes('Broad 3x3 tile panels'));
console.log('Independent Processor Core substrate, silicon equipment, bus gates and matching junction contract: PASS');

// One shared return control per modal. A completed panel may change its action,
// but another panel must always reset both the label and close handler.
const modalNodes=Object.fromEntries(['dialog','close','modalTitle','content','feedback','shade'].map(id=>[id,{hidden:false,disabled:false,textContent:'',replaceChildren(){},focus(){}}]));
const modalEvents=[];
const modalVM={$:id=>modalNodes[id],alertZone:null,guideShield:false,guideHold:false,route:[],queued:null,held:null,panel:null,busy:false,state:{intro:true},refresh(){},stopArc(){},canvas:{focus(){}},ping:m=>modalEvents.push(m)};
vm.createContext(modalVM);
vm.runInContext(game.slice(game.indexOf('function returnAction('),game.indexOf('function speaker(')),modalVM);
modalVM.openPanel('quiz','EXECUTION DIAGNOSTIC');
assert.equal(modalNodes.close.textContent,'Return to world');assert.equal(modalNodes.close.hidden,false);
modalVM.returnAction('Return to world',()=>modalVM.finish('Diagnostic complete'));
modalNodes.close.onclick();assert.equal(modalVM.panel,null);assert.deepEqual(modalEvents,['Diagnostic complete']);
modalVM.openPanel('journal','FIELD JOURNAL');modalNodes.close.onclick();
assert.equal(modalVM.panel,null);assert.deepEqual(modalEvents,['Diagnostic complete'],'stale success callback on next panel');
modalVM.openPanel('intro','INCOMING TRANSMISSION',true);assert.equal(modalNodes.close.hidden,true);
modalVM.openPanel('reset','RESTART CHAPTER?');modalVM.returnAction('Keep playing');
assert.equal(modalNodes.close.hidden,false);assert.equal(modalNodes.close.textContent,'Keep playing');modalNodes.close.onclick();assert.equal(modalVM.panel,null);
assert(!game.includes("button('Return to world'")&&!game.includes('Back to map'),'duplicate return button must not be added to content');
assert.equal((game.match(/returnAction\('Return to world',\(\)=>finish\('Diagnostic/g)||[]).length,2);
console.log('One modal return action, diagnostic success callback, label/handler reset and mandatory panel protection: PASS');

// Matching sockets must never present an answer-majority in straight rows.
const patchVM={};vm.createContext(patchVM);
vm.runInContext(game.slice(game.indexOf('function usablePatchOrder('),game.indexOf('function patchPanel(')),patchVM);
for (const q of [...ids,...secondIds].map(id=>all.get(id)).filter(q=>q.type==='drag-drop')){
 assert.equal(new Set(q.correctMatches).size,q.terms.length);
 assert.equal(patchVM.usablePatchOrder(q.correctMatches,q.correctMatches),false);
 let seed=1317,variants=new Set();
 for(let n=0;n<256;n++){
  const order=patchVM.shuffledPatchOrder(q.correctMatches,()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
  assert(patchVM.usablePatchOrder(order,q.correctMatches));assert(order.filter((v,i)=>v===q.correctMatches[i]).length<=1);
  variants.add(order.join(','));
 }
 assert(variants.size>1,'matching layout must remain random');
 const fallback=patchVM.shuffledPatchOrder(q.correctMatches,()=>0.999999);
 assert(patchVM.usablePatchOrder(fallback,q.correctMatches));
}
console.log('Matching socket shuffle: 512 draws, fallback, no answer-majority alignment: PASS');

// Mobile arcade controls: dead zone, horizontal-only steering, four-way cardinal
// mapping, drag/change/release and pointer cancellation. Preserve engine rules.
const joystickEvents=[];
const joystickElem=(tag,text,cls)=>({tag,textContent:text,className:cls,children:[],style:{},classList:{add(){},remove(){}},append(...x){this.children.push(...x)},getBoundingClientRect(){return {left:0,top:0,width:120,height:120}},setAttribute(){},setPointerCapture(){}});
const joyVM={elem:joystickElem};vm.createContext(joyVM);
vm.runInContext(game.slice(game.indexOf('function thumbDirection('),game.indexOf('function playBay(')),joyVM);
for(const [x,y,h,expected] of [[0,0,false,[0,0]],[8,2,false,[0,0]],[48,4,false,[1,0]],[-48,40,false,[-1,0]],[6,-45,false,[0,-1]],[6,45,false,[0,1]],[0,45,true,[0,0]],[-48,45,true,[-1,0]]])
 assert.deepEqual(plain(joyVM.thumbDirection(x,y,60,h)),expected);
let joy=joyVM.thumbStick(false,(x,y)=>joystickEvents.push([x,y]));
const event=(x,y,pointerId=1)=>({clientX:x,clientY:y,pointerId,preventDefault(){}});
joy.root.onpointerdown(event(60,60));joy.root.onpointermove(event(115,62));joy.root.onpointermove(event(61,4));joy.root.onpointercancel(event(61,4));joy.root.onpointermove(event(110,60));
assert.deepEqual(joystickEvents,[[0,0],[1,0],[0,-1],[0,0]]);
for(let m=0;m<6;m++){assert(!joyVM.arcadeRepeat(m,1));assert.equal(joyVM.arcadeRepeat(m,6),[0,2,3,5].includes(m))}
assert(html.includes('id="expeditions"')&&html.includes('id="steer-toggle"')&&html.includes('@media(pointer:coarse)')&&html.includes('.controls.manual .dpad'));
assert(game.includes("if(!o){openExpeditions();return}")&&game.includes("button('Explore wings & arcades',openExpeditions)"));
console.log('Arcade thumbstick dead zone, pointer capture/cancel, six mode repeat policies and touch controls: PASS');
// Preserve historical games, titles, pool-specific RNG calls and rewards.
const previousArc=read('game-16fcba2553ba.js'),sliceArc=(source,a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
assert.equal(sliceArc(game,'function cartridge(','function thumbDirection('),sliceArc(previousArc,'function cartridge(','function thumbDirection('));
function extractPlans(source){const c={};vm.createContext(c);vm.runInContext(sliceArc(source,'const wings=','let bays=' )+';this.titleList=titles;',c);return c}
const oldArc=extractPlans(previousArc),priorSeven=extractPlans(read('game-2add3705027a.js')),newArc=extractPlans(game);
assert.deepEqual(plain(newArc.titleList.slice(0,6)),plain(oldArc.titleList));
let seenCargo=0;for(let seed=1;seed<=4096;seed++){
 for(const pool of [3,6]){assert.deepEqual(plain(newArc.plans(seed,pool)),plain(oldArc.plans(seed,pool)));assert.equal(newArc.restoreRun({seed,pool}).pool,pool)}
 const pair=newArc.plans(seed,7);assert.deepEqual(plain(pair),plain(priorSeven.plans(seed,7)));assert.equal(newArc.restoreRun({seed,pool:7}).pool,7);assert.notEqual(pair[0].game,pair[1].game);seenCargo+=pair.some(b=>b.game===6);const newer=newArc.plans(seed,8);assert.notEqual(newer[0].game,newer[1].game);assert(newer.every(b=>b.game>=0&&b.game<8));
}
assert(newArc.plans(38136,7)[0].game===6&&newArc.plans(38136,7)[0].slot===0);assert.equal(newArc.newRun().pool,8);assert.equal(newArc.restoreRun({seed:1}).pool,3);
const cargoVM={};vm.createContext(cargoVM);vm.runInContext(sliceArc(game,'const CARGO_LEVELS=','function drawCargo(')+';this.levels=CARGO_LEVELS;',cargoVM);
let sizes=[];for(let stage=1;stage<=3;stage++){
 const v=cargoVM.cargoStage(stage),moves=[[0,-1],[1,0],[0,1],[-1,0]],key=(p,b)=>p+'|'+[...b].sort((a,b)=>a-b).join(','),q=[{p:v.p,b:[...v.boxes],path:[]}],seen=new Set([key(v.p,v.boxes)]);let solution=null;
 for(let i=0;i<q.length;i++){let a=q[i];if(a.b.every(x=>v.targets.has(x))){solution=a.path;break}for(let [dx,dy] of moves){let p=a.p+dx+dy*v.w,b=[...a.b],n=p+dx+dy*v.w;if(v.walls.has(p))continue;if(b.includes(p)){if(b.includes(n)||v.walls.has(n))continue;b[b.indexOf(p)]=n}let k=key(p,b);if(!seen.has(k)){seen.add(k);q.push({p,b,path:[...a.path,[dx,dy]]})}}}
 assert(solution);sizes.push(solution.length);const start=key(v.p,v.boxes);assert(v.step(...solution[0]));assert(v.undo());assert.equal(key(v.p,v.boxes),start);assert.equal(v.moves,0);for(let d of solution)assert(v.step(...d));assert(v.won&&v.got===v.goal);assert(!v.undo()&&!v.step(1,0));console.log('Cargo stage',stage,'shortest moves',solution.length,'states',seen.size,'verified undo and clear');
}
assert(sizes[0]<sizes[1]&&sizes[1]<sizes[2]);
console.log('Arcade pool migration: 8,192 historical assignments unchanged; seven-game pair uniqueness; three solvable Cargo Shift stages: PASS');


// Untimed arcade descent: independently enumerate reachable states and verify increasing difficulty and failure.
const courierVM={};vm.createContext(courierVM);vm.runInContext(sliceArc(game,'const COURIER_LEVELS=','function drawCourier('),courierVM);
let lengths=[];for(let stage=1;stage<=3;stage++){
 const initial=courierVM.courierStage(stage),key=v=>[v.x,v.h,v.vx,v.vy,v.fuel].join(','),q=[{v:initial,steps:[]}],seen=new Set([key(initial)]);let solution;
 for(let i=0;i<q.length;i++){let {v,steps}=q[i];if(v.won){solution={v,steps};break}if(v.lost||steps.length>=35)continue;for(let a of ['coast','brake','left','right']){let n=courierVM.courierStep(v,a),id=key(n);if(!seen.has(id)){seen.add(id);q.push({v:n,steps:[...steps,a]})}}}
 assert(solution&&solution.v.h===0&&solution.v.vy<=2&&Math.abs(solution.v.vx)<=1&&Math.abs(solution.v.x-solution.v.pad)<=solution.v.half);assert.equal(courierVM.courierStep(solution.v,'coast'),solution.v);lengths.push(solution.steps.length);
 let fall=initial;for(let j=0;j<20&&!fall.lost&&!fall.won;j++)fall=courierVM.courierStep(fall,'coast');assert(fall.lost);assert.equal(courierVM.courierStep(fall,'brake'),fall);
 assert.equal(courierVM.courierStep({...initial,fuel:0},'brake').turn,0);console.log('Lunar Courier stage',stage,'shortest',solution.steps.length,'steps,',seen.size,'states');
}
assert.deepEqual(lengths,[7,8,10]);assert.equal(newArc.plans(38929,8)[0].game,7);assert.equal(newArc.plans(38929,8)[0].slot,0);
console.log('12,288 legacy arcade assignments unchanged; eight-cartridge pool; all three Lunar Courier stages solvable: PASS');

// Field checks: existing fixture geometry, disjoint topic pools, reproducible
// two-question draws, and persisted selections (including old-save migration).
const fieldProfiles=JSON.parse(game.match(/const FIELD_PROFILES=(.+?);/)[1]);
for(const chapter of [1,2]){
 const specs=fieldProfiles[chapter],board=chapter===1?cfg:chapter2,main=new Set(chapter===1?ids:secondIds),allField=new Set();
 assert.equal(specs.length,chapter===1?2:3);
 for(const s of specs){
  assert(board.objects.some(o=>o.x===s.x&&o.y===s.y&&!o.id),s.id);
  assert(s.pool.length>=2);for(const id of s.pool){assert(all.has(id)&&!main.has(id)&&!allField.has(id),id);allField.add(id);assert(['multiple-choice','drag-drop','order','block-choice','led-grid'].includes(all.get(id).type))}
 }
 const fieldVM={FIELD_STATIONS:specs,MAIN_QUESTION_IDS:main,QMAP:Object.fromEntries(all)};
 vm.createContext(fieldVM);vm.runInContext(game.slice(game.indexOf('function fieldPool('),game.indexOf('function fieldRecord(')),fieldVM);
 for(let seed=1;seed<=64;seed++){
  const r=plain(fieldVM.restoreField(null,seed));assert.deepEqual(plain(fieldVM.restoreField(null,seed)),r);
  for(let s of specs){assert.equal(new Set(r[s.id].ids).size,2);assert(r[s.id].ids.every(i=>s.pool.includes(i)));r[s.id].answered=[r[s.id].ids[0],r[s.id].ids[0],'bad-id']}
  const restored=plain(fieldVM.restoreField(r,seed+1));
  for(let s of specs){assert.deepEqual(restored[s.id].ids,r[s.id].ids);assert.deepEqual(restored[s.id].answered,[r[s.id].ids[0]]);const unused=s.pool.find(q=>!r[s.id].ids.includes(q));if(unused){r[s.id].practice=[unused,unused,r[s.id].ids[0],'bad-id'];const saved=plain(fieldVM.restoreField(r,seed+1));assert.deepEqual(saved[s.id].practice,[unused]);assert.deepEqual(saved[s.id].ids,r[s.id].ids)}}
 }
}
assert(game.includes("if(o.field)return openFieldCheck(id)")&&game.includes("s.field=restoreField(v.field,s.arc.seed)")&&game.includes("fieldXP()+75*"));
console.log('Optional field checks: canonical-only, disjoint chapter pools, 128 reproducible plans, old-save migration, preserved selections: PASS');

// Original standalone arithmetic engine loads after the old repair bundle.
// Check exact upstream blob, cache, and that old seeded repairs are unchanged.
const mathEngineFile=html.match(/src="\.\/(maths-arithmetic-[a-f0-9]{12}\.js)"/)[1];
assert.equal(mathEngineFile,'maths-arithmetic-'+hash(mathEngineFile)+'.js');
const arithBytes=fs.readFileSync(path.join(dir,mathEngineFile));assert.equal(crypto.createHash('sha1').update(Buffer.from('blob '+arithBytes.length+'\0')).update(arithBytes).digest('hex'),'d963cec7a1ce38603e65e67c751c2dcb0bb593b0');
assert(cacheContent.has(new URL(mathEngineFile,scope).href));
assert(html.indexOf(vendorFile)<html.indexOf(mathEngineFile)&&html.indexOf(mathEngineFile)<html.indexOf(gameFile));
const oldRepair=JSON.stringify(N.generate('hashi',{engineSettings:{hashi:{difficulty:'easy',islandCount:'7'}}},'unchanged-maths-test'));
vm.runInContext(read(mathEngineFile),repairVM);assert.equal(JSON.stringify(N.generate('hashi',{engineSettings:{hashi:{difficulty:'easy',islandCount:'7'}}},'unchanged-maths-test')),oldRepair);
const mathVM={};vm.createContext(mathVM);vm.runInContext(vendor,mathVM);vm.runInContext(read(mathEngineFile),mathVM);
vm.runInContext(game.slice(game.indexOf('const MATH_STATIONS='),game.indexOf('const MATH_BY_ID='))+game.slice(game.indexOf('const MATH_HISTORY_LIMIT='),game.indexOf('function fieldRecord('))+';this.specs=MATH_STATIONS;',mathVM);
assert.equal(mathVM.specs.length,10);assert.equal(new Set(mathVM.specs.map(s=>s.id)).size,10);
for (let chapter of [1,2,3,4])for(let spec of mathVM.specs){
 const board=chapter===1?cfg:chapter===2?chapter2:JSON.parse(game.match(new RegExp("const CHAPTER"+chapter+"_CFG=(.+?);\\n"))[1]);if(['brokencalc','operationgrid','numberwheels','mathsmines'].includes(spec.engine)){
  assert(Object.hasOwn(board.floors,spec.x+','+spec.y));
  assert(!board.objects.some(o=>spec.x>=o.x&&spec.x<o.x+o.w&&spec.y>=o.y&&spec.y<o.y+o.h));
  assert(!board.gates.some(g=>g.cells.some(([x,y])=>x===spec.x&&y===spec.y)));
  assert(game.includes("pickup:true});")&&game.includes("for(let o of MATH_STATIONS.slice(-4))CFG.objects.push"));
 }else assert(board.objects.some(o=>o.x===spec.x&&o.y===spec.y&&!o.id));
 for(let seed=1;seed<=32;seed++){
  let rec={seen:[],won:false};for(let visit=0;visit<4;visit++){
   let p=mathVM.nextMathPuzzle(spec,chapter,seed,rec);assert(mathVM.mathValid(spec,p,chapter));if(p.engineId==='mathsmines'){const gems=new Set(p.solutionGems);for(const [k,n] of Object.entries(p.clues)){const [r,c]=k.split(':').map(Number);assert(!gems.has(k));assert.equal([...gems].filter(g=>{const [x,y]=g.split(':').map(Number);return Math.abs(x-r)<=1&&Math.abs(y-c)<=1}).length,n)}assert(!mathVM.mathPassed(p,Array(p.gemCount).fill(p.solutionGems[0])));assert(mathVM.TT99NumberLogicGames.V140.MINES.logic(p.size,p.clues,p.gemCount,gems).solved);assert(mathVM.gemDifficultyOK(p,chapter));const [minBlank,minRound,maxRound]=chapter===1?[3,2,4]:chapter===2?[5,3,6]:[6,4,7];let q=mathVM.gemLogicProfile(p);assert(q.solved&&q.rounds>=minRound&&q.rounds<=maxRound&&q.localRounds>=minRound-1);assert.equal(q.rounds,mathVM.gemLogicProfile({...p,clues:Object.fromEntries(Object.entries(p.clues).reverse())}).rounds);assert(p.size*p.size-p.gemCount-Object.keys(p.clues).length>=minBlank)}assert.equal(new Set(rec.seen).size,visit+1);const a=mathVM.mathTargetValues(p);assert(mathVM.mathPassed(p,a));if(p.engineId==='numberwheels'&&chapter>=3){let swapped=a.flatMap((v,i)=>i%2===0?[a[i+1],v]:[]);assert(mathVM.mathPassed(p,swapped));}assert(!mathVM.mathPassed(p,a.map(()=>'')));assert(!mathVM.mathPassed(p,a.map(()=>null)));let wrong=[...a];wrong[0]=typeof wrong[0]==='number'?wrong[0]+1:'invalid';assert(!mathVM.mathPassed(p,wrong))
  }
  const migrated=plain(mathVM.restoreMath({[spec.id]:{won:true,seen:rec.seen}}));assert(migrated[spec.id].won);assert.deepEqual(migrated[spec.id].seen,rec.seen);for(let other of mathVM.specs.filter(o=>o.id!==spec.id)){assert(!migrated[other.id].won);assert.deepEqual(migrated[other.id].seen,[])}
 }
}
console.log('Ten original Studio maths types in four chapters: 5,120 fresh unique visits, validation, old repair invariance, separate save and offline assets: PASS');

// Cable multiplicity must remain readable at CSS-pixel scale, in both axes
// and in the isolated practice example. 3 px traces with an 8 px clear gap.
assert(html.includes('.repair-link.h.double::before{top:-7px}.repair-link.h.double::after{top:4px}'));
assert(html.includes('.repair-link.v.double::before{left:-7px}.repair-link.v.double::after{left:4px}'));
assert(html.includes('.repair-demo-link.count-2::before{top:0}.repair-demo-link.count-2::after{top:11px}'));
assert(!html.includes('border-top:6px double #eac681')&&!html.includes('border-left:6px double #eac681'));
assert(game.includes("(v[i]===2?'Two cables':'One cable')"));
console.log('Hashi double trace spacing: 8 CSS px separation on both axes and practice panel; original coordinates/logic unchanged: PASS');

// Stock Control should require sums rather than one missing digit per line.
const stockPools=JSON.parse(game.match(/const CAGE_VARIANTS=(.+?);\nconst PROCESSOR_ARCHIVE_POOL/)[1]);
let stockCount=0;
for(let ch=0;ch<2;ch++){
 assert.equal(stockPools[ch].length,12);assert.equal(new Set(stockPools[ch].map(p=>p.seed)).size,12);
 for(let p of stockPools[ch]){
  const givens=p.displayGrid.flat().filter(Boolean).length;
  assert(ch===0?givens>=3&&givens<=4:givens>=1&&givens<=2);
  assert(p.cages.some(c=>c.cells.length===3));
  for(let i=0;i<4;i++){assert(p.displayGrid[i].filter(Boolean).length<=2);assert(p.displayGrid.filter(r=>r[i]).length<=2)}
  let withoutSums=0;
  function latin(rows=[]){if(rows.length===4){withoutSums++;return}let r=rows.length;for(let a of perms)if(a.every((n,c)=>(!p.displayGrid[r][c]||p.displayGrid[r][c]===n)&&!rows.some(row=>row[c]===n)))latin([...rows,a])}
  latin();assert(withoutSums>=4);unique(p);assert(N.validate(p).ok);let audit=N.DEDUCTION.audit(p);assert(audit.solved&&audit.indirectEliminations===0&&audit.passes>=3);
  let upstream=N.generate('arithmeticcages',{yearGroups:[5,6],engineSettings:{arithmeticcages:{difficulty:'standard',gridSize:'4',operations:'add',cageSize:'larger'}}},p.seed);
  assert.deepEqual(plain(upstream.cages),p.cages);assert.deepEqual(plain(upstream.solutionGrid),p.solutionGrid);stockCount++
 }
}
console.log('Stock Control: '+stockCount+' original 99 Studio profiles, totals essential, unique and deduction-solvable without branching: PASS');

// Transfer chambers are physically separate, both gates are indispensable,
// and the exit is unreachable until a chosen additional signal is verified.
for(let [config,reach,objects] of [[cfg,closed=>reachable(cfg.start,closed),obj],[chapter2,reach2,objects2]]){
 assert.equal(config.rows,36);assert(config.rooms.some(r=>r.id==='finale'));
 const shut=reach(['finalEntryGate','finalDoor']),inside=reach(['finalDoor']),ready=reach([]);
 assert(nearSet(shut,objects.get('finalEntry'))&&!nearSet(shut,objects.get('finalLogic'))&&!nearSet(shut,objects.get('finalMath'))&&!nearSet(shut,objects.get('exit')));
 for(let id of ['finalHardware','finalCode','finalLogic','finalMath'])assert(nearSet(inside,objects.get(id)));
 assert(!nearSet(inside,objects.get('exit'))&&nearSet(ready,objects.get('exit')));
}
const finalePools=JSON.parse(game.match(/const FINALE_LOGIC_POOLS=(.+?);\nconst FINALE_MATH_SPEC/)[1]);
for(let pool of finalePools){
 assert.equal(pool.length,12);
 for(let p of pool){unique(p);assert(N.validate(p).ok);let audit=N.DEDUCTION.audit(p);assert(audit.solved&&!audit.indirectEliminations);assert(p.displayGrid.flat().filter(Boolean).length>=5&&p.displayGrid.flat().filter(Boolean).length<=6)}
}
for(let ch of [1,2]){
 const spec={id:'finalMath',engine:ch===1?'numbertrail':'functionmachine'};
 // Same generator and validation path is exercised in the math runtime suite.
 assert(game.includes("final?2:chapterNo"));assert(game.includes("FINAL"));assert(game.includes('state.complete||finalReady()&&finalCount()>=3'));
}
console.log('Transfer chamber: two physical gates, four reachable terminals, 24 unique no-guess logic profiles, prior achievements and legacy completion preserved: PASS');

// Processor Core must not regress to easier optional puzzles.
const archiveProfiles=JSON.parse(game.match(/const PROCESSOR_ARCHIVE_POOL=(.+?);\nconst PROCESSOR_SCANNER_POOL/)[1]);
const scannerProfiles=JSON.parse(game.match(/const PROCESSOR_SCANNER_POOL=(.+?);\nfunction scannerPuzzle/)[1]);
assert.equal(archiveProfiles.length,12);assert.equal(scannerProfiles.length,12);
const lsig=p=>JSON.stringify([p.displayGrid,p.hSigns,p.vSigns]);
assert(archiveProfiles.every(p=>!finalePools[1].some(q=>lsig(q)===lsig(p))));
for(let p of archiveProfiles){
 unique(p);assert(N.validate(p).ok&&N.DEDUCTION.audit(p).solved);assert(p.displayGrid.flat().filter(Boolean).length>=5&&p.displayGrid.flat().filter(Boolean).length<=6);
 let withoutSigns=0;function latin(rows=[]){if(rows.length===4){withoutSigns++;return}let r=rows.length;for(let a of perms)if(a.every((n,c)=>(!p.displayGrid[r][c]||p.displayGrid[r][c]===n)&&!rows.some(row=>row[c]===n)))latin([...rows,a])}latin();assert(withoutSigns>=2)
}
for(let p of scannerProfiles){assert(N.validate(p).ok);let a=N.DEDUCTION.audit(p);assert(a.solved&&!a.indirectEliminations&&a.passes>=3);assert([...p.rowClues,...p.colClues].filter(c=>c.length>=2).length>=4)}
assert(game.includes('function storyDialogue(lines)')&&game.includes("['You'")&&game.includes("['Rover'")&&html.includes('.player-turn .speech-bubble'));
console.log('Processor optional difficulty: 12 new distinct inequality puzzles and 12 multirun picture puzzles; original engines, no-guess, distinct from finale; story portrait styling: PASS');

const finalModel=game.slice(game.indexOf('const FINALE_LOGIC_POOLS='),game.indexOf('const DUNGEONS='));
for(let chapter of [1,2]){
 const box={IS_PROCESSOR:chapter===2,coreCount:()=>box.count,count:12};vm.createContext(box);vm.runInContext(finalModel+';this.spec=FINALE_MATH_SPEC;',box);
 for(let complete of [false,true])for(let count of [12,13])for(let logic of [false,true])for(let won of [false,true]){
  box.count=count;box.state={complete,finale:box.restoreFinale({logic,math:{won}},19)};
  assert.equal(box.finalReady(),complete||count===13);
  assert.equal(box.finalDoorOpen(),complete||(count===13&&(logic||won)));
  assert.equal(box.finalBonus(),logic&&won?25:0);
 }
 // Real generator route used by the chapter's maths terminal: distinct visits even after success.
 for(let seed=1;seed<=16;seed++){let rec={seen:[],won:false};
  for(let visit=0;visit<4;visit++){
   let p=mathVM.nextMathPuzzle(box.spec,2,seed,rec);assert(mathVM.mathValid(box.spec,p,2));assert(mathVM.mathPassed(p,mathVM.mathTargetValues(p)));assert(!mathVM.mathPassed(p,mathVM.mathTargetValues(p).map(()=>'')));assert.equal(new Set(rec.seen).size,visit+1)
  }
 }
}
console.log('Transfer state truth table: both choices, no early exit, legacy completion, one-time bonus and 128 fresh maths visits: PASS');

// Readability and scaffolding: all directions use the same chevron shape,
// and each hint is inferred from only the visible clues, not the solution.
const hintVM={};vm.createContext(hintVM);vm.runInContext(game.slice(game.indexOf('const INEQ_DIRECTIONS='),game.indexOf('function gridHint('))+';this.hint=inequalityHint;this.directions=INEQ_DIRECTIONS;',hintVM);
assert.deepEqual(Object.fromEntries(Object.entries(hintVM.directions).map(([a,b])=>[a,b.direction])),{'<':'left','>':'right','^':'up',v:'down'});
for(let [d,t] of [['left',45],['right',225],['up',135],['down',315]])assert(html.includes('.ineq-mark.'+d+'{transform:rotate('+t+'deg)}'));
assert(html.includes('.ineq-mark{width:10px;height:10px;box-sizing:border-box;border-left:2.5px solid #f5cf84;border-bottom:2.5px solid #f5cf84'));
let hintSteps=0;
for(let p of [dp.archiveLogic,...archiveProfiles,...finalePools.flat()]){
 let g=p.displayGrid.map(r=>r.slice()),visible={hSigns:p.hSigns,vSigns:p.vSigns};
 while(g.flat().includes(0)){
  let h=hintVM.hint(g,visible);assert(!h.error&&h.cell,'Expected a useful next step');
  let [r,c]=h.cell;assert.equal(g[r][c],0);assert.equal(h.number,p.solutionGrid[r][c],'Hint must be a forced true deduction');
  g[r][c]=h.number;hintSteps++;
 }
 assert.deepEqual(g,p.solutionGrid);
 let wrong=p.displayGrid.map(r=>r.slice());wrong[0][0]=wrong[0][1]=1;assert(hintVM.hint(wrong,visible).error)
}
console.log('Inequalities: 37 grids, '+hintSteps+' visible-clue hint steps, contradiction feedback and identical chevrons in four directions: PASS');

// Map abbreviations belong to the chapter's actual room names, not reused power-room IDs.
// A label may be omitted if the known floor cannot fit it; the accessible list remains.
const mapLabelsSource=game.slice(game.indexOf('// MAP LABEL MODEL START'),game.indexOf('// MAP LABEL MODEL END'));
const labelsVM={};vm.createContext(labelsVM);
vm.runInContext(mapLabelsSource+';this.name=mapRoomName;this.plan=mapLabelPlan;this.intersects=labelIntersects;',labelsVM);
assert.equal(labelsVM.name(cfg.rooms.find(r=>r.id==='source'),false),'SOURCE');
assert.equal(labelsVM.name(chapter2.rooms.find(r=>r.id==='source'),true),'WORKBENCH');
assert.equal(labelsVM.name(chapter2.rooms.find(r=>r.id==='diodes'),true),'USB/SWD');
assert.equal(labelsVM.name(chapter2.rooms.find(r=>r.id==='reg'),true),'FLASH');
assert.equal(labelsVM.name(chapter2.rooms.find(r=>r.id==='target'),true),'CORTEX-M4');
assert.equal(labelsVM.name(chapter2.rooms.find(r=>r.id==='interface'),true),'RAM');
assert.equal(labelsVM.name({...chapter2.rooms.find(r=>r.id==='storeWorkshop'),label:'RETRO WORKSHOP'},true),'RETRO');
assert.equal(labelsVM.name({...chapter2.rooms.find(r=>r.id==='archiveWorkshop'),label:'PIXEL LOUNGE'},true),'PIXEL');
const mapDistricts=[{x:0,y:0,w:32,h:36,canvasH:320},{x:32,y:0,w:28,h:14,canvasH:178},{x:32,y:14,w:28,h:14,canvasH:178}];
let labelChecks=0;
for(const [model,processor] of [[cfg,false],[chapter2,true]]){
 for(const district of mapDistricts){
  const tile=Math.floor(Math.min((320-8)/district.w,(district.canvasH-8)/district.h)),ox=Math.floor((320-district.w*tile)/2),oy=Math.floor((district.canvasH-district.h*tile)/2);
  const rooms=model.rooms.filter(r=>r.r[0]>=district.x&&r.r[0]<district.x+district.w&&r.r[1]>=district.y&&r.r[1]<district.y+district.h);
  const pxy=(x,y)=>({x:ox+(x-district.x+.5)*tile,y:oy+(y-district.y+.5)*tile});
  const portals=model.objects.filter(o=>o.portal&&o.x>=district.x&&o.x<district.x+district.w&&o.y>=district.y&&o.y<district.y+district.h).map(o=>({x:ox+(o.x-district.x)*tile,y:oy+(o.y-district.y)*tile,w:tile,h:tile}));
  // Real room bounds plus every potential player position within each room.
  const baseKnown=rooms.map(room=>({room,fullyKnown:true,current:false}));
  const isFloor=(x,y)=>Object.hasOwn(model.floors,x+','+y);
  for(const room of rooms){const [a,b,c,d]=room.r;for(let x=a;x<=c;x++)for(let y=b;y<=d;y++){
   const player=pxy(x,y),known=baseKnown.map(k=>({...k,current:k.room===room}));
   const out=labelsVM.plan(known,district,tile,ox,oy,s=>s.length*6.63,player,portals,isFloor,processor);
   const occupied=[...portals,{x:player.x-7,y:player.y-7,w:14,h:14}];
   for(const label of out){
    const source=rooms.find(r=>r.id===label.id),[l,t,r,f]=source.r,{box}=label;
    assert(box.x>=ox+(l-district.x)*tile+1-1e-8&&box.x+box.w<=ox+(r+1-district.x)*tile-1+1e-8);
    assert(box.y>=oy+(t-district.y)*tile+1-1e-8&&box.y+box.h<=oy+(f+1-district.y)*tile-1+1e-8);
    assert(!occupied.some(z=>labelsVM.intersects(z,box)));occupied.push(box);
    assert.notEqual(label.text,'');if(processor&&label.id==='source')assert.equal(label.text,'WORKBENCH');
   }
   assert(out.length>=rooms.length-2,'too many labels omitted in fully discovered map');
   // A never-discovered room cannot produce a map label.
   assert(!labelsVM.plan([{room,fullyKnown:false,current:true}],district,tile,ox,oy,s=>s.length*6.63,player,portals,isFloor,processor).length);
   assert(!labelsVM.plan([{room,fullyKnown:true,current:true}],district,tile,ox,oy,s=>s.length*6.63,player,portals,()=>false,processor).length);
   labelChecks++;
  }}
 }
}
assert(game.includes("'portal','Passage'")&&html.includes('.map-legend .portal'));
console.log('Map labels: '+labelChecks+' real room/player configurations, no marker/portal/label overlap, no fog reveal and correct chapter terminology: PASS');

// Chapter 3: independent room graph, canonical bank references and verified decision semantics.
const chapter3=JSON.parse(game.match(/const CHAPTER3_CFG=(.+?);\nif\(IS_CONTROL\)/)[1]);
const c3ids=JSON.parse(game.match(/const CHAPTER3_IDS=(\[[^;]+?\]);/)[1]);
const c3groups=JSON.parse(game.match(/const CHAPTER3_GROUPS=(.+?);\nconst ACTIVE_GROUPS/)[1]);
assert.deepEqual(Object.values(c3groups).flat(),c3ids);assert.equal(c3ids.length,10);assert.equal(new Set(c3ids).size,10);
const cp=JSON.parse(game.match(/const FIELD_PROFILES=(.+?);/)[1])[3];
for(const id of [...c3ids,...cp.flatMap(x=>x.pool)]){assert(all.has(id));assert(['multiple-choice','drag-drop','order','block-choice','led-grid'].includes(all.get(id).type));assert(!game.includes(all.get(id).question))}
assert(!cp.some(x=>x.pool.some(id=>c3ids.includes(id))));assert.notDeepEqual(chapter3.rooms.filter(r=>r.r[0]<32).map(r=>r.r),chapter2.rooms.filter(r=>r.r[0]<32).map(r=>r.r));
const c3blocks=new Set(),c3objects=new Map();
for(const o of chapter3.objects){if(o.id){assert(!c3objects.has(o.id));c3objects.set(o.id,o)}
 for(let x=o.x;x<o.x+o.w;x++)for(let y=o.y;y<o.y+o.h;y++){let k=x+','+y;assert(Object.hasOwn(chapter3.floors,k),'chapter3 off-floor '+k);if(o.id!=='cache'&&!o.pickup){assert(!c3blocks.has(k),'chapter3 overlap '+k);c3blocks.add(k)}}
}
for(const f of cp){assert(chapter3.objects.some(o=>!o.id&&o.x===f.x&&o.y===f.y))}
for(const bot of chapter3.bots){for(let i=0;i<bot.path.length;i++){let [x,y]=bot.path[i],[a,b]=bot.path[(i+1)%bot.path.length];assert(Object.hasOwn(chapter3.floors,x+','+y)&&!c3blocks.has(x+','+y));assert.equal(Math.abs(x-a)+Math.abs(y-b),1)}}
function reach3(closed){let start=chapter3.start,q=[start],seen=new Set([start.join(',')]),gates=new Set(chapter3.gates.filter(g=>closed.includes(g.id)).flatMap(g=>g.cells.map(c=>c.join(','))));
 for(let i=0;i<q.length;i++){let [x,y]=q[i];for(let [dx,dy]of [[0,1],[1,0],[0,-1],[-1,0]]){let a=x+dx,b=y+dy,k=a+','+b;if(Object.hasOwn(chapter3.floors,k)&&!c3blocks.has(k)&&!gates.has(k)&&!seen.has(k)){seen.add(k);q.push([a,b])}}}return seen
}
const stages=[['selector','reg','target','interface','vault','finalEntryGate','finalDoor'],['reg','target','interface','finalEntryGate','finalDoor'],['target','interface','finalEntryGate','finalDoor'],['finalEntryGate','finalDoor'],['finalDoor'],[]];
for(let [i,required] of [['toolkit','bridge','usb','battery','io'],['selector','vault','scanner'],['reg','rail'],['target','quiz','interface','usbquiz','finalEntry'],['finalHardware','finalCode','finalMath','finalLogic'],['exit']].entries()){let reachable=reach3(stages[i]);for(let id of required)assert(nearSet(reachable,c3objects.get(id)),'chapter3 progression unreachable '+id)}
assert(!nearSet(reach3(stages[0]),c3objects.get('selector')));assert(!nearSet(reach3(stages[1]),c3objects.get('reg')));assert(!nearSet(reach3(stages[4]),c3objects.get('exit')));
const ctrl={state:{source:'usb'}};vm.createContext(ctrl);vm.runInContext(game.slice(game.indexOf('function controlMission('),game.indexOf('function controlChecklist('))+';this.m=controlMission;this.c=checkControlRule;this.w=controlWarn;this.o=controlOutput;this.d=defaultControlRule;this.js=controlJS;',ctrl);
for(let source of ['usb','battery']){let m=ctrl.m(source),accepted=[];for(let op of ['<','>','≤','≥'])for(let then of ['warning','OK'])for(let otherwise of ['warning','OK']){let rule={op,then,otherwise};if(ctrl.c(rule,source)){accepted.push(rule);for(let n=-20;n<=255;n++)assert.equal(ctrl.o(rule,n,m)==='warning',ctrl.w(n,m));new vm.Script(ctrl.js(rule,m));}}assert.equal(accepted.length,2);assert(ctrl.c(ctrl.d(source),source))}
assert(game.includes('ttc-lostsignal-chapter3-v1')&&game.includes('Continue to Chapter 3 · Control Room')&&game.includes('chapter3Complete'));
console.log('Control Room: distinct authored map, all gates/objects/robots reachable, 10 verbatim canonical IDs, valid equivalent rules across 276 readings per route, new save and wardrobe: PASS');

// Physical floor test pads are optional, walkable, outside patrol pulse range.
const pads=vm.runInNewContext(game.match(/const CONTROL_PADS=(.+?);/)[1]);
assert.equal(chapter3.rows,77);assert.deepEqual(Array.from(pads,p=>p.offset),[-1,0,1]);
for(let p of pads)for(let x=p.x;x<p.x+p.w;x++)for(let y=p.y;y<p.y+p.h;y++){
 let k=x+','+y;assert(Object.hasOwn(chapter3.floors,k)&&!c3blocks.has(k));assert(!chapter3.bots.some(b=>b.path.some(([a,c])=>Math.abs(a-x)+Math.abs(c-y)<=2)));
 assert(reach3(stages[2]).has(k));
}
console.log('Control Room expanded floor: all three sample pads accessible without patrol pulses: PASS');
// Migrate the actual previously published layout. Check every walkable legacy
// cell under each gate stage, not just a single completed campaign.
const prev=read('game-5edc37e45c37.js'),old3=JSON.parse(prev.match(/const CHAPTER3_CFG=(.+?);\nif\(IS_CONTROL\)/)[1]);
const oldBlock=new Set(old3.objects.filter(o=>o.id!=='cache'&&!o.pickup).flatMap(o=>Array.from({length:o.w},(_,i)=>Array.from({length:o.h},(_,j)=>(o.x+i)+','+(o.y+j))).flat()));
const oldGates=new Map(old3.gates.flatMap(g=>g.cells.map(a=>[a.join(','),g.id]))),newGates=new Map(chapter3.gates.flatMap(g=>g.cells.map(a=>[a.join(','),g.id])));
const migrateVM={IS_CONTROL:true,CFG:chapter3,key:(x,y)=>x+','+y,floors:new Set(Object.keys(chapter3.floors)),blocked:c3blocks,gateByCell:newGates};
vm.createContext(migrateVM);vm.runInContext(game.slice(game.indexOf('const CONTROL_GEOMETRY='),game.indexOf('function fresh(){'))+';this.m=migrateControlGeometry;this.g=geometryGateOpen;',migrateVM);
function mainReach(model,blocks,gates,v){let todo=[model.start],seen=new Set([model.start.join(',')]);for(let [x,y] of todo)for(let [dx,dy]of [[0,-1],[1,0],[0,1],[-1,0]]){let a=x+dx,b=y+dy,k=a+','+b;if(a<32&&Object.hasOwn(model.floors,k)&&!blocks.has(k)&&!seen.has(k)&&(!gates.has(k)||migrateVM.g(gates.get(k),v))){seen.add(k);todo.push([a,b])}}return seen}
let migratedCells=0;
const oldProgress=['toolkit','bridge','source','io','botA','selector','reg','botB','rail','target','quiz','interface','usbquiz'];
for(let count of [0,3,4,6,9,13,14,15]){
 let v=Object.fromEntries(oldProgress.slice(0,count).map(k=>[k,k==='source'?'usb':true]));v.finale={entered:count>=14,logic:count>=15};v.answers=['w1-q8'];v.arc={seed:423};v.explore={show:false,seen:['5,4','36,3'],walked:['5,4','36,3']};
 const oldReach=mainReach(old3,oldBlock,oldGates,v),newReach=mainReach(chapter3,c3blocks,newGates,v);
 for(let k of oldReach){let [x,y]=k.split(',').map(Number),raw={...v,x,y,anchor:[x,y]};let r=migrateVM.m(raw);
  assert.equal(r.geometryVersion,2);assert(newReach.has(r.x+','+r.y));assert(newReach.has(r.anchor.join(',')));
  assert(!chapter3.bots.some(b=>b.path.some(([a,c])=>Math.abs(a-r.x)+Math.abs(c-r.y)<=2)));
  assert.deepEqual(plain(r.explore.walked),['36,3']);assert.deepEqual(plain(r.explore.seen),['36,3']);assert(r.explore.priorRooms.includes('maintenance'));assert.equal(r.explore.show,false);
  for(let name of [...oldProgress,'answers','arc','finale'])assert.deepEqual(plain(r[name]??null),plain(raw[name]??null));
  assert.equal(migrateVM.m(r),r);migratedCells++;
 }
 for(let a of [[36,3],[36,17],[41,9],[50,23]]){let r=migrateVM.m({...v,x:a[0],y:a[1],anchor:a});assert.deepEqual([r.x,r.y],a);assert.deepEqual(plain(r.anchor),a)}
}
console.log('Expanded Control Room: '+migratedCells+' legacy positions across eight gate stages migrate safely; previous wing map preserved: PASS');

// Service beacon offers two genuinely new readings, walkable and outside patrol range.
const beacon=vm.runInNewContext('('+game.match(/const CONTROL_BEACON=(.+?);/)[1]+')');
assert.deepEqual(Array.from(beacon.samples,p=>p.usb),[85,145]);assert.deepEqual(Array.from(beacon.samples,p=>p.battery),[24,33]);
for(let y=beacon.y;y<beacon.y+beacon.h;y++)for(let x=beacon.x;x<beacon.x+beacon.w;x++){
 let k=x+','+y;assert(Object.hasOwn(chapter3.floors,k)&&!c3blocks.has(k));assert(!chapter3.bots.some(b=>b.path.some(([a,c])=>Math.abs(a-x)+Math.abs(c-y)<=2)));assert(reach3(stages[2]).has(k));
 assert(!pads.some(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h));
}
console.log('Optional service beacon: new samples, accessible floor, no overlap: PASS');

// Shared event transition; B is not an implicit clear operation.
const eventFn=game.match(/function controlEventTransition\(display,what\)\{[^\n]+\}/)[0];
const eventVM=vm.runInNewContext('('+eventFn+')');
for(let initial of ['blank','event']) {
 assert.equal(eventVM(initial,'B').display,initial);
 assert.equal(eventVM(initial,'A').display,'event');
 assert.equal(eventVM(initial,'shake').display,'blank');
}
const eventStations=vm.runInNewContext('('+game.match(/const CONTROL_EVENT_STATIONS=(.+?);/)[1]+')');
for(let station of eventStations){
 const fixture=chapter3.objects.find(o=>o.x===station.x&&o.y===station.y);
 assert(fixture&&(station.id==='io'?fixture.id==='io':!fixture.id));
}
console.log('Event gallery: shared event transition, unchanged collision fixtures: PASS');

// Chapter 1 additive geometry: old save coordinates and locked progression stay valid.
const oldPower=read('game-c6d1ea448de6.js'),oldCfg=JSON.parse(oldPower.slice(oldPower.indexOf('CFG=')+4,oldPower.indexOf(',QUESTIONS=')));
for(const [key,theme] of Object.entries(oldCfg.floors))assert.equal(cfg.floors[key],theme);
assert.deepEqual(cfg.gates,oldCfg.gates);assert.deepEqual(cfg.bots,oldCfg.bots);assert.deepEqual(cfg.start,oldCfg.start);
assert.deepEqual(cfg.rooms.find(r=>r.id==='training').r,[1,19,9,32]);
assert.deepEqual(cfg.rooms.find(r=>r.id==='scanner').r,[11,19,18,31]);
for(const o of cfg.objects.filter(o=>!oldCfg.objects.some(p=>JSON.stringify(p)===JSON.stringify(o)))){
 for(let x=o.x;x<o.x+o.w;x++)for(let y=o.y;y<o.y+o.h;y++)assert(!Object.hasOwn(oldCfg.floors,x+','+y),'new blocker on old floor');
}
const oldPowerObjects=oldCfg.objects.filter(o=>o.id&&o.id!=='scanner');for(const o of oldPowerObjects)assert.deepEqual(obj.get(o.id),o);
const allReach=reachable(cfg.start,[]);for(const id of ['labUsb','labBattery','labMonitor','scanner'])assert(nearSet(allReach,obj.get(id)),id+' must be accessible');
const newModel=vm.runInNewContext('('+game.slice(game.indexOf('function powerPathState('),game.indexOf('function inPowerLab(')).trim()+')');
for(const usb of [false,true])for(const battery of [false,true]){
 const v=newModel(usb,battery);assert.equal(v.supply,usb||battery);assert.equal(v.target,usb||battery);assert.equal(v.interface,usb||battery);assert.equal(v.data,usb);
}
console.log('Power Station south bays: additive geometry, original floors/gates/saves, two exact supply inputs and shared rail/data truth table: PASS');

const demoStep=vm.runInNewContext('('+game.slice(game.indexOf('function demoStep('),game.indexOf('function inDepot(')).trim()+')');
let demo={on:true,count:0};
for(let [action,count] of [['count',1],['count',2],['power',null],['count',null],['read',null],['power',0],['count',1]]){
 demo=demoStep(demo,action);assert.equal(demo.count,count);assert.equal(demo.on,count!==null)
}
for(let id of ['memory_count','memory_power','memory_read'])assert(nearSet(start2,objects2.get(id)),id+' unreachable from start');
for(let id of ['maintenance','vault']){
 let [x,y,u,v]=chapter2.rooms.find(r=>r.id===id).r;
 assert.equal(v,31);
 for(let a=x;a<=u;a++)for(let b=y;b<=v;b++){
  let k=a+','+b;assert(Object.hasOwn(chapter2.floors,k));assert(blocked2.has(k)||full2.has(k))
 }
}
assert(nearSet(full2,objects2.get('vault')));
console.log('Tool Depot and Lamp Vault accessible, demo RAM lost on power-off, startup sets count to zero: PASS');

// Chapter 4 independent geometry and canonical pool, plus the additional original engine adapters.
const chapter4=JSON.parse(game.match(/const CHAPTER4_CFG=(.+?);\nif\(IS_MEMORY\)/)[1]);
const c4ids=JSON.parse(game.match(/const CHAPTER4_IDS=(\[[^;]+?\]);/)[1]),c4groups=JSON.parse(game.match(/const CHAPTER4_GROUPS=(.+?);\nconst CHAPTER3_GROUPS/)[1]);
assert.deepEqual(Object.values(c4groups).flat(),c4ids);assert.equal(new Set(c4ids).size,10);
const c4pool=fieldProfiles[4].flatMap(s=>s.pool);assert.equal(new Set(c4pool).size,c4pool.length);
for(const id of [...c4ids,...c4pool]){assert(all.has(id));assert(['multiple-choice','drag-drop','order','block-choice','led-grid'].includes(all.get(id).type));assert(!game.includes(all.get(id).question))}
assert(!c4ids.some(id=>c4pool.includes(id)));
const c4blocks=new Set(),c4objs=new Map();
for(const o of chapter4.objects){if(o.id){assert(!c4objs.has(o.id));c4objs.set(o.id,o)}for(let x=o.x;x<o.x+o.w;x++)for(let y=o.y;y<o.y+o.h;y++){let k=x+','+y;assert(Object.hasOwn(chapter4.floors,k));if(o.id!=='cache'&&!o.pickup){assert(!c4blocks.has(k));c4blocks.add(k)}}}
for(const q of fieldProfiles[4])assert(chapter4.objects.some(o=>o.x===q.x&&o.y===q.y&&!o.id));
for(const b of chapter4.bots)for(let i=0;i<b.path.length;i++){let [x,y]=b.path[i],[a,c]=b.path[(i+1)%b.path.length];assert(Object.hasOwn(chapter4.floors,x+','+y)&&!c4blocks.has(x+','+y));assert.equal(Math.abs(x-a)+Math.abs(y-c),1)}
function reach4(closed){let q=[chapter4.start],seen=new Set([chapter4.start.join(',')]),gates=new Set(chapter4.gates.filter(g=>closed.includes(g.id)).flatMap(g=>g.cells.map(c=>c.join(','))));for(let [x,y] of q)for(let [dx,dy]of [[0,1],[1,0],[0,-1],[-1,0]]){let a=x+dx,b=y+dy,k=a+','+b;if(Object.hasOwn(chapter4.floors,k)&&!c4blocks.has(k)&&!gates.has(k)&&!seen.has(k)){seen.add(k);q.push([a,b])}}return seen}
const stages4=[['selector','reg','target','interface','vault','finalEntryGate','finalDoor'],['reg','target','interface','vault','finalEntryGate','finalDoor'],['target','interface','vault','finalEntryGate','finalDoor'],['finalEntryGate','finalDoor'],['finalDoor'],[]];
for(let [i,needed] of [['toolkit','bridge','usb','battery','io','storeEnter','archiveEnter'],['selector'],['reg','rail'],['target','quiz','interface','usbquiz','vault','scanner','finalEntry'],['finalHardware','finalCode','finalLogic','finalMath'],['exit']].entries()){let reach=reach4(stages4[i]);for(let id of needed)assert(nearSet(reach,c4objs.get(id)),'chapter4 missing route '+id)}
assert(!nearSet(reach4(stages4[0]),c4objs.get('selector')));assert(!nearSet(reach4(stages4[1]),c4objs.get('reg')));assert(!nearSet(reach4(stages4[4]),c4objs.get('exit')));
assert(game.includes('ttc-lostsignal-chapter4-v1')&&game.includes('Continue to Chapter 4 · Memory Vault')&&game.includes('chapter4Complete'));
for(let engine of ['brokencalc','operationgrid'])for(let seed=1;seed<=32;seed++){let spec={id:engine,engine},r={seen:[],won:false};for(let visit=0;visit<4;visit++){let q=mathVM.nextMathPuzzle(spec,4,seed,r),values=mathVM.mathTargetValues(q);assert(mathVM.mathValid(spec,q,4));assert(mathVM.mathPassed(q,values));assert(!mathVM.mathPassed(q,values.map(()=>'')));assert.equal(new Set(r.seen).size,visit+1)}} 
assert.equal(mathVM.calculatorValue('2+3×2',['2','3','+','×']),8);
assert.equal(mathVM.calculatorValue('3×2+2',['2','3','+','×']),8);
for(let v of ['8','2+9','2++3','2*3','2;3','2+3×'])assert.equal(mathVM.calculatorValue(v,['2','3','+','×']),null);
console.log('Memory Vault: independent geometry, gates and canonical content; 256 fresh calculator/codebreaker visits, arbitrary valid expressions, blocked keys and unique operator solutions: PASS');

// Art-only wall atlas: exact same floor cells and object/gate geometry for every chapter.
// Independently verify all pixels in generated strips against the original tile set.
const former=read('game-a3a8c3dbac44.js');
function chapterCFG(src,n){return n===1?JSON.parse(src.slice(src.indexOf('CFG=')+4,src.indexOf(',QUESTIONS='))):JSON.parse(src.match(new RegExp('const CHAPTER'+n+'_CFG=(.+?);\\n'))[1])}
const wallVM={S:32};vm.createContext(wallVM);
vm.runInContext(game.slice(game.indexOf('const WALL_THICKNESS='),game.indexOf('function drawJoinedCorners(')),wallVM);
let checkedSides=0,checkedCorners=0,checkedPixels=0;
for(let ch=1;ch<=4;ch++){
 const board=chapterCFG(game,ch);assert.deepEqual(board,chapterCFG(former,ch));
 for(let offset of [0,32]){
  const w=offset?28:32,h=offset?28:board.rows;
  for(let lane of [41,50]){
   // Match configure's two possible service-door choices; only existing wing shortcut floors vary.
   let floor=new Set(Object.keys(board.floors));if(offset)for(let dy of [0,14]){for(let x of [41,50])for(let y of [9,10])floor.delete(x+','+(y+dy));for(let y of [9,10])floor.add(lane+','+(y+dy))}
   let has=(x,y)=>floor.has(x+','+y),plan=wallVM.thinWallPlan(w,h,offset,has,10),pix=new Uint8Array(w*32*h*32),W=w*32,H=h*32;
   for(let r of plan){assert(r.w<=10||r.h<=10);
    for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){assert(!has(Math.floor(x/32)+offset,Math.floor(y/32)));pix[y*W+x]=1;checkedPixels++}}
   function at(x,y){return x>=0&&y>=0&&x<W&&y<H?pix[y*W+x]:null}
   // For every walkable tile's exposed edge, all ten pixels on the outer
   // side are filled, regardless of room boundaries, including corridor corners.
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(has(x+offset,y)){
    let u=x+offset;
    for(let [dx,dy]of [[-1,0],[1,0],[0,-1],[0,1]])if(!has(u+dx,y+dy)){
      for(let t=0;t<32;t++)for(let i=0;i<10;i++){let px=x*32+(dx===-1?-1-i:dx===1?32+i:t),py=y*32+(dy===-1?-1-i:dy===1?32+i:t);if(at(px,py)!==null)assert.equal(at(px,py),1)}
      checkedSides++
    }
    for(let [dx,dy]of [[-1,-1],[-1,1],[1,-1],[1,1]])if(!has(u+dx,y)&&!has(u,y+dy)&&!has(u+dx,y+dy)){let px=x*32+(dx<0?-10:32),py=y*32+(dy<0?-10:32);for(let j=0;j<10;j++)for(let i=0;i<10;i++)if(at(px+i,py+j)!==null)assert.equal(at(px+i,py+j),1);checkedCorners++}
   }
   // No gate (open or shut) marked as a stationary wall.
   for(let g of board.gates)for(let [x,y] of g.cells)if(x>=offset&&x<offset+w&&y<h&&has(x,y)){for(let i=0;i<32;i++)for(let j=0;j<32;j++)assert.equal(at((x-offset)*32+i,y*32+j),0)}
  }
 }
}
assert(game.includes("const WALL_THICKNESS=10")&&game.includes("if(open){\n   p(15,0,2,64")&&game.includes("p(11,0,10,64"));
console.log('Slim walls: '+checkedSides+' exposed sides, '+checkedCorners+' convex corners and '+checkedPixels+' stripe pixels checked; shared floor/door/collision geometry identical, 10px walls with clear gates: PASS');

const codingVM={};vm.createContext(codingVM);vm.runInContext(game.slice(game.indexOf('function isCodingCheck('),game.indexOf('function codingCheck(')),codingVM);
const codingIds=Object.values(fieldProfiles).flatMap(v=>v.flatMap(s=>s.pool)).filter(id=>codingVM.isCodingCheck(all.get(id)));
assert.equal(new Set(codingIds).size,6);
for(const id of codingIds){const q=all.get(id);assert(!game.includes(q.question));
 let good=q.type==='order'?q.correctOrder:q.type==='led-grid'?q.lit:q.correct;
 let bad=q.type==='order'?[...q.correctOrder].reverse():q.type==='led-grid'?[...q.lit,12]:(q.correct+1)%q.options.length;
 assert(codingVM.codeCheckCorrect(q,good));assert(!codingVM.codeCheckCorrect(q,bad));
}
console.log('Six bank-only interactive coding checks: correct and incorrect answers, distinct chapter-appropriate pools: PASS');

// Authored wing landmarks are a pure rendering layer. Each room has a unique
// role; all serialized room coordinates, gates, fixtures and floor cells stay exact.
const priorWing=read('game-41e04ae148c9.js');
const wingModel=vm.runInNewContext(game.slice(game.indexOf('const WING_LANDMARKS='),game.indexOf('function wingLandmark('))+';WING_LANDMARKS');
assert.equal(Object.keys(wingModel).length,12);assert.equal(new Set(Object.values(wingModel)).size,12);
for(let ch=1;ch<=4;ch++){
 const board=chapterCFG(game,ch);assert.deepEqual(board,chapterCFG(priorWing,ch));
 assert.deepEqual(Object.keys(wingModel).sort(),board.rooms.filter(r=>r.r[0]>=32).map(r=>r.id).sort());
 for(let wing of ['store','archive'])for(let role of ['Conduit','Logic','Reward']){
  const o=board.objects.find(o=>o.id===wing+role);assert(o&&o.w===2&&o.h===2&&o.x>=32);
 }
}
assert(game.includes('if(k)return wingDeck();')&&game.includes('if(!custom)ctx.drawImage(wingFixture(o,live)||'));
assert.deepEqual(game.match(/const MATH_STATIONS=\[[\s\S]*?\];/)[0],priorWing.match(/const MATH_STATIONS=\[[\s\S]*?\];/)[0]);
console.log('Authored wing landmarks: 12 distinct room roles; all four serialized boards/fixtures and maths stations unchanged; private artwork override retained: PASS');

// Privately installed equipment is selected by station role, not simply colour.
// The same public bank and level geometry are retained; optional sprites are
// allow-listed but never appear as distributable image bytes in the public art.
const ownedKeys=JSON.parse(game.match(/const OPTIONAL_ART_KEYS=(\[[^;]+\]);/)[1]);
assert.equal(new Set(ownedKeys).size,22);assert(ownedKeys.every(k=>!Object.hasOwn(art,k)));
const ownedVM=vm.runInNewContext(game.slice(game.indexOf('// OWNED EQUIPMENT MODEL START'),game.indexOf('// OWNED EQUIPMENT MODEL END'))+';({ownedEquipmentKey,ownedArcadeKey})');
const installed=new Set([...keys,...ownedKeys]),use=k=>installed.has(k),selected=new Set();
for(let ch=1;ch<=4;ch++){
 const board=chapterCFG(game,ch);assert.deepEqual(board,chapterCFG(read('game-9f405051415a.js'),ch));
 for(let o of board.objects){let k=ownedVM.ownedEquipmentKey(o,ch,use,o.sprite);if(k)selected.add(k);assert(!ownedVM.ownedEquipmentKey(o,ch,()=>false,o.sprite))}
 assert.equal(ownedVM.ownedEquipmentKey({id:'storeReward',x:54},ch,use,'orange_crate'),'owned_stage_light');
 assert.equal(ownedVM.ownedEquipmentKey({id:'archiveSpare',x:48},ch,use,'mini_box'),'owned_ssd_m2');
 assert.equal(ownedVM.ownedEquipmentKey({id:'storeParts',x:39},ch,use,'mini_box'),'owned_battery_aa');
 assert.equal(ownedVM.ownedEquipmentKey({id:'archiveConduit',x:38},ch,k=>keys.includes(k),'control_console'),'control_console');
 assert.equal(ownedVM.ownedEquipmentKey({id:'target',x:22},1,use,'control_console'),null);
 assert.equal(ownedVM.ownedEquipmentKey({id:'mathGems',x:39,math:true},ch,use,'mini_box'),null);
}
for(let i=0;i<2;i++){selected.add(ownedVM.ownedArcadeKey(i,use));assert.equal(ownedVM.ownedArcadeKey(i,()=>false),null)}
assert.deepEqual(ownedKeys.filter(k=>!selected.has(k)),[],'Every new purchased object must have a use');
const picker=vm.runInNewContext(game.slice(game.indexOf('function safeSprites('),game.indexOf('function checkPng('))+';safeSprites',{ART_KEYS:keys,OPTIONAL_ART_KEYS:ownedKeys});
const oldPack=Object.fromEntries(keys.map(k=>[k,art[k]])),expanded={...oldPack,...Object.fromEntries(ownedKeys.map(k=>[k,art[keys[0]]])),untrusted:'data:image/png;base64,AAAA'};
assert.equal(Object.keys(picker(oldPack)).length,21);assert.equal(Object.keys(picker(expanded)).length,43);assert(!Object.hasOwn(picker(expanded),'untrusted'));
assert(game.includes('ART_KEYS.every(k=>Object.hasOwn(clean,k))'));
console.log('Purchased equipment: 22 semantic role keys, old 21-entry import compatible, 22 new entries mapped and 43 total allow-listed, public art contains no owned entries: PASS');
