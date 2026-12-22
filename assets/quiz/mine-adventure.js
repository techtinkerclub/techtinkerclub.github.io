(()=>{
'use strict';
const api=window.TTCMine,$=id=>document.getElementById(id),root=$('mine'),canvas=$('cave'),ctx=canvas.getContext('2d'),mini=$('mini'),mctx=mini.getContext('2d');
const TW=46,TH=24,STEP=150,STORE='ttc-mine-adventure-v1';
const directions=api.DIRS,keys={ArrowUp:0,w:0,W:0,ArrowRight:1,d:1,D:1,ArrowDown:2,s:2,S:2,ArrowLeft:3,a:3,A:3};
let seed,board,player,vis,save,move=null,route=[],held=new Set(),guide=false,active=null,attemptSeq=0,cam={x:0,y:0},now=0,last=0,noticeTimer=null;
const palette=['#43384f','#4e3c52','#55435b','#392e48','#4b3b4c','#45384f'];
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const material=new Image();material.src='/assets/quiz/mine-materials.webp?v=2';
let logicalW=600,logicalH=400,drawingScale=2,visible=new Set(),fade=new Map(),facing={x:0,y:-1};
const hash=(x,y,n=0)=>((Math.imul(x+17,73856093)^Math.imul(y+11,19349663)^Math.imul(n+3,83492791))>>>0);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const floor=(x,y)=>board.floors.has(api.key(x,y));
const same=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;
const randomSeed=()=>('mine-'+(crypto.getRandomValues(new Uint32Array(1))[0]).toString(36));
function persisted(){try{return JSON.parse(localStorage.getItem(STORE)||'null')}catch{return null}}
function persist(){try{localStorage.setItem(STORE,JSON.stringify({version:2,seed,x:player.x,y:player.y,collected:[...save.collected],first:save.first,completed:save.completed,explored:[...save.explored]}))}catch{}}
function setNotice(message){$('notice').textContent=message;}
function status(){const n=save.collected.size,tries=Object.keys(save.first).length,correct=Object.values(save.first).filter(Boolean).length;$('collected').textContent=n+' / 3';$('first-score').textContent=correct+' / '+tries;$('seed-label').textContent=seed;$('explored').textContent=Math.round(100*save.explored.size/board.floors.size)+'%';const r=resourceAt(player);$('interact').disabled=!r&&!same(player,board.exit);drawMini();}
function openSeed(s,restore=false){
 seed=/^[A-Za-z0-9_-]{1,32}$/.test(s||'')?s:randomSeed();board=api.generate(seed);
 const old=restore?persisted():null,valid=(old?.version===1||old?.version===2)&&old.seed===seed&&Number.isInteger(old.x)&&Number.isInteger(old.y)&&floor(old.x,old.y);
 player=valid?{x:old.x,y:old.y}:{...board.start};vis={...player};
 save={collected:new Set(),first:{},completed:false,explored:new Set()};
 if(valid){for(const id of api.QUESTION_IDS){if(Array.isArray(old.collected)&&old.collected.includes(id))save.collected.add(id);if(typeof old.first?.[id]==='boolean')save.first[id]=old.first[id]}save.completed=old.completed===true&&save.collected.size===3;if(Array.isArray(old.explored))for(const k of old.explored)if(board.floors.has(k))save.explored.add(k);}
 visible=new Set();fade=new Map();facing={x:0,y:-1};reveal(true);
 move=null;route=[];held.clear();active=null;$('challenge').hidden=true;$('finish').hidden=true;
 let p=project(vis.x,vis.y);cam={x:p.x,y:p.y};const u=new URL(location.href);u.searchParams.set('seed',seed);history.replaceState(null,'',u);
 persist();status();setNotice(save.completed?'Mine completed. Keep exploring or start a new mine.':'Explore by lantern light. Find three glowing cyan crystals. Show route gives a guide.');
}
function reveal(initial=false){
 visible=api.visibility(board,player,6);
 for(const k of visible)save.explored.add(k);
 if(initial)for(const k of save.explored)fade.set(k,visible.has(k)?1:.23);
}
function ageFog(){
 for(const k of save.explored){
  const target=visible.has(k)?1:.23,old=fade.get(k)||0;
  fade.set(k,reducedMotion?target:old+(target-old)*.19);
 }
}
function project(x,y){return{x:(x-y)*TW/2,y:(x+y)*TH/2};}
function point(x,y,z=0){const p=project(x,y);return [Math.round(p.x-cam.x+logicalW/2),Math.round(p.y-cam.y+logicalH*.49-z)];}
function poly(points,fill,stroke=null){ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function line(a,b,color,width=1){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function diamond(x,y,c,stroke){poly([[x,y-TH/2],[x+TW/2,y],[x,y+TH/2],[x-TW/2,y]],c,stroke)}
// Materials are flat original swatches, affine-mapped onto procedural
// geometry; each tile samples its own small section, not a static scene.
function texture(q,origin,u,v,h,opacity=.7){
 if(!material.complete||!material.naturalWidth)return;
 const qw=Math.floor(material.naturalWidth/2),qh=Math.floor(material.naturalHeight/2),sz=Math.min(128,qw-4,qh-4);
 const sx=(q%2)*qw+2+h%Math.max(1,qw-sz-4),sy=Math.floor(q/2)*qh+2+((h>>>9)%Math.max(1,qh-sz-4));
 ctx.save();ctx.globalAlpha*=opacity;ctx.transform(u[0],u[1],v[0],v[1],origin[0],origin[1]);ctx.drawImage(material,sx,sy,sz,sz,0,0,1,1);ctx.restore();
}
function glow(x,y,r,c){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function tile(x,y){
 const p=point(x,y),[sx,sy]=p;if(sx<-80||sy<-100||sx>logicalW+80||sy>logicalH+80)return;
 const h=hash(x,y);diamond(sx,sy,palette[h%palette.length],'#21172d');
 texture(0,[sx,sy-TH/2],[TW/2,TH/2],[-TW/2,TH/2],h,.72);
 // Uneven rock seams, dust, pebbles, small cracks; do not make an artificial floor grid.
 for(let i=0;i<7;i++){let v=hash(x,y,i+1),ox=v%30-15,oy=(v>>>7)%11-5;if(Math.abs(ox)/23+Math.abs(oy)/12<.88){rect(sx+ox,sy+oy,1+(v%3),1,(v&8)?'#8d736d':'#2b2136');}}
 if(h%5===0){line([sx-12,sy+3],[sx-3,sy-2],'#211a2d');line([sx-3,sy-2],[sx+2,sy-1],'#241b2c');line([sx-10,sy+4],[sx-3,sy-1],'#6a5364')}
 const top=[sx,sy-TH/2],left=[sx-TW/2,sy],right=[sx+TW/2,sy];
 if(!floor(x-1,y))wall(left,top,hash(x,y,11),true);
 if(!floor(x,y-1))wall(top,right,hash(x,y,12),false);
 if(!floor(x+1,y)){poly([[sx+TW/2,sy],[sx,sy+TH/2],[sx,sy+TH/2+7],[sx+TW/2,sy+6]],'#33253e','#21152d');texture(1,[sx+TW/2,sy],[ -TW/2,TH/2],[0,6],h,.45)}
 if(!floor(x,y+1)){poly([[sx-TW/2,sy],[sx,sy+TH/2],[sx,sy+TH/2+6],[sx-TW/2,sy+6]],'#2c2339','#1c1429');texture(1,[sx-TW/2,sy],[TW/2,TH/2],[0,6],h,.44)}
 const t=board.track.get(api.key(x,y));if(t)drawTrack(sx,sy,t);
}
function wall(a,b,h,left){
 const ht=27+h%7,A=[a[0],a[1]-ht],B=[b[0],b[1]-ht];
 poly([a,b,B,A],left?'#3a2b46':'#4a354e','#20172b');
 texture(1,A,[B[0]-A[0],B[1]-A[1]],[0,ht],h,.86);
 // Angled broken cap rocks and edge highlights make every wall less uniform.
 let ridge=[A];for(let i=1;i<4;i++){let t=i/4;ridge.push([Math.round(A[0]+(B[0]-A[0])*t),Math.round(A[1]+(B[1]-A[1])*t)-((h>>>(i*3))%5)]);}ridge.push(B);
 const upper=ridge.map(([x,y],i)=>[x+(left?-5:5),y-4-(i%2)]);
 poly([...ridge,...upper.reverse()],left?'#665272':'#76596e','#2e2139');
 for(let i=0;i<ridge.length-1;i++)line(ridge[i],ridge[i+1],left?'#836e8a':'#987b89');
 for(let i=1;i<4;i++){let t=i/4,x=Math.round(a[0]+(b[0]-a[0])*t),y=Math.round(a[1]+(b[1]-a[1])*t);if((h>>>i)&1){line([x,y-ht+4],[x-2,y-ht+10],'#2b1f36');line([x-2,y-ht+10],[x+1,y-3],'#33223a');}}
}
function drawTrack(x,y,dirs){
 for(const dir of dirs){const[dx,dy]=directions[dir],a=(dx-dy)*TW/4,b=(dx+dy)*TH/4;let len=Math.hypot(a,b),nx=-b/len*2.6,ny=a/len*2.6;
  for(let f of [.28,.72]){line([Math.round(x+a*f-nx*2),Math.round(y+b*f-ny*2)],[Math.round(x+a*f+nx*2),Math.round(y+b*f+ny*2)],'#754934',3);}
  for(let side of [-1,1]){let s=[Math.round(x+nx*side),Math.round(y+ny*side)],e=[Math.round(x+a+nx*side),Math.round(y+b+ny*side)];line(s,e,'#211b29',3);line(s,e,'#b6a08b',1);}
 }
}
function shadow(x,y,rx=8,ry=3){ctx.fillStyle='#181222aa';ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function decor(d){const[x,y]=point(d.x,d.y);if(x<-65||y<-80||x>logicalW+65||y>logicalH+65)return;
 const h=hash(d.x,d.y,9);
 if(d.type==='torch'){
  shadow(x,y,7,3);rect(x-2,y-30,4,30,'#442b32');rect(x-1,y-29,2,28,'#b07a47');texture(2,[x-1,y-29],[2,0],[0,27],h,.7);
  rect(x-6,y-31,12,3,'#4b2c30');rect(x-5,y-36,10,3,'#8b5031');
  // Old iron-caged lantern with brass ribs and softly glowing glass panes.
  poly([[x-7,y-30],[x-5,y-38],[x+5,y-38],[x+7,y-30],[x+6,y-22],[x-6,y-22]],'#372332','#211724');
  rect(x-5,y-33,10,9,'#b86734');rect(x-4,y-32,8,7,'#f3a53e');rect(x-3,y-30,6,4,'#ffd381');
  rect(x-1,y-31,2,6,'#fff6be');rect(x-5,y-34,2,11,'#64412f');rect(x+4,y-34,2,11,'#64412f');rect(x-5,y-35,10,2,'#b77d45');rect(x-6,y-23,12,2,'#cf9150');
  if(visibleAt(d.x,d.y))glow(x,y-29,23,'rgba(255,179,72,.32)');
 }
 else if(d.type==='beam'){
  let a=[x-13,y-7],b=[x+13,y+7];for(let p of[a,b]){shadow(p[0],p[1],4,2);rect(p[0]-3,p[1]-29,6,29,'#603a36');rect(p[0]-2,p[1]-29,4,28,'#b47a48');texture(2,[p[0]-2,p[1]-29],[4,0],[0,28],h,.8);rect(p[0]-3,p[1]-7,6,2,'#3d2b31');rect(p[0]+1,p[1]-27,1,24,'#d49a5e');}
  let A=[a[0]-2,a[1]-29],B=[b[0]+2,b[1]-29];
  line(A,B,'#4b2b32',9);line([A[0],A[1]-1],[B[0],B[1]-1],'#be844b',6);line([A[0],A[1]-3],[B[0],B[1]-3],'#e0ac6a',2);
  line([a[0],a[1]-19],[a[0]+10,a[1]-25],'#70443b',4);line([a[0],a[1]-20],[a[0]+9,a[1]-26],'#c78d53',2);
  line([b[0],b[1]-19],[b[0]-10,b[1]-29],'#71463a',4);line([b[0]-1,b[1]-20],[b[0]-9,b[1]-29],'#bd824c',2);
 }
 else if(d.type==='ore'){
  // Amber metal flecks are decorative: only cyan tall crystals are challenges.
  shadow(x,y,10,3);poly([[x-11,y],[x-4,y-10],[x+4,y-13],[x+13,y-4],[x+5,y+4]],'#67516a','#2c2037');
  texture(3,[x-5,y-8],[11,0],[0,10],h,.65);poly([[x-7,y-4],[x-3,y-8],[x,y-5],[x-2,y-1]],'#9f713a','#533740');
  poly([[x+2,y-7],[x+6,y-11],[x+10,y-7],[x+6,y-3]],'#b48448','#5d3a39');rect(x-3,y-6,2,1,'#dfa65b');rect(x+5,y-8,2,1,'#edb46d');
 }
 else if(d.type==='crate'){
  shadow(x,y,11,4);poly([[x-10,y-8],[x,y-14],[x+10,y-8],[x,y-2]],'#c08a51','#35212d');
  poly([[x-10,y-8],[x,y-2],[x,y+7],[x-10,y]],'#754737','#33212f');poly([[x,y-2],[x+10,y-8],[x+10,y+1],[x,y+7]],'#a66b43','#33212f');
  texture(2,[x-10,y-8],[10,6],[0,8],h,.7);texture(2,[x,y-2],[10,-6],[0,8],h,.7);
  line([x-10,y-6],[x,y],'#d4a36a',1);line([x,y],[x+10,y-6],'#d4a36a',1);line([x-3,y-3],[x-3,y+3],'#c18d53');rect(x+2,y-1,3,3,'#493b37');
 }
 else if(d.type==='cart'){
  shadow(x,y,14,5);rect(x-11,y+1,6,5,'#1e1929');rect(x+6,y+1,6,5,'#1e1929');rect(x-10,y+2,4,3,'#81727a');rect(x+7,y+2,4,3,'#81727a');
  poly([[x-14,y-10],[x,y-17],[x+14,y-10],[x,y-3]],'#3c2b3d','#241c2c');
  poly([[x-14,y-9],[x,y-2],[x,y+5],[x-11,y-1]],'#9b6042','#342333');poly([[x,y-2],[x+14,y-9],[x+11,y-1],[x,y+5]],'#714d3b','#342333');
  texture(2,[x-13,y-8],[13,7],[0,6],h,.8);texture(2,[x,y-1],[13,-7],[0,6],h,.7);
  for(let z=-8;z<10;z+=7){rect(x+z,y-11-(z%2),5,4,'#b88648');rect(x+z+1,y-12-(z%2),3,2,'#f1ba67');}
  line([x-14,y-8],[x,y-1],'#b4a39b',2);line([x,y-1],[x+14,y-8],'#b4a39b',2);rect(x-6,y+1,2,2,'#b0a094');rect(x+5,y,2,2,'#b0a094');
 }
}
function crystal(r){if(save.collected.has(r.id))return;const[x,y]=point(r.x,r.y);let bob=reducedMotion?0:Math.round(Math.sin(now/520+r.room)*1.5);shadow(x,y,13,5);glow(x,y-12,35,'rgba(56,220,255,.30)');poly([[x-13,y],[x,y-7],[x+13,y],[x,y+7]],'#524568','#ad9fbd');poly([[x-4,y-3+bob],[x-10,y-16+bob],[x-3,y-33+bob],[x+3,y-24+bob],[x+5,y-12+bob]],'#51dce9','#143b5c');poly([[x-3,y-33+bob],[x+3,y-24+bob],[x-1,y-15+bob],[x-6,y-19+bob]],'#befbff','#4fb7d4');poly([[x+2,y-3+bob],[x+5,y-17+bob],[x+12,y-23+bob],[x+14,y-11+bob],[x+8,y-3+bob]],'#198eaf','#204260');poly([[x+5,y-17+bob],[x+12,y-23+bob],[x+11,y-12+bob],[x+8,y-6+bob]],'#a1f0fa');rect(x-2,y-26+bob,2,5,'#eaffff');if(!reducedMotion&&Math.floor(now/650)%4===0){rect(x-15,y-20,2,2,'#eaffff');rect(x+15,y-32,2,2,'#d8faff')}}
function exitTile(){const[x,y]=point(board.exit.x,board.exit.y);shadow(x,y,14,5);let open=save.collected.size===3;glow(x,y-12,31,open?'rgba(255,202,98,.30)':'rgba(230,139,78,.10)');rect(x-14,y-22,28,22,'#38273f');rect(x-11,y-25,22,4,'#a4815d');rect(x-15,y-20,6,23,'#87715e');rect(x+10,y-20,6,23,'#a28064');rect(x-7,y-19,15,19,open?'#ca9d50':'#231c32');if(!open)for(let i=-6;i<9;i+=4)rect(x+i,y-19,2,18,'#a9855f');else rect(x-4,y-17,9,15,'#ffdd88');rect(x-16,y+1,32,2,'#755439');}
function explorer(){
 const[x,y]=point(vis.x,vis.y);let swing=move&&!reducedMotion?Math.floor(now/100)%2:0;shadow(x,y,10,4);const bx=x-10,by=y-33+swing;
 // Handcrafted explorer sprite: outlined helmet, lamp, scarf, backpack and boots.
 rect(bx+4,by+1,12,4,'#332939');rect(bx+3,by+5,14,8,'#312635');rect(bx+1,by+14,17,15,'#211a2b');
 rect(bx+5,by+2,10,3,'#9c7444');rect(bx+3,by+5,14,6,'#c99049');rect(bx+5,by+4,8,2,'#edd18a');rect(bx+2,by+10,16,3,'#62483a');rect(bx+6,by+12,11,8,'#d99a72');rect(bx+7,by+13,8,5,'#edbc8d');rect(bx+8,by+14,2,2,'#463040');rect(bx+14,by+14,2,2,'#463040');rect(bx+11,by+18,3,1,'#965d54');
 rect(bx+5,by+20,11,9,'#286b79');rect(bx+6,by+20,7,2,'#59a2a1');rect(bx+4,by+19,13,2,'#b26d44');rect(bx+1,by+18,5,11,'#815130');rect(bx+2,by+19,3,8,'#cc9857');rect(bx+1,by+24,3,2,'#eed094');
 rect(bx+16,by+22,3,5,'#d9a273');rect(bx+6,by+29,4,4-swing,'#3a2935');rect(bx+13,by+29,4,3+swing,'#3a2935');rect(bx+5,by+32-swing,5,2,'#775544');rect(bx+13,by+32+swing,5,2,'#775544');
 rect(bx+11,by+7,5,4,'#503b37');rect(bx+12,by+7,3,3,'#fff3af');glow(x+4,by+9,16,'rgba(255,223,138,.25)');
}
function visibleAt(x,y){return visible.has(api.key(Math.round(x),Math.round(y)))}
function fogAlpha(x,y){return fade.get(api.key(Math.round(x),Math.round(y)))||0;}
function lightClip(){
 // Clip directional and surface light to currently visible floor and distant wall
 // faces. The ambient halo outside the cave is purely light, never hidden art.
 ctx.beginPath();for(const k of visible){const[x,y]=k.split(',').map(Number),[u,v]=point(x,y);ctx.moveTo(u,v-TH/2);ctx.lineTo(u+TW/2,v);ctx.lineTo(u,v+TH/2+6);ctx.lineTo(u-TW/2,v);ctx.closePath();
 if(!floor(x-1,y)){ctx.moveTo(u-TW/2,v);ctx.lineTo(u,v-TH/2);ctx.lineTo(u,v-TH/2-35);ctx.lineTo(u-TW/2,v-35);ctx.closePath();}
 if(!floor(x,y-1)){ctx.moveTo(u,v-TH/2);ctx.lineTo(u+TW/2,v);ctx.lineTo(u+TW/2,v-35);ctx.lineTo(u,v-TH/2-35);ctx.closePath();}
 }ctx.clip();
}
function lightSources(){
 const a=[];for(const d of board.decor)if(d.type==='torch'&&visibleAt(d.x,d.y)){let[x,y]=point(d.x,d.y,27),pulse=reducedMotion?0:Math.sin(now/680+hash(d.x,d.y)%50)*.035;a.push({x,y,r:82,c:'rgba(255,154,61,'+(.43+pulse)+')',ambient:'rgba(182,82,35,.13)'});}
 for(const r of board.resources)if(!save.collected.has(r.id)&&visibleAt(r.x,r.y)){let[x,y]=point(r.x,r.y,15);a.push({x,y,r:48,c:'rgba(65,208,246,.31)',ambient:'rgba(24,113,153,.10)'});}
 if(visibleAt(board.exit.x,board.exit.y)&&save.collected.size===3){let[x,y]=point(board.exit.x,board.exit.y,12);a.push({x,y,r:55,c:'rgba(255,204,104,.35)',ambient:'rgba(185,115,38,.12)'});}
 return a;
}
function draw(){
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='#0c0b17';ctx.fillRect(0,0,logicalW,logicalH);
 let pp=project(vis.x,vis.y);if(reducedMotion){cam.x=pp.x;cam.y=pp.y}else{cam.x+=(pp.x-cam.x)*.2;cam.y+=(pp.y-cam.y)*.2;}
 ageFog();const lights=lightSources();
 // Very soft atmospheric halos in otherwise unlit void, before geometry.
 for(const l of lights)glow(l.x,l.y,l.r*1.1,l.ambient);
 for(let z=0;z<board.width+board.height;z++)for(let x=0;x<board.width;x++){let y=z-x;if(y>=0&&y<board.height){let a=fogAlpha(x,y);if(a>.025){ctx.globalAlpha=a;tile(x,y);}}}ctx.globalAlpha=1;
 if(guide){let r=nearestGoal();if(r){let p=api.path(board,player,r);for(let i=1;i<p.length;i++){if(!save.explored.has(api.key(p[i].x,p[i].y)))continue;let[x,y]=point(p[i].x,p[i].y);ctx.globalAlpha=visibleAt(p[i].x,p[i].y)?1:.45;rect(x-1,y-1,3,3,'#fac978');}}}ctx.globalAlpha=1;
 let objects=board.decor.map(d=>({x:d.x,y:d.y,draw:()=>decor(d)}));objects.push(...board.resources.filter(r=>!save.collected.has(r.id)).map(r=>({x:r.x,y:r.y,draw:()=>crystal(r)})),{x:board.exit.x,y:board.exit.y,draw:exitTile},{x:vis.x,y:vis.y,draw:explorer,player:true});
 objects.sort((a,b)=>(a.x+a.y)-(b.x+b.y));for(const o of objects){let alpha=o.player?1:fogAlpha(o.x,o.y);if(alpha>.03){ctx.globalAlpha=alpha;o.draw();}}ctx.globalAlpha=1;
 // Diffuse warm fire, lantern and cool crystal pools across actual visible rock.
 ctx.save();lightClip();ctx.globalCompositeOperation='screen';for(const l of lights)glow(l.x,l.y,l.r,l.c);
 let[x,y]=point(vis.x,vis.y,13),fp=project(facing.x,facing.y),len=Math.hypot(fp.x,fp.y)||1,vx=fp.x/len,vy=fp.y/len;
 glow(x,y,42,'rgba(255,209,119,.26)');
 ctx.save();ctx.translate(x+vx*23,y+vy*23);ctx.rotate(Math.atan2(vy,vx));ctx.scale(1.65,.72);glow(0,0,51,'rgba(255,218,135,.32)');ctx.restore();ctx.restore();
 // Depth and soft shadow falloff outside the headlamp.
 const g=ctx.createRadialGradient(x,y,45,x,y,Math.max(logicalW,logicalH)*.64);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.62,'rgba(12,9,21,.08)');g.addColorStop(1,'rgba(8,6,17,.35)');ctx.fillStyle=g;ctx.fillRect(0,0,logicalW,logicalH);
}
function drawMini(){
 mctx.fillStyle='#100e1b';mctx.fillRect(0,0,mini.width,mini.height);const sx=mini.width/board.width,sy=mini.height/board.height;
 for(const k of board.floors){if(!guide&&!save.explored.has(k))continue;let[x,y]=k.split(',').map(Number);mctx.fillStyle=visible.has(k)?(board.track.has(k)?'#c2a078':'#a08ca4'):save.explored.has(k)?'#54465f':'#30293b';mctx.fillRect(x*sx,y*sy,sx-.2,sy-.2)}
 if(guide){let goal=nearestGoal();if(goal){mctx.fillStyle='#f3c17d';for(let p of api.path(board,player,goal))mctx.fillRect(p.x*sx+1,p.y*sy+1,sx-2,sy-2)}}
 for(const r of board.resources){if(!guide&&!save.explored.has(api.key(r.x,r.y)))continue;mctx.fillStyle=save.collected.has(r.id)?'#41796e':'#78f1f5';mctx.fillRect(r.x*sx-1,r.y*sy-1,sx+2,sy+2)}
 if(guide||save.explored.has(api.key(board.exit.x,board.exit.y))){mctx.fillStyle='#edc17a';mctx.fillRect(board.exit.x*sx-1,board.exit.y*sy-1,sx+2,sy+2);}mctx.fillStyle='#f59c65';mctx.fillRect(player.x*sx-1,player.y*sy-1,sx+2,sy+2);
}
function nearestGoal(){let rs=board.resources.filter(r=>!save.collected.has(r.id));if(!rs.length)return board.exit;return rs.map(r=>({r,len:api.path(board,player,r).length})).sort((a,b)=>a.len-b.len)[0].r;}
function resourceAt(p){return board.resources.find(r=>same(r,p)&&!save.collected.has(r.id));}
function resize(){const r=canvas.getBoundingClientRect();drawingScale=r.width<650?1.6:2;logicalW=Math.max(175,Math.round(r.width/drawingScale));logicalH=Math.max(130,Math.round(r.height/drawingScale));const dpr=Math.max(1,Math.min(2.5,window.devicePixelRatio||1));
 canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));
 ctx.setTransform(canvas.width/logicalW,0,0,canvas.height/logicalH,0,0);ctx.imageSmoothingEnabled=false;
}
new ResizeObserver(resize).observe(canvas);
function begin(nx,ny){if(move||active||!$('finish').hidden||!floor(nx,ny))return false;facing={x:nx-player.x,y:ny-player.y};move={from:{...player},to:{x:nx,y:ny},start:now};return true}
function direction(d){if(!Number.isInteger(d)||d<0||d>3)return;let v=directions[d];begin(player.x+v[0],player.y+v[1]);}
function arrived(){reveal();persist();status();let r=resourceAt(player);if(r){route=[];held.clear();openChallenge(r);return}
 if(same(player,board.exit)){route=[];held.clear();if(save.collected.size===3){save.completed=true;persist();showFinish();}else setNotice('The exit is here. Recover all three crystals before leaving.');}
}
function update(t){now=t;if(move){let f=clamp((t-move.start)/STEP,0,1);vis.x=move.from.x+(move.to.x-move.from.x)*f;vis.y=move.from.y+(move.to.y-move.from.y)*f;if(f>=1){player={...move.to};vis={...player};move=null;arrived();}}
 if(!move&&!active&&$('finish').hidden){if(held.size){route=[];direction([...held].at(-1))}else if(route.length){const n=route.shift();if(!begin(n.x,n.y))route=[];}}
 draw();requestAnimationFrame(update);}
function routeTo(x,y){if(active||!$('finish').hidden)return;const start=move?move.to:player,p=api.path(board,start,{x,y});if(p.length>1){route=p.slice(1);held.clear();}}
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;canvas.focus({preventScroll:true});let r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)*logicalW/r.width-logicalW/2+cam.x,v=(e.clientY-r.top)*logicalH/r.height-logicalH*.49+cam.y;let x=Math.round(u/TW+v/TH),y=Math.round(v/TH-u/TW);if(floor(x,y)&&save.explored.has(api.key(x,y)))routeTo(x,y);});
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
