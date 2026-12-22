((root,factory)=>{const api=factory(typeof module==='object'&&module.exports?require('../mine-generator.js'):root.TTCMine,typeof module==='object'&&module.exports?require('./play-model.js'):root.TTCHardwarePlay);if(typeof module==='object'&&module.exports)module.exports=api;else root.TTCProcessor=api})(typeof globalThis==='object'?globalThis:this,(mine,base)=>{'use strict';
const W=63,H=63,DIRS=mine.DIRS,key=mine.key;
const LINKS=[['d.usb','board.usb','board.interface','digital'],['d.swd','board.interface','board.target','debug'],['d.bus_flash','target.bus','target.flash','conceptual'],['d.bus_ram','target.bus','target.ram','conceptual'],['d.cpu_bus','target.cpu','target.bus','conceptual'],['functional.gpio','target.bus','target.gpio','conceptual'],['c.a','board.button_a','target.gpio','digital'],['d.display','target.gpio','board.leds','digital']];
const names={'board.usb':'PROGRAM WORKSHOP','board.interface':'USB INTERFACE U5','board.target':'SWD ACCESS U2','target.bus':'INTERNAL BUS','target.flash':'FLASH ARCHIVE','target.ram':'RAM LAB','target.cpu':'CPU CORE','target.gpio':'GPIO HUB','board.button_a':'BUTTON A','board.leds':'DISPLAY TEST'};
const TASKS=['board.usb','board.interface','board.target','target.flash','target.ram','target.cpu','board.button_a','board.leds'];
const ORDER=['init','change','show'];const PARTS=[{id:'show',text:'SHOW NUMBER count'},{id:'init',text:'SET count TO 0'},{id:'change',text:'CHANGE count BY 1'}];
const BANK_IDS=['w1-q10','w2-q1','w6-q10'];
function verify(m){for(const [id,from,to,kind]of LINKS){const e=m.edges.find(e=>e.id===id);if(!e||e.from!==from||e.to!==to||e.kind!==kind)throw Error('Architecture mismatch '+id)}return m}
function bank(raw){let all=Object.values(raw.weeks).flatMap(w=>w.questions);return Object.fromEntries(BANK_IDS.map(id=>{let q=all.find(x=>x.id===id);if(!q||q.type!=='multiple-choice'||!Array.isArray(q.options)||!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length||!q.explanation)throw Error('Quiz bank mismatch '+id);return[id,q]}))}
function rng(seed){let n=2166136261;for(let c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619);return()=>{n+=0x6D2B79F5;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function generate(seed){
 let rnd=rng(seed),int=(a,b)=>a+Math.floor(rnd()*(b-a+1)),rotation=int(0,3),mirror=int(0,1);
 const transform=(x,y)=>{if(mirror)x=W-1-x;for(let i=0;i<rotation;i++)[x,y]=[W-1-y,x];return{x,y}};
 const floors=new Set(),rooms=[],decor=[],stations=[],track=new Map();
 const carve=(x,y)=>{let p=transform(x,y);if(p.x>0&&p.y>0&&p.x<W-1&&p.y<H-1)floors.add(key(p.x,p.y))};
 const sectors=[['board.usb',7,31],['board.interface',17,31],['board.target',27,31],['target.bus',37,31],['target.flash',37,18],['target.ram',37,44],['target.cpu',48,31],['target.gpio',48,18],['board.button_a',56,10],['board.leds',56,25]];
 for(let i=0;i<sectors.length;i++){let [id,sx,sy]=sectors[i],cx=sx+int(-1,1),cy=sy+int(-1,1),w=int(5,7),h=int(5,7),x=cx-Math.floor(w/2),y=cy-Math.floor(h/2);rooms.push({id,x,y,w,h,c:{x:cx,y:cy}});for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++)carve(a,b);stations.push({id,...transform(cx,cy)})}
 function line(a,b){let x=a.x,y=a.y;carve(x,y);while(x!==b.x||y!==b.y){let dx=Math.sign(b.x-x),dy=dx?0:Math.sign(b.y-y);x+=dx;y+=dy;carve(x,y)}}
 function join(a,b,horizontal){let p=rooms[a].c,q=rooms[b].c,bend=horizontal?{x:q.x,y:p.y}:{x:p.x,y:q.y};line(p,bend);line(bend,q)}
 join(0,1,true);join(1,2,true);join(2,3,true);join(3,4,false);join(3,5,false);join(3,6,true);join(3,7,true);join(7,8,false);join(7,9,true);
 let start=transform(rooms[0].c.x-2,rooms[0].c.y),tool=transform(rooms[0].c.x-1,rooms[0].c.y+2),probe=transform(rooms[5].c.x-2,rooms[5].c.y-1);
 let bots=[{id:'courier',type:'patrol',cells:[-1,0,1].map(j=>transform(rooms[1].c.x+2,rooms[1].c.y+j))},{id:'maintenance',type:'static',cells:[transform(rooms[5].c.x+1,rooms[5].c.y+1)]}];
 const reserved=new Set([start,tool,probe,...stations,...bots.flatMap(b=>b.cells)].map(p=>key(p.x,p.y)));
 for(let r of rooms){for(let [x,y,type]of [[r.x,r.y,'lamp'],[r.x+r.w-1,r.y,'lamp'],[r.x,r.y+r.h-1,'rack'],[r.x+r.w-1,r.y+r.h-1,'rack'],[r.x+1,r.y,'console']]){let p=transform(x,y),k=key(p.x,p.y);if(floors.has(k)&&!reserved.has(k)&&!decor.some(d=>key(d.x,d.y)===k))decor.push({...p,type})}}
 let b={width:W,height:H,seed:String(seed),floors,start,stations,rooms:rooms.map(r=>({...r,c:transform(r.c.x,r.c.y)})),tool,probe,bots,bot:bots[0].cells,decor,track,links:LINKS.map(([id,from,to,kind])=>({id,from,to,kind}))};
 const at=id=>stations.find(s=>s.id===id);
 for(let l of b.links){l.cells=mine.path(b,at(l.from),at(l.to));for(let i=1;i<l.cells.length;i++){let a=l.cells[i-1],c=l.cells[i],d=DIRS.findIndex(([x,y])=>c.x-a.x===x&&c.y-a.y===y);for(let [k,j]of [[key(a.x,a.y),d],[key(c.x,c.y),(d+2)%4]]){if(!track.has(k))track.set(k,new Map());let map=track.get(k);if(!map.has(j))map.set(j,new Set());map.get(j).add(l.id)}}}
 const lineGate=b.links.find(l=>l.id==='d.swd').cells;
 b.gate=lineGate.slice(2,-2).sort((a,c)=>Math.abs(lineGate.indexOf(a)-lineGate.length/2)-Math.abs(lineGate.indexOf(c)-lineGate.length/2)).find(p=>{let copy={...b,floors:new Set(floors)};copy.floors.delete(key(p.x,p.y));return !mine.path(copy,start,at('board.target')).length});
 if(!b.gate)throw Error('No valid access gate');return b;
}
function walkBoard(board,open){if(open)return board;let floors=new Set(board.floors);floors.delete(key(board.gate.x,board.gate.y));return{...board,floors}}
function initial(){return {host:false,interface:false,target:false,flash:false,ram:false,cpu:false,button:false,display:false,completed:false}}
function count(s){return TASKS.filter(id=>powered(s).includes(id)).length}
const flags={'board.usb':'host','board.interface':'interface','board.target':'target','target.flash':'flash','target.ram':'ram','target.cpu':'cpu','board.button_a':'button','board.leds':'display'};
function powered(s){return TASKS.filter(id=>s[flags[id]])}
function goals(s){if(s.completed)return[];if(!s.host)return['board.usb'];if(!s.interface)return['board.interface'];if(!s.target)return['board.target'];if(!s.flash||!s.ram)return[...(!s.flash?['target.flash']:[]),...(!s.ram?['target.ram']:[])];if(!s.cpu)return['target.cpu'];if(!s.button)return['board.button_a'];return['board.leds']}
function liveLinks(s){return [...(s.interface?['d.usb']:[]),...(s.target?['d.swd']:[]),...(s.flash?['d.bus_flash']:[]),...(s.ram?['d.bus_ram']:[]),...(s.cpu?['d.cpu_bus','functional.gpio']:[]),...(s.button?['c.a']:[]),...(s.display?['d.display']:[])]}
function nextLinks(s){if(s.completed||!s.host)return[];if(!s.interface)return['d.usb'];if(!s.target)return['d.swd'];if(!s.flash||!s.ram)return[...(!s.flash?['d.bus_flash']:[]),...(!s.ram?['d.bus_ram']:[])];if(!s.cpu)return['d.cpu_bus'];if(!s.button)return['functional.gpio','c.a'];return['d.display']}
const messages={'board.usb':'Program compiled. Your data cartridge is ready.','board.interface':'USB data connection restored. Access card earned; cross the gate to the target.','board.target':'SWD debug link verified. Enter the processor’s conceptual interior.','target.flash':'Program saved in persistent flash.','target.ram':'RAM inspection complete. Working state is temporary.','target.cpu':'Both memory inspections complete. The CPU can execute the program.','board.button_a':'Button A input confirmed. Visit the display test.','board.leds':'Program survives a simulated power cycle. Board repaired!'};
function arrive(s,id){if(!goals(s).includes(id))return{ok:false,state:s};let next={...s,[flags[id]]:true};next.completed=next.display;return{ok:true,state:next,message:messages[id]}}
function objective(s){if(s.completed)return'Program restored! Your micro:bit is running.';return {'board.usb':'Build a working button-counter program at the workshop.','board.interface':'Diagnose the USB data connection at interface U5.','board.target':'Use your access card to reach the SWD access terminal.','target.flash':'Explore the flash archive and RAM lab in either order.','target.ram':'Explore the RAM lab and flash archive in either order.','target.cpu':'Go to the CPU core and prepare to execute the program.','board.button_a':'Inspect the Button A input.','board.leds':'Run the display test, power cycle, and test again.'}[goals(s)[0]]}
function restore(ids){let s=initial();for(let id of Array.isArray(ids)?ids.slice(0,TASKS.length):[]){let r=arrive(s,id);if(r.ok)s=r.state}return s}
function orderValid(ids){return ids.length===ORDER.length&&ids.every((x,i)=>x===ORDER[i])}
function newCounter(){return{flash:true,powered:true,value:0,phase:'initial',passed:false}}
function counterAction(s,action){if(s.passed)return s;let n={...s};if(action==='press'&&n.powered&&['initial','restored'].includes(n.phase)){n.value+=1;if(n.phase==='initial'&&n.value>=2)n.phase='ready-cycle';else if(n.phase==='restored'&&n.value===1){n.phase='verified';n.passed=true}}
 else if(action==='off'&&n.phase==='ready-cycle'&&n.powered){n.powered=false;n.value=null;n.phase='off'}
 else if(action==='on'&&n.phase==='off'&&!n.powered){n.powered=true;n.value=0;n.phase='restored'}
 return n}
return{generate,verify,bank,BANK_IDS,PARTS,orderValid,newCounter,counterAction,initial,count,goals,powered,liveLinks,nextLinks,arrive,objective,restore,walkBoard,key,DIRS,path:mine.path,visibility:mine.visibility,reachable:mine.reachable,tileGeometry:base.tileGeometry,projectVertex:base.projectVertex,LINKS,names,TASKS};
});