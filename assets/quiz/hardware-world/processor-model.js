((root,factory)=>{const api=factory(typeof module==='object'&&module.exports?require('../mine-generator.js'):root.TTCMine,typeof module==='object'&&module.exports?require('./play-model.js'):root.TTCHardwarePlay);if(typeof module==='object'&&module.exports)module.exports=api;else root.TTCProcessor=api})(typeof globalThis==='object'?globalThis:this,(mine,base)=>{'use strict';
const W=99,H=99,DIRS=mine.DIRS,key=mine.key;
const LINKS=[['d.usb','board.usb','board.interface','digital'],['d.swd','board.interface','board.target','debug'],['d.bus_flash','target.bus','target.flash','conceptual'],['d.bus_ram','target.bus','target.ram','conceptual'],['d.cpu_bus','target.cpu','target.bus','conceptual'],['functional.gpio','target.bus','target.gpio','conceptual'],['c.a','board.button_a','target.gpio','digital'],['d.display','target.gpio','board.leds','digital']];
const names={'board.usb':'PROGRAM WORKSHOP','board.interface':'USB INTERFACE U5','board.target':'SWD ACCESS U2','target.bus':'INTERNAL BUS','target.flash':'FLASH ARCHIVE','target.ram':'RAM LAB','target.cpu':'CPU CORE','target.gpio':'GPIO HUB','board.button_a':'BUTTON A','board.leds':'DISPLAY TEST','game.flash-cache':'ARCHIVE CACHE','game.ram-cache':'RAM CACHE','game.cpu-cache':'LOGIC CACHE','game.io-cache':'INPUT CACHE','game.exit-terminal':'EXIT CONTROL','game.exit':'EXIT AIRLOCK','game.scanner-vault':'SCANNER VAULT','game.jammer-dungeon':'JAMMER DUNGEON'};
const CORE=['board.usb','board.interface','board.target','target.flash','target.ram','target.cpu','board.button_a','board.leds'],CACHES=Object.freeze({'game.flash-cache':{after:'target.flash',question:'w1-q9',title:'Archive cache'},'game.ram-cache':{after:'target.ram',question:'w4-q1',title:'RAM cache'},'game.cpu-cache':{after:'target.cpu',question:'w1-q11',title:'Logic cache'},'game.io-cache':{after:'board.button_a',question:'w2-q3',title:'Input cache'}}),TASKS=[...CORE,...Object.keys(CACHES),'game.exit-terminal','game.exit'];
function verify(m){for(const [id,from,to,kind]of LINKS){const e=m.edges.find(e=>e.id===id);if(!e||e.from!==from||e.to!==to||e.kind!==kind)throw Error('Architecture mismatch '+id)}return m}
function rng(seed){let n=2166136261;for(let c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619);return()=>{n+=0x6D2B79F5;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function generate(seed){
 let rnd=rng(seed),int=(a,b)=>a+Math.floor(rnd()*(b-a+1)),rotation=int(0,3),mirror=int(0,1);
 const transform=(x,y)=>{if(mirror)x=W-1-x;for(let i=0;i<rotation;i++)[x,y]=[W-1-y,x];return{x,y}};
 const floors=new Set(),rooms=[],decor=[],stations=[],track=new Map();
 const carve=(x,y)=>{let p=transform(x,y);if(p.x>0&&p.y>0&&p.x<W-1&&p.y<H-1)floors.add(key(p.x,p.y))};
 // Larger authored room masks on a stable seeded grid. Rotate/mirror the whole layout.
 const sectors=[['board.usb',9,42,9,9],['board.interface',24,42,9,9],['board.target',39,42,9,9],['target.bus',54,42,11,9],['target.flash',54,23,11,9],['target.ram',54,61,11,11],['target.cpu',70,42,11,11],['target.gpio',70,23,9,9],['board.button_a',70,8,9,9],['board.leds',70,61,11,9],['game.exit-terminal',70,77,9,9],['game.exit',86,77,9,9],['game.scanner-vault',24,62,11,9],['game.jammer-dungeon',87,42,11,11]];
 const roomFloor=(id,dx,dy,hw,hh)=>{
   if(id==='target.flash')return !(Math.abs(dx)===hw&&Math.abs(dy)>=hh-1);
   if(id==='target.ram')return !(Math.abs(dx)>=hw-1&&dy<=-hh+1);
   if(id==='target.cpu')return !(Math.abs(dx)>=hw-1&&Math.abs(dy)>=hh-1);
   if(id==='board.leds')return !(Math.abs(dx)===hw&&Math.abs(dy)===hh);
   return true;
 };
 for(let [id,sx,sy,w,h] of sectors){let cx=sx+int(-1,1),cy=sy+int(-1,1),hw=(w-1)/2,hh=(h-1)/2,x=cx-hw,y=cy-hh;rooms.push({id,x,y,w,h,c:{x:cx,y:cy}});for(let a=-hw;a<=hw;a++)for(let b=-hh;b<=hh;b++)if(roomFloor(id,a,b,hw,hh))carve(cx+a,cy+b);stations.push({id,...transform(cx,cy)})}
 function line(a,b,wide=false){let x=a.x,y=a.y;const add=()=>{carve(x,y);if(wide){if(a.y===b.y)carve(x,y+1);else if(a.x===b.x)carve(x+1,y)}};add();while(x!==b.x||y!==b.y){let dx=Math.sign(b.x-x),dy=dx?0:Math.sign(b.y-y);x+=dx;y+=dy;add()}}
 function join(a,b,horizontal,wide=true){let p=rooms[a].c,q=rooms[b].c,bend=horizontal?{x:q.x,y:p.y}:{x:p.x,y:q.y};line(p,bend,wide);line(bend,q,wide)}
 join(0,1,true);join(1,2,true,false);join(2,3,true);join(3,4,false);join(3,5,false);join(3,6,true);join(6,7,false);join(7,8,false);join(6,9,false);join(9,10,false);join(10,11,true,false);join(1,12,false);join(6,13,true);
 for(let [id,i,dx,dy] of [['game.flash-cache',4,3,-2],['game.ram-cache',5,3,3],['game.cpu-cache',6,-3,3],['game.io-cache',8,-3,2]]){let r=rooms[i];stations.push({id,...transform(r.c.x+dx,r.c.y+dy)})}
 let start=transform(rooms[0].c.x-2,rooms[0].c.y),tool=transform(rooms[0].c.x-1,rooms[0].c.y+2),probe=transform(rooms[5].c.x-2,rooms[5].c.y-1);
 let bots=[{id:'courier',type:'patrol',cells:[-1,0,1].map(j=>transform(rooms[1].c.x+2,rooms[1].c.y+j))},{id:'maintenance',type:'static',cells:[transform(rooms[5].c.x+1,rooms[5].c.y+1)]},{id:'sentry',type:'patrol',cells:[-2,-1,0,1,2].map(j=>transform(rooms[13].c.x+2,rooms[13].c.y+j))}];
 const reserved=new Set([start,tool,probe,...stations,...bots.flatMap(b=>b.cells)].map(p=>key(p.x,p.y)));
 let b={width:W,height:H,seed:String(seed),floors,start,stations,rooms:rooms.map(r=>({...r,c:transform(r.c.x,r.c.y)})),tool,probe,bots,bot:bots[0].cells,decor,track,links:LINKS.map(([id,from,to,kind])=>({id,from,to,kind}))};
 const at=id=>stations.find(s=>s.id===id);
 for(let l of b.links){l.cells=mine.path(b,at(l.from),at(l.to));for(let i=1;i<l.cells.length;i++){let a=l.cells[i-1],c=l.cells[i],d=DIRS.findIndex(([x,y])=>c.x-a.x===x&&c.y-a.y===y);for(let [k,j]of [[key(a.x,a.y),d],[key(c.x,c.y),(d+2)%4]]){if(!track.has(k))track.set(k,new Map());let map=track.get(k);if(!map.has(j))map.set(j,new Set());map.get(j).add(l.id)}}}
 const lineGate=b.links.find(l=>l.id==='d.swd').cells;
 b.gate=lineGate.slice(2,-2).sort((a,c)=>Math.abs(lineGate.indexOf(a)-lineGate.length/2)-Math.abs(lineGate.indexOf(c)-lineGate.length/2)).find(p=>{let copy={...b,floors:new Set(floors)};copy.floors.delete(key(p.x,p.y));return !mine.path(copy,start,at('board.target')).length});
 if(!b.gate)throw Error('No valid access gate');const exitPath=mine.path(b,at('game.exit-terminal'),at('game.exit'));b.exitGate=exitPath.slice(2,-2).sort((a,c)=>Math.abs(exitPath.indexOf(a)-exitPath.length/2)-Math.abs(exitPath.indexOf(c)-exitPath.length/2)).find(p=>{let copy={...b,floors:new Set(floors)};copy.floors.delete(key(p.x,p.y));return !mine.path(copy,start,at('game.exit')).length});if(!b.exitGate)throw Error('No valid exit gate');
 const die=[[-3,-3],[3,-3],[-3,3],[3,3]].map(([dx,dy])=>transform(rooms[6].c.x+dx,rooms[6].c.y+dy)).find(p=>floors.has(key(p.x,p.y))&&!reserved.has(key(p.x,p.y))&&!track.has(key(p.x,p.y))),dieOK=!!die,dieKey=dieOK?key(die.x,die.y):null;
 const avoid=new Set([...reserved,key(b.gate.x,b.gate.y),key(b.exitGate.x,b.exitGate.y),...(dieOK?[dieKey]:[])]);
 b.decor=base.mountBanks(rooms,transform,floors,avoid,track,id=>({
 'board.usb':['resistor','mlcc','diode','qfn','crystal','mlcc'],
 'board.interface':['qfn','crystal','mlcc','diode','transistor','resistor'],
 'board.target':['qfn','crystal','mlcc','resistor','mlcc','diode'],
 'target.bus':['qfn','resistor','mlcc','testpad','mlcc','resistor'],
 'target.flash':['qfn','mlcc','resistor','qfn','mlcc','resistor'],
 'target.ram':['qfn','resistor','mlcc','mlcc','qfn','resistor'],
 'target.cpu':['qfn','resistor','mlcc','qfn','mlcc','resistor'],
 'target.gpio':['transistor','diode','mlcc','resistor','transistor','mlcc'],
 'board.button_a':['resistor','diode','transistor','mlcc','resistor','testpad'],
 'board.leds':['diode','resistor','mlcc','transistor','mlcc','resistor'],
 'game.scanner-vault':['testpad','mlcc','diode','qfn','resistor','mlcc'],
 'game.jammer-dungeon':['transistor','diode','qfn','mlcc','resistor','transistor'],
 'game.exit-terminal':['testpad','resistor','mlcc','diode','resistor','mlcc'],
 'game.exit':['testpad','mlcc','resistor','diode','mlcc','resistor']
 })[id]||['resistor','mlcc','diode','qfn','resistor','mlcc']);
 if(dieOK)b.decor.push({...die,type:'die',bank:'target.cpu-die'});return b;
}
function walkBoard(board,open,exitOpen=false){if(open&&exitOpen)return board;let floors=new Set(board.floors);if(!open)floors.delete(key(board.gate.x,board.gate.y));if(!exitOpen)floors.delete(key(board.exitGate.x,board.exitGate.y));return{...board,floors}}
function initial(){return {host:false,interface:false,target:false,flash:false,ram:false,cpu:false,button:false,display:false,archiveCache:false,ramCache:false,cpuCache:false,ioCache:false,exitControl:false,exit:false,completed:false}}
function count(s){return TASKS.filter(id=>powered(s).includes(id)).length}
const flags={'board.usb':'host','board.interface':'interface','board.target':'target','target.flash':'flash','target.ram':'ram','target.cpu':'cpu','board.button_a':'button','board.leds':'display','game.flash-cache':'archiveCache','game.ram-cache':'ramCache','game.cpu-cache':'cpuCache','game.io-cache':'ioCache','game.exit-terminal':'exitControl','game.exit':'exit'};
function powered(s){return TASKS.filter(id=>s[flags[id]])}
function goals(s){if(s.completed)return[];if(!s.host)return['board.usb'];if(!s.interface)return['board.interface'];if(!s.target)return['board.target'];let core=!s.flash||!s.ram?[...(!s.flash?['target.flash']:[]),...(!s.ram?['target.ram']:[])]:!s.cpu?['target.cpu']:!s.button?['board.button_a']:!s.display?['board.leds']:[];let caches=Object.keys(CACHES).filter(id=>!s[flags[id]]&&s[flags[CACHES[id].after]]);if(core.length||caches.length)return [...core,...caches];return s.exitControl?['game.exit']:['game.exit-terminal']}
function liveLinks(s){return [...(s.interface?['d.usb']:[]),...(s.target?['d.swd']:[]),...(s.flash?['d.bus_flash']:[]),...(s.ram?['d.bus_ram']:[]),...(s.cpu?['d.cpu_bus','functional.gpio']:[]),...(s.button?['c.a']:[]),...(s.display?['d.display']:[])]}
function nextLinks(s){if(s.completed||!s.host)return[];if(!s.interface)return['d.usb'];if(!s.target)return['d.swd'];if(!s.flash||!s.ram)return[...(!s.flash?['d.bus_flash']:[]),...(!s.ram?['d.bus_ram']:[])];if(!s.cpu)return['d.cpu_bus'];if(!s.button)return['functional.gpio','c.a'];return s.display?[]:['d.display']}
const messages={'board.usb':'Counter firmware loaded. Your data cartridge is ready.','board.interface':'USB data connection restored. Access card earned; cross the gate to the target.','board.target':'SWD debug link verified. Enter the processor’s conceptual interior.','target.flash':'Program saved in persistent flash.','target.ram':'RAM inspection complete. Working state is temporary.','target.cpu':'Both memory inspections complete. The CPU can execute the program.','board.button_a':'Button A input confirmed. Visit the display test.','board.leds':'Program survives a simulated power cycle. Finish the caches and exit control.','game.flash-cache':'Archive clearance earned.','game.ram-cache':'Working-memory clearance earned.','game.cpu-cache':'Logic clearance earned.','game.io-cache':'Input clearance earned.','game.exit-terminal':'Exit control restored. Airlock unlocked.','game.exit':'Program restored and expedition complete!'};
function arrive(s,id){if(!goals(s).includes(id))return{ok:false,state:s};let next={...s,[flags[id]]:true};next.completed=next.exit;return{ok:true,state:next,message:messages[id]}}
function objective(s){if(s.completed)return'Program restored! Expedition complete.';let g=goals(s);if(g.includes('game.exit'))return'Exit gate open. Walk to the airlock.';if(g.includes('game.exit-terminal'))return'Find the exit control and reconnect its signal puzzle.';if(s.display)return'Complete the remaining glowing diagnostic caches before escaping ('+Object.keys(CACHES).filter(id=>s[flags[id]]).length+'/4).';return {'board.usb':'Calibrate the programming workshop, then load the tally firmware.','board.interface':'Diagnose the USB data connection at interface U5.','board.target':'Use your access card to reach the SWD access terminal.','target.flash':'Explore the flash archive and RAM lab in either order.','target.ram':'Explore the RAM lab and flash archive in either order.','target.cpu':'Explore the CPU core and diagnostic caches.','board.button_a':'Inspect the Button A input and diagnostic caches.','board.leds':'Run the display test, power cycle, and test again.'}[g[0]]}
function restore(ids){let s=initial();for(let id of Array.isArray(ids)?ids.slice(0,TASKS.length):[]){let r=arrive(s,id);if(r.ok)s=r.state}return s}
function newCounter(){return{flash:true,powered:true,value:0,phase:'initial',passed:false}}
function counterAction(s,action){if(s.passed)return s;let n={...s};if(action==='press'&&n.powered&&['initial','restored'].includes(n.phase)){n.value+=1;if(n.phase==='initial'&&n.value>=2)n.phase='ready-cycle';else if(n.phase==='restored'&&n.value===1){n.phase='verified';n.passed=true}}
 else if(action==='off'&&n.phase==='ready-cycle'&&n.powered){n.powered=false;n.value=null;n.phase='off'}
 else if(action==='on'&&n.phase==='off'&&!n.powered){n.powered=true;n.value=0;n.phase='restored'}
 return n}
// Exit control is a fictional safety interlock, never a claimed PCB route.
const PIPE=[{x:0,y:1,mask:2,fixed:true},{x:1,y:1,mask:9},{x:1,y:0,mask:6},{x:2,y:0,mask:10},{x:3,y:0,mask:12},{x:3,y:1,mask:5},{x:3,y:2,mask:3},{x:4,y:2,mask:12},{x:4,y:3,mask:1,fixed:true}];
const rotateMask=(n)=>((n<<1)&15)|(n>>3);
function routeStatus(pieces){const at=(x,y)=>pieces.find(p=>p.x===x&&p.y===y),seen=new Set(),queue=[pieces[0]],D=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]];let leaks=0;while(queue.length){let p=queue.shift(),k=key(p.x,p.y);if(seen.has(k))continue;seen.add(k);for(let [dx,dy,a,b] of D)if(p.mask&a){let n=at(p.x+dx,p.y+dy);if(n&&(n.mask&b)){if(!seen.has(key(n.x,n.y)))queue.push(n)}else leaks++}}return{seen,solved:seen.size===pieces.length&&leaks===0,leaks}}
function exitRoute(seed){let rnd=rng(String(seed)+'-exit'),p=PIPE.map(v=>{let mask=v.mask;if(!v.fixed){for(let i=0,n=Math.floor(rnd()*4);i<n;i++)mask=rotateMask(mask)}return {...v,mask}});if(routeStatus(p).solved)p[1].mask=rotateMask(p[1].mask);return p}
function rotatePipe(pieces,x,y){return pieces.map(p=>p.x===x&&p.y===y&&!p.fixed?{...p,mask:rotateMask(p.mask)}:p)}
const VAULTS=Object.freeze({'game.scanner-vault':{title:'Scanner Vault',reward:'Scanner upgrade',points:100,engine:'nonogram'},'game.jammer-dungeon':{title:'Jammer Dungeon',reward:'Robot jammer',points:150,engine:'numberpath'}});
function score(state,vaults=[]){return count(state)*25+Object.keys(VAULTS).reduce((n,id)=>n+(vaults.includes(id)?VAULTS[id].points:0),0)}
function vaultPuzzle(engine,seed,id){const def=VAULTS[id];if(!def)throw Error('Unknown vault');const settings=def.engine==='nonogram'?{engineSettings:{nonogram:{difficulty:'easy',gridSize:'5',pictureStyle:'symmetric'}}}:{engineSettings:{numberpath:{difficulty:'easy',gridSize:'4',clueLevel:'more'}}};for(let attempt=0;attempt<64;attempt++){let p=engine.generate(def.engine,settings,String(seed)+'|'+id+(attempt?'|'+attempt:''));if(engine.validate(p).ok&&(def.engine!=='numberpath'||p.givens.length<=12))return p}throw Error('Vault puzzle could not be generated')}
function vaultSolved(p,grid){return Array.isArray(grid)&&grid.length===p.size&&grid.every((r,i)=>Array.isArray(r)&&r.length===p.size&&r.every((v,j)=>v===p.solutionGrid[i][j]))}
return{generate,verify,CORE,CACHES,VAULTS,score,vaultPuzzle,vaultSolved,exitRoute,rotatePipe,routeStatus,PIPE,newCounter,counterAction,initial,count,goals,powered,liveLinks,nextLinks,arrive,objective,restore,walkBoard,key,DIRS,path:mine.path,visibility:mine.visibility,reachable:mine.reachable,tileGeometry:base.tileGeometry,projectVertex:base.projectVertex,LINKS,names,TASKS};
});