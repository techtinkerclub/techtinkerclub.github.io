((root,factory)=>{const api=factory(typeof module==='object'&&module.exports?require('../mine-generator.js'):root.TTCMine);if(typeof module==='object'&&module.exports)module.exports=api;else root.TTCHardwarePlay=api})(typeof globalThis==='object'?globalThis:this,mine=>{'use strict';
const W=35,H=35,DIRS=mine.DIRS,key=mine.key;
const LINKS=[['p.usb','board.usb','board.powerpath'],['p.bat','board.battery','board.powerpath'],['p.reg','board.powerpath','board.regulator'],['p.target','board.regulator','board.target'],['p.if','board.regulator','board.interface']];
const names={'board.usb':'USB','board.battery':'BATTERY','board.powerpath':'SOURCE SELECTOR','board.regulator':'REGULATOR','board.target':'MAIN CHIP U2','board.interface':'INTERFACE U5'};
function verify(m){for(const [id,a,b]of LINKS){let e=m.edges.find(e=>e.id===id);if(!e||e.kind!=='power'||e.from!==a||e.to!==b||e.direction!=='directed')throw Error('Architecture mismatch '+id)}return m}
function rng(seed){let n=2166136261;for(const c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619);return()=>{n+=0x6D2B79F5;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
// Components are decorative, grouped along interior board edges. No part
// occupies any functional route, interactive terminal, access gate or object.
function mountBanks(rooms,transform,floors,reserved,track,typesFor){
 const decor=[],used=new Set(reserved),ok=p=>floors.has(key(p.x,p.y))&&!used.has(key(p.x,p.y))&&!track.has(key(p.x,p.y));for(const r of rooms){let {x,y,w,h}=r,types=typesFor(r.id);if(!types?.length)continue;
  const groups=[[[x+1,y+1],[x+2,y+1],[x+3,y+1]],[[x+w-2,y+h-2],[x+w-3,y+h-2],[x+w-4,y+h-2]],[[x+1,y+1],[x+1,y+2],[x+1,y+3]],[[x+w-2,y+h-2],[x+w-2,y+h-3],[x+w-2,y+h-4]]].map((g,index)=>({index,items:g.map(([a,b])=>transform(a,b))}));
  for(let pass=0;pass<2;pass++){let candidates=groups.map(g=>({...g,free:g.items.filter(ok)})).sort((a,b)=>b.free.length-a.free.length||a.index-b.index);let best=candidates[0];if(!best||!best.free.length)break;for(let i=0;i<best.free.length;i++){let pos=best.free[i];used.add(key(pos.x,pos.y));decor.push({...pos,type:types[(pass*3+i)%types.length],bank:String(r.id)+'-'+pass})}groups.splice(groups.findIndex(g=>g.index===best.index),1);}
 }
 return decor;
}
function generate(seed){let rnd=rng(seed),int=(a,b)=>a+Math.floor(rnd()*(b-a+1)),rotation=int(0,3),mirror=int(0,1);
 const transform=(x,y)=>{if(mirror)x=W-1-x;for(let i=0;i<rotation;i++)[x,y]=[W-1-y,x];return{x,y}};
 const floors=new Set(),rooms=[],decor=[],stations=[],track=new Map();
 const carve=(x,y)=>{let p=transform(x,y);if(p.x>0&&p.y>0&&p.x<W-1&&p.y<H-1)floors.add(key(p.x,p.y))};
 const sectors=[[5,16],[15,16],[25,16],[25,6],[25,26]];
 for(let i=0;i<sectors.length;i++){let [sx,sy]=sectors[i],cx=sx+int(-1,1),cy=sy+int(-1,1),w=int(5,7),h=int(5,7),x=cx-Math.floor(w/2),y=cy-Math.floor(h/2);rooms.push({id:i,x,y,w,h,c:{x:cx,y:cy}});for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++)carve(a,b);}
 function line(a,b){let x=a.x,y=a.y;carve(x,y);while(x!==b.x||y!==b.y){let dx=Math.sign(b.x-x),dy=dx?0:Math.sign(b.y-y);x+=dx;y+=dy;carve(x,y)}}
 const join=(a,b,horizontal)=>{let p=rooms[a].c,q=rooms[b].c,bend=horizontal?{x:q.x,y:p.y}:{x:p.x,y:q.y};line(p,bend);line(bend,q)};
 // The only traversable inter-room branches embody the verified source→
 // protection→regulator→two processor supply graph. They are conceptual
 // walkways, not PCB copper layout. Seed never changes electrical edges.
 join(0,1,true);join(1,2,true);join(2,3,false);join(2,4,false);
 const c=rooms[0].c;for(let [id,x,y] of [['board.usb',c.x,c.y-2],['board.battery',c.x,c.y+2],['board.powerpath',rooms[1].c.x,rooms[1].c.y],['board.regulator',rooms[2].c.x,rooms[2].c.y],['board.target',rooms[3].c.x,rooms[3].c.y],['board.interface',rooms[4].c.x,rooms[4].c.y]])stations.push({id,...transform(x,y)});
 const start=transform(c.x-1,c.y),reserved=new Set([key(start.x,start.y),...stations.map(s=>key(s.x,s.y))]);
 let board={width:W,height:H,seed:String(seed),floors,start,stations,rooms:rooms.map(r=>({...r,c:transform(r.c.x,r.c.y)})),decor,track,links:LINKS.map(([id,from,to])=>({id,from,to}))};
 const at=id=>stations.find(s=>s.id===id);
 for(let l of board.links){l.cells=mine.path(board,at(l.from),at(l.to));for(let i=1;i<l.cells.length;i++){let a=l.cells[i-1],b=l.cells[i],d=DIRS.findIndex(([x,y])=>b.x-a.x===x&&b.y-a.y===y),ak=key(a.x,a.y),bk=key(b.x,b.y);if(!track.has(ak))track.set(ak,new Map());if(!track.has(bk))track.set(bk,new Map());for(const [k,j]of [[ak,d],[bk,(d+2)%4]]){let map=track.get(k);if(!map.has(j))map.set(j,new Set());map.get(j).add(l.id)}}}
 const regLink=board.links.find(l=>l.id==='p.reg'),candidate=regLink.cells.slice(2,-2).sort((a,b)=>Math.abs(regLink.cells.indexOf(a)-regLink.cells.length/2)-Math.abs(regLink.cells.indexOf(b)-regLink.cells.length/2));
 const reachableFrom=(p,blocked)=>{let found=new Set([key(p.x,p.y)]),todo=[p];for(let i=0;i<todo.length;i++){let n=todo[i];for(let [dx,dy] of DIRS){let q={x:n.x+dx,y:n.y+dy},k=key(q.x,q.y);if(k!==blocked&&floors.has(k)&&!found.has(k)){found.add(k);todo.push(q)}}}return found};
 board.gate=candidate.find(p=>!reachableFrom(start,key(p.x,p.y)).has(key(at('board.regulator').x,at('board.regulator').y)));if(!board.gate)throw Error('No gate cut cell');
 const r=rooms[0],tool=transform(r.c.x-2,r.c.y-1);board.tool=tool;
 const bot=[transform(r.c.x+2,r.c.y-1),transform(r.c.x+2,r.c.y),transform(r.c.x+2,r.c.y+1)];board.bot=bot.filter(p=>floors.has(key(p.x,p.y))&&!reserved.has(key(p.x,p.y)));
 const avoid=new Set([key(tool.x,tool.y),key(board.gate.x,board.gate.y),...board.bot.map(p=>key(p.x,p.y))]);board.decor=mountBanks(rooms,transform,floors,new Set([...reserved,...avoid]),track,id=>[['resistor','mlcc','diode','qfn','mlcc','resistor'],['diode','transistor','mlcc','resistor','diode','mlcc'],['mlcc','transistor','qfn','mlcc','resistor','diode'],['qfn','crystal','mlcc','resistor','mlcc','qfn'],['qfn','crystal','mlcc','resistor','mlcc','diode']][id]);
 return board;
}
// Grid vertices have doubled integer coordinates; every shared endpoint is
// identical before projection, including at odd-height isometric pixels.
const WALL_HEIGHT=36, FRONT_LIP=6;
function tileGeometry(board,x,y){
 const top=[2*x-1,2*y-1],right=[2*x+1,2*y-1],bottom=[2*x+1,2*y+1],left=[2*x-1,2*y+1];
 const edges=[
  {a:left,b:top,neighbor:[x-1,y],side:'west',height:WALL_HEIGHT,rear:true},
  {a:top,b:right,neighbor:[x,y-1],side:'north',height:WALL_HEIGHT,rear:true},
  {a:right,b:bottom,neighbor:[x+1,y],side:'east',height:FRONT_LIP,rear:false},
  {a:bottom,b:left,neighbor:[x,y+1],side:'south',height:FRONT_LIP,rear:false}
 ];
 return {top,right,bottom,left,edges:edges.filter(e=>!board.floors.has(key(...e.neighbor)))};
}
function projectVertex(v,cam,viewport,tw=46,th=25){return [Math.round((v[0]-v[1])*tw/4-cam.x+viewport.w/2),Math.round((v[0]+v[1])*th/4-cam.y+viewport.h*.43)]}
function walkBoard(board,unlocked){if(unlocked)return board;let floors=new Set(board.floors);floors.delete(key(board.gate.x,board.gate.y));return {...board,floors}}
function initial(){return{source:null,selector:false,regulator:false,target:false,interface:false,completed:false}}
function count(s){return Number(!!s.source)+Number(s.selector)+Number(s.regulator)+Number(s.target)+Number(s.interface)}
function goals(s){return s.completed?[]:!s.source?['board.usb','board.battery']:!s.selector?['board.powerpath']:!s.regulator?['board.regulator']:[...(!s.target?['board.target']:[]),...(!s.interface?['board.interface']:[])]}
function powered(s){return [s.source,...(s.selector?['board.powerpath']:[]),...(s.regulator?['board.regulator']:[]),...(s.target?['board.target']:[]),...(s.interface?['board.interface']:[])].filter(Boolean)}
function liveLinks(s){return [s.selector?(s.source==='board.usb'?'p.usb':'p.bat'):null,s.regulator?'p.reg':null,s.target?'p.target':null,s.interface?'p.if':null].filter(Boolean)}
function nextLinks(s){return !s.source?[]:!s.selector?[s.source==='board.usb'?'p.usb':'p.bat']:!s.regulator?['p.reg']:[...(!s.target?['p.target']:[]),...(!s.interface?['p.if']:[])]}
function arrive(s,id){if(!goals(s).includes(id))return{state:s,ok:false};let next={...s},message;if(!s.source){next.source=id;message=id==='board.usb'?'USB power connected! USB also carries data, but this mission follows power.':'Battery connected! It supplies energy, not USB data.'}
 else if(id==='board.powerpath'){next.selector=true;message='Source selected. The diodes route energy towards the regulator.'}
 else if(id==='board.regulator'){next.regulator=true;message='Supply regulated. The two processors share this power rail.'}
 else if(id==='board.target'){next.target=true;message='Main chip U2 powered! It runs your programs.'}
 else if(id==='board.interface'){next.interface=true;message='Interface U5 powered! It manages USB and programming.'}
 next.completed=next.target&&next.interface;return{state:next,message,ok:true}}
function objective(s){if(s.completed)return 'Board powered! Both processors are online.';if(!s.source)return'Tap a glowing USB or battery station to connect power.';if(!s.selector)return'Follow the amber light to the source selector.';if(!s.regulator)return'Follow the amber trail to the regulator.';return'Power both processors. Follow the glowing branches to each chip.'}
function restore(ids){let s=initial();if(!Array.isArray(ids))return s;for(let id of ids.slice(0,5)){let r=arrive(s,id);if(r.ok)s=r.state}return s}
return{generate,mountBanks,tileGeometry,projectVertex,WALL_HEIGHT,FRONT_LIP,walkBoard,verify,initial,count,goals,powered,liveLinks,nextLinks,arrive,objective,restore,key,DIRS,path:mine.path,visibility:mine.visibility,reachable:mine.reachable,LINKS,names};
});