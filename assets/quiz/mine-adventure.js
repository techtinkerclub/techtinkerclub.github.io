(()=>{
'use strict';
const api=window.TTCMine,$=id=>document.getElementById(id),root=$('mine'),canvas=$('cave'),ctx=canvas.getContext('2d'),mini=$('mini'),mctx=mini.getContext('2d');
const TW=46,TH=24,STEP=150,STORE='ttc-mine-adventure-v1';
const directions=api.DIRS,keys={ArrowUp:0,w:0,W:0,ArrowRight:1,d:1,D:1,ArrowDown:2,s:2,S:2,ArrowLeft:3,a:3,A:3};
let seed,board,player,vis,save,move=null,route=[],held=new Set(),guide=false,active=null,attemptSeq=0,cam={x:0,y:0},now=0,last=0,noticeTimer=null;
const palette=['#50425a','#55465d','#59485f','#493e54','#5d4a5d','#504052'];
const hash=(x,y,n=0)=>((Math.imul(x+17,73856093)^Math.imul(y+11,19349663)^Math.imul(n+3,83492791))>>>0);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const floor=(x,y)=>board.floors.has(api.key(x,y));
const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;
const randomSeed=()=>('mine-'+(crypto.getRandomValues(new Uint32Array(1))[0]).toString(36));
function persisted(){try{return JSON.parse(localStorage.getItem(STORE)||'null')}catch{return null}}
function persist(){try{localStorage.setItem(STORE,JSON.stringify({version:1,seed,x:player.x,y:player.y,collected:[...save.collected],first:save.first,completed:save.completed}))}catch{}}
function setNotice(message){$('notice').textContent=message;}
function status(){const n=save.collected.size,tries=Object.keys(save.first).length,correct=Object.values(save.first).filter(Boolean).length;$('collected').textContent=n+' / 3';$('first-score').textContent=correct+' / '+tries;$('seed-label').textContent=seed;const r=resourceAt(player);$('interact').disabled=!r&&!same(player,board.exit);drawMini();}
function openSeed(s,restore=false){
 seed=/^[A-Za-z0-9_-]{1,32}$/.test(s||'')?s:randomSeed();board=api.generate(seed);
 const old=restore?persisted():null,valid=old?.version===1&&old.seed===seed&&floor(old.x,old.y);
 player=valid?{x:old.x,y:old.y}:{...board.start};vis={...player};
 save={collected:new Set(),first:{},completed:false};
 if(valid){for(const id of api.QUESTION_IDS){if(Array.isArray(old.collected)&&old.collected.includes(id))save.collected.add(id);if(typeof old.first?.[id]==='boolean')save.first[id]=old.first[id]}save.completed=old.completed===true&&save.collected.size===3;}
 move=null;route=[];held.clear();active=null;$('challenge').hidden=true;$('finish').hidden=true;
 let p=project(vis.x,vis.y);cam={x:p.x,y:p.y};const u=new URL(location.href);u.searchParams.set('seed',seed);history.replaceState(null,'',u);
 persist();status();setNotice(save.completed?'Mine completed. Keep exploring or start a new mine.':'Find three crystals. Each tests a real Module 11 question.');
}
function project(x,y){return{x:(x-y)*TW/2,y:(x+y)*TH/2};}
function point(x,y,z=0){const p=project(x,y);return [Math.round(p.x-cam.x+canvas.width/2),Math.round(p.y-cam.y+canvas.height*.49-z)];}
function poly(points,fill,stroke=null){ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function line(a,b,color,width=1){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function diamond(x,y,c,stroke){poly([[x,y-TH/2],[x+TW/2,y],[x,y+TH/2],[x-TW/2,y]],c,stroke)}
function glow(x,y,r,c){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function tile(x,y){
 const p=point(x,y),[sx,sy]=p;if(sx<-70||sy<-85||sx>canvas.width+70||sy>canvas.height+70)return;
 const h=hash(x,y);diamond(sx,sy,palette[h%palette.length],'#251a32');
 // stone-pixel textures, tiny gravel and fissures, deterministic per tile
 for(let i=0;i<4;i++){let v=hash(x,y,i+1),ox=v%26-13,oy=(v>>>7)%9-4;if(Math.abs(ox)/23+Math.abs(oy)/12<.82){rect(sx+ox,sy+oy,2+(v%3),1,(v&8)?'#6e5669':'#382b42');}}
 if(h%7===0){line([sx-11,sy+2],[sx-2,sy-3],'#34293b');rect(sx+7,sy+3,3,2,'#83666a')}
 // exposed cave walls on the distant sides: raised rock and timber layers.
 const top=[sx,sy-TH/2],left=[sx-TW/2,sy],right=[sx+TW/2,sy];
 if(!floor(x-1,y))wall(left,top,hash(x,y,11),true);
 if(!floor(x,y-1))wall(top,right,hash(x,y,12),false);
 // lower rim edges form a discernible excavated floor.
 if(!floor(x+1,y))poly([[sx+TW/2,sy],[sx,sy+TH/2],[sx,sy+TH/2+5],[sx+TW/2,sy+5]],'#3b2b45','#25192f');
 if(!floor(x,y+1))poly([[sx-TW/2,sy],[sx,sy+TH/2],[sx,sy+TH/2+5],[sx-TW/2,sy+5]],'#2c2439','#20182d');
 const t=board.track.get(api.key(x,y));if(t)drawTrack(sx,sy,t);
}
function wall(a,b,h,left){const ht=21+h%8;let A=[a[0],a[1]-ht],B=[b[0],b[1]-ht];poly([a,b,B,A],left?'#3a3049':'#493851','#201a2b');poly([A,B,[B[0]+(left?-4:4),B[1]-4],[A[0]+(left?-4:4),A[1]-4]],'#67516b','#302138');for(let i=1;i<4;i++){let t=i/4,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;line([x,y-ht+2],[x-2,y-ht+8],'#77617b');line([x-2,y-ht+8],[x+1,y-3],'#2f203a');} }
function drawTrack(x,y,dirs){
 for(const dir of dirs){const[dx,dy]=directions[dir],a=(dx-dy)*TW/4,b=(dx+dy)*TH/4;let len=Math.hypot(a,b),nx=-b/len*2.6,ny=a/len*2.6;
  for(let f of [.28,.72]){line([Math.round(x+a*f-nx*2),Math.round(y+b*f-ny*2)],[Math.round(x+a*f+nx*2),Math.round(y+b*f+ny*2)],'#754934',3);}
  for(let side of [-1,1]){let s=[Math.round(x+nx*side),Math.round(y+ny*side)],e=[Math.round(x+a+nx*side),Math.round(y+b+ny*side)];line(s,e,'#211b29',3);line(s,e,'#b6a08b',1);}
 }
}
function shadow(x,y,rx=8,ry=3){ctx.fillStyle='#181222aa';ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function decor(d){const[x,y]=point(d.x,d.y);if(x<-50||y<-55||x>canvas.width+50||y>canvas.height+50)return;
 if(d.type==='torch'){shadow(x,y,5,2);rect(x-1,y-22,3,22,'#8d5438');rect(x,y-22,1,22,'#432936');rect(x-5,y-25,10,3,'#694335');rect(x-4,y-30,8,6,'#ef8239');rect(x-2,y-33,4,8,'#ffe5a0');rect(x-1,y-30,2,5,'#fff8dc');glow(x,y-26,29,'rgba(255,170,64,.29)');}
 else if(d.type==='beam'){let a=[x-12,y-6],b=[x+12,y+6];for(let p of[a,b]){rect(p[0]-2,p[1]-26,5,27,'#845039');rect(p[0]-1,p[1]-25,2,25,'#c08348');}line([a[0],a[1]-26],[b[0],b[1]-26],'#996145',6);line([a[0],a[1]-28],[b[0],b[1]-28],'#d69a5c',2);line([a[0],a[1]-20],[a[0]+6,a[1]-28],'#b97b45',2);}
 else if(d.type==='ore'){shadow(x,y);poly([[x-8,y],[x-3,y-9],[x+7,y-12],[x+12,y-2],[x+4,y+4]],'#78627c','#2a1e39');poly([[x-3,y-9],[x+1,y-16],[x+5,y-10],[x+3,y]],'#53d9e7','#23557d');poly([[x+5,y-12],[x+10,y-17],[x+13,y-11],[x+9,y-5]],'#87eff3','#2b6f87');}
 else if(d.type==='crate'){shadow(x,y,10,3);poly([[x-9,y-7],[x,y-12],[x+9,y-7],[x,y-2]],'#bc8652','#392535');poly([[x-9,y-7],[x,y-2],[x,y+5],[x-9,y]],'#815338','#3d2832');poly([[x,y-2],[x+9,y-7],[x+9,y],[x,y+5]],'#ad7748','#392535');line([x-6,y-5],[x-1,y+2],'#c18d52');}
 else if(d.type==='cart'){shadow(x,y,12,4);rect(x-9,y+1,4,4,'#24202b');rect(x+5,y+1,4,4,'#24202b');poly([[x-12,y-8],[x,y-14],[x+12,y-8],[x,y-2]],'#9a7a55','#302535');poly([[x-12,y-8],[x,y-2],[x,y+3],[x-11,y-2]],'#976044','#312336');poly([[x,y-2],[x+12,y-8],[x+10,y-1],[x,y+3]],'#78523e','#312336');rect(x-5,y-12,5,4,'#efb65d');rect(x+3,y-13,4,5,'#72c4d7');}
}
function crystal(r){if(save.collected.has(r.id))return;const[x,y]=point(r.x,r.y);let bob=Math.round(Math.sin(now/260+r.room)*2);shadow(x,y,13,5);glow(x,y-12,35,'rgba(56,220,255,.30)');poly([[x-13,y],[x,y-7],[x+13,y],[x,y+7]],'#524568','#ad9fbd');poly([[x-4,y-3+bob],[x-10,y-16+bob],[x-3,y-33+bob],[x+3,y-24+bob],[x+5,y-12+bob]],'#51dce9','#143b5c');poly([[x-3,y-33+bob],[x+3,y-24+bob],[x-1,y-15+bob],[x-6,y-19+bob]],'#befbff','#4fb7d4');poly([[x+2,y-3+bob],[x+5,y-17+bob],[x+12,y-23+bob],[x+14,y-11+bob],[x+8,y-3+bob]],'#198eaf','#204260');poly([[x+5,y-17+bob],[x+12,y-23+bob],[x+11,y-12+bob],[x+8,y-6+bob]],'#a1f0fa');rect(x-2,y-26+bob,2,5,'#eaffff');if(Math.floor(now/260)%3===0){rect(x-15,y-20,2,2,'#eaffff');rect(x+15,y-32,2,2,'#d8faff')}}
function exitTile(){const[x,y]=point(board.exit.x,board.exit.y);shadow(x,y,14,5);let open=save.collected.size===3;glow(x,y-12,31,open?'rgba(255,202,98,.30)':'rgba(230,139,78,.10)');rect(x-14,y-22,28,22,'#38273f');rect(x-11,y-25,22,4,'#a4815d');rect(x-15,y-20,6,23,'#87715e');rect(x+10,y-20,6,23,'#a28064');rect(x-7,y-19,15,19,open?'#ca9d50':'#231c32');if(!open)for(let i=-6;i<9;i+=4)rect(x+i,y-19,2,18,'#a9855f');else rect(x-4,y-17,9,15,'#ffdd88');rect(x-16,y+1,32,2,'#755439');}
function explorer(){const[x,y]=point(vis.x,vis.y);let swing=move?Math.floor(now/85)%2:0;shadow(x,y,9,4);const bx=x-8,by=y-27+swing;rect(bx+2,by+3,12,8,'#2c2437');rect(bx+3,by+1,10,3,'#6b503a');rect(bx+1,by+4,14,4,'#d5a55c');rect(bx+4,by+8,10,7,'#e1ab7e');rect(bx+6,by+10,2,2,'#272231');rect(bx+11,by+10,2,2,'#272231');rect(bx+4,by+15,10,9,'#367b81');rect(bx+1,by+14,4,9,'#ae7b40');rect(bx+13,by+16,3,6,'#e1ab7e');rect(bx+5,by+23,4,4-swing,'#543940');rect(bx+11,by+23,4,3+swing,'#513743');rect(bx+9,by+5,4,3,'#fff0a0');glow(x+4,by+7,24,'rgba(255,220,125,.32)');}
function draw(){
 ctx.fillStyle='#141121';ctx.fillRect(0,0,canvas.width,canvas.height);
 let pp=project(vis.x,vis.y);cam.x+=(pp.x-cam.x)*.18;cam.y+=(pp.y-cam.y)*.18;
 for(let z=0;z<board.width+board.height;z++)for(let x=0;x<board.width;x++){let y=z-x;if(y>=0&&y<board.height&&floor(x,y))tile(x,y);}
 if(guide){let r=nearestGoal();if(r){let p=api.path(board,player,r);for(let i=1;i<p.length;i++){let[x,y]=point(p[i].x,p[i].y);rect(x-1,y-1,3,3,'#f1bf77');}}}
 let objects=board.decor.map(d=>({x:d.x,y:d.y,draw:()=>decor(d)}));objects.push(...board.resources.map(r=>({x:r.x,y:r.y,draw:()=>crystal(r)})),{x:board.exit.x,y:board.exit.y,draw:exitTile},{x:vis.x,y:vis.y,draw:explorer});
 objects.sort((a,b)=>(a.x+a.y)-(b.x+b.y));for(const o of objects)o.draw();
 const[x,y]=point(vis.x,vis.y,10),g=ctx.createRadialGradient(x,y,38,x,y,Math.max(canvas.width,canvas.height)*.63);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.55,'rgba(16,11,25,.15)');g.addColorStop(1,'rgba(10,7,19,.52)');ctx.fillStyle=g;ctx.fillRect(0,0,canvas.width,canvas.height);
}
function drawMini(){
 mctx.fillStyle='#171423';mctx.fillRect(0,0,mini.width,mini.height);const sx=mini.width/board.width,sy=mini.height/board.height;
 for(const k of board.floors){let[x,y]=k.split(',').map(Number);mctx.fillStyle=board.track.has(k)?'#9a8066':'#65566c';mctx.fillRect(x*sx,y*sy,sx-.2,sy-.2)}
 if(guide){let goal=nearestGoal();if(goal){mctx.fillStyle='#f3c17d';for(let p of api.path(board,player,goal))mctx.fillRect(p.x*sx+1,p.y*sy+1,sx-2,sy-2)}}
 for(const r of board.resources){mctx.fillStyle=save.collected.has(r.id)?'#41796e':'#78f1f5';mctx.fillRect(r.x*sx-1,r.y*sy-1,sx+2,sy+2)}
 mctx.fillStyle='#edc17a';mctx.fillRect(board.exit.x*sx-1,board.exit.y*sy-1,sx+2,sy+2);mctx.fillStyle='#f59c65';mctx.fillRect(player.x*sx-1,player.y*sy-1,sx+2,sy+2);
}
function nearestGoal(){let rs=board.resources.filter(r=>!save.collected.has(r.id));if(!rs.length)return board.exit;return rs.map(r=>({r,len:api.path(board,player,r).length})).sort((a,b)=>a.len-b.len)[0].r;}
function resourceAt(p){return board.resources.find(r=>same(r,p)&&!save.collected.has(r.id));}
function resize(){let r=canvas.getBoundingClientRect(),scale=r.width<650?1.6:2;canvas.width=Math.max(175,Math.round(r.width/scale));canvas.height=Math.max(130,Math.round(r.height/scale));ctx.imageSmoothingEnabled=false;}
new ResizeObserver(resize).observe(canvas);
function begin(nx,ny){if(move||active||!$('finish').hidden||!floor(nx,ny))return false;move={from:{...player},to:{x:nx,y:ny},start:now};return true}
function direction(d){if(!Number.isInteger(d)||d<0||d>3)return;let v=directions[d];begin(player.x+v[0],player.y+v[1]);}
function arrived(){persist();status();let r=resourceAt(player);if(r){route=[];held.clear();openChallenge(r);return}
 if(same(player,board.exit)){route=[];held.clear();if(save.collected.size===3){save.completed=true;persist();showFinish();}else setNotice('The exit is here. Recover all three crystals before leaving.');}
}
function update(t){now=t;if(move){let f=clamp((t-move.start)/STEP,0,1);vis.x=move.from.x+(move.to.x-move.from.x)*f;vis.y=move.from.y+(move.to.y-move.from.y)*f;if(f>=1){player={...move.to};vis={...player};move=null;arrived();}}
 if(!move&&!active&&$('finish').hidden){if(held.size){route=[];direction([...held].at(-1))}else if(route.length){const n=route.shift();if(!begin(n.x,n.y))route=[];}}
 draw();requestAnimationFrame(update);}
function routeTo(x,y){if(active||!$('finish').hidden)return;const start=move?move.to:player,p=api.path(board,start,{x,y});if(p.length>1){route=p.slice(1);held.clear();}}
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;canvas.focus({preventScroll:true});let r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)*canvas.width/r.width-canvas.width/2+cam.x,v=(e.clientY-r.top)*canvas.height/r.height-canvas.height*.49+cam.y;let x=Math.round(u/TW+v/TH),y=Math.round(v/TH-u/TW);if(floor(x,y))routeTo(x,y);});
function interact(){if(move||active)return;let r=resourceAt(player);if(r)openChallenge(r);else if(same(player,board.exit)){if(save.collected.size===3){save.completed=true;persist();showFinish()}else setNotice('Collect all three crystals first.');}}
document.addEventListener('keydown',e=>{if(active||!$('finish').hidden)return;if(e.key in keys){e.preventDefault();held.add(keys[e.key]);route=[];direction(keys[e.key])}else if(e.key==='e'||e.key==='E'||e.key==='Enter'){if(document.activeElement?.tagName==='BUTTON'&&e.key==='Enter')return;e.preventDefault();interact();}});
document.addEventListener('keyup',e=>{if(e.key in keys)held.delete(keys[e.key]);});
window.addEventListener('blur',()=>held.clear());
for(const b of document.querySelectorAll('[data-dir]')){const d=Number(b.dataset.dir);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(d);route=[];direction(d)});for(const type of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,()=>held.delete(d));b.addEventListener('click',e=>{if(e.detail===0)direction(d)});}
$('interact').addEventListener('click',interact);$('guide').addEventListener('click',()=>{guide=!guide;$('guide').setAttribute('aria-pressed',String(guide));$('guide').textContent=guide?'Hide route':'Show route';drawMini()});
function openChallenge(r){held.clear();route=[];const token='crystal-'+(++attemptSeq)+'-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36)+'-'+Date.now().toString(36);active={id:r.id,attemptId:token,result:null};const u=new URL('/quiz/',location.origin);for(const[k,v]of Object.entries({module:'m11',activity:'practice',level:'core',count:'3',seed,embed:'1',adventure:'1',qid:r.id,attempt:token}))u.searchParams.set(k,v);$('challenge-frame').src=u.href;$('challenge').hidden=false;$('close-challenge').focus();}
function closeChallenge(){active=null;$('challenge').hidden=true;$('challenge-frame').src='about:blank';canvas.focus({preventScroll:true});status();}
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==$('challenge-frame').contentWindow||!active||!e.data||e.data.id!==active.id||e.data.attemptId!==active.attemptId||typeof e.data.correct!=='boolean')return;
 if(e.data.type==='ttc-adventure-result'&&active.result===null){
  active.result=e.data.correct;if(!(active.id in save.first))save.first[active.id]=active.result;
  if(active.result){save.collected.add(active.id);setNotice('Crystal recovered! '+(3-save.collected.size)+' remaining.');if(save.collected.size===3)setNotice('All crystals recovered! Follow the golden exit.');}else setNotice('Not quite. Read the explanation and try again.');
  persist();status();
 }else if(e.data.type==='ttc-adventure-continue'&&active.result!==null&&e.data.correct===active.result){
  if(active.result)closeChallenge();else{const r=board.resources.find(r=>r.id===active.id);openChallenge(r)}
 }
});
$('close-challenge').addEventListener('click',closeChallenge);
function showFinish(){const tried=Object.keys(save.first).length,correct=Object.values(save.first).filter(Boolean).length;$('finish-score').textContent='First-attempt score: '+correct+' / '+tried+'. All three crystals recovered.';$('finish').hidden=false;$('finish-again').focus();}
$('finish-close').addEventListener('click',()=>{$('finish').hidden=true;canvas.focus();});
function newMine(){if(!save.completed&&save.collected.size>0&&!window.confirm('Start a new mine and replace your locally saved progress?'))return;openSeed(randomSeed());canvas.focus();}
$('new-mine').addEventListener('click',newMine);$('finish-again').addEventListener('click',newMine);
const full=$('full');if(document.fullscreenEnabled&&root.requestFullscreen){full.hidden=false;full.addEventListener('click',async()=>{try{if(document.fullscreenElement===root)await document.exitFullscreen();else await root.requestFullscreen()}catch{}});document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement===root?'Exit fullscreen ↙':'Fullscreen ⛶';});}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('challenge').hidden&&!document.fullscreenElement)closeChallenge()});
let requested=new URLSearchParams(location.search).get('seed'),previous=persisted();openSeed(requested||previous?.seed||randomSeed(),true);resize();requestAnimationFrame(update);
})();
