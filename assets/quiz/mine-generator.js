(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TTCMine=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const W=36,H=27,DIRS=[[-1,0],[0,-1],[1,0],[0,1]];
const QUESTION_IDS=['w8-q1','cs-q111','cs-q112'];
const key=(x,y)=>x+','+y;
function rng(seed){let n=2166136261;for(const c of String(seed)){n=Math.imul(n^c.charCodeAt(0),16777619);}return()=>{n+=0x6D2B79F5;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
function shuffle(a,random){for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function generate(seed){
 const random=rng(seed),int=(lo,hi)=>lo+Math.floor(random()*(hi-lo+1));
 const floors=new Set(),track=new Map(),rooms=[],decor=[];
 function carve(x,y){if(x>0&&y>0&&x<W-1&&y<H-1)floors.add(key(x,y));}
 function trackAt(x,y){const k=key(x,y);if(!track.has(k))track.set(k,new Set());return track.get(k);}
 function line(a,b){let x=a.x,y=a.y;carve(x,y);while(x!==b.x||y!==b.y){let dx=Math.sign(b.x-x),dy=dx?0:Math.sign(b.y-y);let dir=DIRS.findIndex(d=>d[0]===dx&&d[1]===dy);trackAt(x,y).add(dir);x+=dx;y+=dy;carve(x,y);trackAt(x,y).add((dir+2)%4);}}
 function tunnel(a,b){const bend=random()<.5?{x:b.x,y:a.y}:{x:a.x,y:b.y};line(a,bend);line(bend,b);}
 // Six independently jittered chambers in separated sectors; their corridors
 // are an MST with one extra branch. No isolated or overlapping rooms.
 for(let gy=0;gy<2;gy++)for(let gx=0;gx<3;gx++){
  let w=int(6,8),h=int(5,7),x=gx*11+2+int(0,1),y=gy*12+2+int(0,2);const c={x:x+Math.floor(w/2),y:y+Math.floor(h/2)};
  const room={x,y,w,h,c,id:rooms.length};rooms.push(room);
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)carve(i,j);
 }
 const edges=[];for(let i=0;i<rooms.length;i++){if(i%3<2)edges.push([i,i+1]);if(i<3)edges.push([i,i+3]);}
 shuffle(edges,random);const group=rooms.map((_,i)=>i),used=[],spare=[];
 for(const [a,b] of edges){if(group[a]===group[b]){spare.push([a,b]);continue;}const before=group[b],after=group[a];for(let j=0;j<group.length;j++)if(group[j]===before)group[j]=after;used.push([a,b]);}
 // Include one extra connecting branch (loop) so the cave is not a linear maze.
 if(spare.length)used.push(spare[0]);
 for(const [a,b] of used)tunnel(rooms[a].c,rooms[b].c);
 const near=rooms[3].c,start={x:near.x,y:near.y};const exit={...rooms[2].c};
 const resourceRooms=shuffle([0,1,4,5],random).slice(0,3),ids=shuffle([...QUESTION_IDS],random);
 const resources=resourceRooms.map((id,i)=>({id:ids[i],x:rooms[id].c.x,y:rooms[id].c.y,room:id}));
 const reserved=new Set([key(start.x,start.y),key(exit.x,exit.y),...resources.map(r=>key(r.x,r.y))]);
 const place=(type,x,y)=>{const k=key(x,y);if(floors.has(k)&&!reserved.has(k)&&!decor.some(d=>d.x===x&&d.y===y)){decor.push({type,x,y});}};
 for(const r of rooms){
  place('torch',r.x,r.y+1); place('torch',r.x+r.w-1,r.y);
  place('beam',r.x+1,r.y); place('ore',r.x+r.w-2,r.y+r.h-1);
  place('crate',r.x+1,r.y+r.h-1);
  if(r.id%2===0)place('cart',r.c.x+1,r.c.y);
 }
 for(const k of floors){let[x,y]=k.split(',').map(Number);if(track.has(k))continue;if(random()<.035)place('ore',x,y);}
 const board={width:W,height:H,seed:String(seed),floors,rooms,track,decor,start,exit,resources,connections:used};
 return board;
}
function path(board,start,end){const src=key(start.x,start.y),dst=key(end.x,end.y);if(!board.floors.has(src)||!board.floors.has(dst))return[];let queue=[src],prev=new Map([[src,null]]);for(let i=0;i<queue.length;i++){const k=queue[i];if(k===dst)break;let[x,y]=k.split(',').map(Number);for(let[dx,dy]of DIRS){const n=key(x+dx,y+dy);if(board.floors.has(n)&&!prev.has(n)){prev.set(n,k);queue.push(n);}}}if(!prev.has(dst))return[];let result=[];for(let k=dst;k!==null;k=prev.get(k)){let[x,y]=k.split(',').map(Number);result.push({x,y});}return result.reverse();}
function reachable(board){let seen=new Set([key(board.start.x,board.start.y)]),todo=[board.start];for(let i=0;i<todo.length;i++){const p=todo[i];for(const[dx,dy]of DIRS){const x=p.x+dx,y=p.y+dy,k=key(x,y);if(board.floors.has(k)&&!seen.has(k)){seen.add(k);todo.push({x,y});}}}return seen;}
// Supercover-like line of sight across traversable cells. At a diagonal
// corner both orthogonal neighbour cells must be open; walls stop vision.
function lineOfSight(board,from,to){
 let x=from.x,y=from.y,dx=Math.abs(to.x-x),dy=Math.abs(to.y-y),sx=x<to.x?1:-1,sy=y<to.y?1:-1,err=dx-dy;
 if(!board.floors.has(key(x,y))||!board.floors.has(key(to.x,to.y)))return false;
 while(x!==to.x||y!==to.y){
  const e=2*err,ox=x,oy=y;
  if(e>-dy){err-=dy;x+=sx;}if(e<dx){err+=dx;y+=sy;}
  if(x!==ox&&y!==oy&&(!board.floors.has(key(x,oy))||!board.floors.has(key(ox,y))))return false;
  if(!board.floors.has(key(x,y)))return false;
 }
 return true;
}
function visibility(board,from,radius=6){
 const seen=new Set();for(let y=from.y-radius;y<=from.y+radius;y++)for(let x=from.x-radius;x<=from.x+radius;x++){
  if((x-from.x)**2+(y-from.y)**2<=radius*radius&&lineOfSight(board,from,{x,y}))seen.add(key(x,y));
 }
 return seen;
}
function serial(board){return JSON.stringify({seed:board.seed,floors:[...board.floors],track:[...board.track].map(([k,v])=>[k,[...v]]),start:board.start,exit:board.exit,resources:board.resources,decor:board.decor});}
return {generate,path,reachable,lineOfSight,visibility,serial,key,DIRS,QUESTION_IDS};
});
