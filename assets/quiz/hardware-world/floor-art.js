/* Shared, decorative PCB-inspired floor renderer. Real architecture links are
 * drawn separately from invented ornamental traces. Positions are defined
 * on an exact doubled world lattice before the camera projection. */
((root,factory)=>{const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TTCFloorArt=api})(typeof globalThis==='object'?globalThis:this,()=>{'use strict';
const key=(x,y)=>x+','+y,mod=(x,n)=>((x%n)+n)%n;
const project=(v,cam,viewport,tw=46,th=25)=>[(v[0]-v[1])*tw/4-cam.x+viewport.w/2,(v[0]+v[1])*th/4-cam.y+viewport.h*.43];
const dirKey=(x,y,d)=>x+','+y+','+d;
function trackHalf(x,y,dx,dy){return {a:[2*x,2*y],b:[2*x+dx,2*y+dy]}}
const indexes=new WeakMap();
function routeIndex(board,dirs){if(indexes.has(board))return indexes.get(board);const table=new Map();const add=(x,y,d,id,v)=>{let k=dirKey(x,y,d);if(!table.has(k))table.set(k,new Map());table.get(k).set(id,v)};
 for(const l of board.links){for(let i=1;i<l.cells.length;i++){let p=l.cells[i-1],q=l.cells[i],dx=q.x-p.x,dy=q.y-p.y,d=dirs.findIndex(v=>v[0]===dx&&v[1]===dy);if(d<0)throw Error('Non-adjacent circuit route');const mid=[2*p.x+dx,2*p.y+dy];add(p.x,p.y,d,l.id,{a:[2*p.x,2*p.y],b:mid,phase:i-1});add(q.x,q.y,(d+2)%4,l.id,{a:mid,b:[2*q.x,2*q.y],phase:i-.5})}}
 indexes.set(board,table);return table;
}
function routeHalf(board,dirs,x,y,d,id){return routeIndex(board,dirs).get(dirKey(x,y,d))?.get(id)||{...trackHalf(x,y,...dirs[d]),phase:0}}
// Offset lattice lanes: straight runs span matching shared tile edges. At a
// boundary they terminate in a plated round via, never dangle across a wall.
// A row/column intersection is a decorative junction, not an electrical net.
const OFF=.62;
function ornament(board,x,y){
 const row=mod(y,4)===1,col=mod(x,5)===2,lines=[],vias=[],pad=[2*x-OFF,2*y+OFF],has=(a,b)=>board.floors.has(key(a,b));if(!row&&!col)return{lines,vias};
 const left=row&&has(x-1,y),right=row&&has(x+1,y),up=col&&has(x,y-1),down=col&&has(x,y+1);
 // Shared boundaries are exact, even after fractional camera motion.
 if(left)lines.push([[2*x-1,pad[1]],pad]);if(right)lines.push([pad,[2*x+1,pad[1]]]);
 if(up)lines.push([[pad[0],2*y-1],pad]);if(down)lines.push([pad,[pad[0],2*y+1]]);
 if((row&&(!left||!right))||(col&&(!up||!down))||(row&&col))vias.push(pad);
 return{lines,vias};
}
function stroke(ctx,a,b,color,width){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
function circle(ctx,p,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(p[0],p[1],r,r*.58,0,0,Math.PI*2);ctx.fill()}
function paintTile(ctx,board,x,y,geometry,P,hash){
 const vs=[geometry.top,geometry.right,geometry.bottom,geometry.left].map(P);
 ctx.save();ctx.lineJoin='miter';ctx.lineCap='butt';ctx.beginPath();ctx.moveTo(...vs[0]);for(let i=1;i<vs.length;i++)ctx.lineTo(...vs[i]);ctx.closePath();
 const light=['#243638','#27393a','#293b3c','#26383a'][hash%4];ctx.fillStyle=light;ctx.fill();ctx.strokeStyle='#12262b';ctx.lineWidth=.7;ctx.stroke();
 // Stable subtle matte grain; no randomized, disconnected line textures.
 for(let i=0;i<3;i++){const ox=((hash>>>(i*6))%13-6)*.10,oy=((hash>>>(i*5+9))%13-6)*.10,p=P([2*x+ox,2*y+oy]);ctx.fillStyle=i===1?'#34464a':'#263b3e';ctx.fillRect(Math.round(p[0]),Math.round(p[1]),1,1);}
 ctx.restore();
}
function paintOrnament(ctx,board,x,y,P,layer){
 const t=ornament(board,x,y);ctx.save();ctx.lineCap='round';
 if(layer==='via'){for(const v of t.vias){const p=P(v);circle(ctx,p,2.6,'#83724f');circle(ctx,p,1.1,'#13272b')}}
 else for(const seg of t.lines){const a=P(seg[0]),b=P(seg[1]);stroke(ctx,a,b,layer==='outline'?'#192b2f':'#75684d',layer==='outline'?2.8:1.1);}
 ctx.restore();
}
// Every wall face, bonded foot, substrate cutaway and corner uses exactly
// the same fractional projector as the neighboring floor polygon.
function wallGeometry(edge,P){
 const a=P(edge.a),b=P(edge.b),h=edge.height,inside={west:[1,0],north:[0,1],east:[-1,0],south:[0,-1]}[edge.side],inset=.20;
 const ai=P([edge.a[0]+inside[0]*inset,edge.a[1]+inside[1]*inset]),bi=P([edge.b[0]+inside[0]*inset,edge.b[1]+inside[1]*inset]);
 const sign=edge.rear?-1:1,p=[a[0],a[1]+sign*h],q=[b[0],b[1]+sign*h];return{a,b,ai,bi,p,q,h}
}
function polygon(ctx,vs,fill,strokeColor=null,width=.65){ctx.beginPath();ctx.moveTo(...vs[0]);for(let i=1;i<vs.length;i++)ctx.lineTo(...vs[i]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(strokeColor){ctx.strokeStyle=strokeColor;ctx.lineWidth=width;ctx.stroke()}}
function wallFace(ctx,edge,P){
 const {a,b,ai,bi,p,q,h}=wallGeometry(edge,P);ctx.save();ctx.lineCap='butt';ctx.lineJoin='miter';
 // Solder-mask bonded foot has actual inward floor area, not a suspended rail.
 polygon(ctx,[a,b,bi,ai],'#172927','#101e20',.6);
 stroke(ctx,ai,bi,'#625943',.65);
 if(!edge.rear){
  polygon(ctx,[a,b,q,p],'#162829','#081719',.6);
  // Exposed board stack at the cutaway edge: copper foil sandwiched in dark core.
  stroke(ctx,[a[0],a[1]+1.9],[b[0],b[1]+1.9],'#92784b',.75);
  stroke(ctx,[a[0],a[1]+4.0],[b[0],b[1]+4.0],'#47605b',.65);
  stroke(ctx,a,b,'#384a43',.9);ctx.restore();return;
 }
 // Upright matte PCB-like bulkhead. Continuous copper-clad top and base
 // rails are restrained; dark mask face and engraved silkscreen keep it
 // in the same world as the floor and actual components.
 polygon(ctx,[a,b,q,p],'#253c3b','#102525',.75);
 const at=(t,z)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-z];
 polygon(ctx,[at(.08,5),at(.92,5),at(.92,h-5),at(.08,h-5)],'#1d3332','#3a4f49',.65);
 stroke(ctx,at(0,2),at(1,2),'#88734d',1.3);
 stroke(ctx,at(0,5),at(1,5),'#43554a',.65);
 stroke(ctx,at(0,h-4),at(1,h-4),'#7d6b49',1.2);
 polygon(ctx,[p,q,[q[0],q[1]-2.4],[p[0],p[1]-2.4]],'#566052','#87774f',.5);
 stroke(ctx,[p[0],p[1]-2.4],[q[0],q[1]-2.4],'#a08a58',.65);
 // Small plated contacts and subtle face traces; these are scenery, not real nets.
 for(const t of [.22,.52,.78]){const bottom=at(t,7),top=at(t,h-9);stroke(ctx,bottom,top,'#5e5742',.9);for(const v of [bottom,top]){ctx.beginPath();ctx.ellipse(v[0],v[1],1.8,1.8,0,0,Math.PI*2);ctx.fillStyle='#978056';ctx.fill();ctx.beginPath();ctx.ellipse(v[0],v[1],.7,.7,0,0,Math.PI*2);ctx.fillStyle='#273b37';ctx.fill();}}
 stroke(ctx,at(.10,h-7),at(.31,h-7),'#9ba69a',.65);stroke(ctx,at(.69,7),at(.90,7),'#9ba69a',.65);
 // Base seam is the exact original boundary, including fractional camera phases.
 stroke(ctx,a,b,'#111f20',1.1);ctx.restore();
}
function wallCorner(ctx,vertex,h,P){
 const a=P(vertex),p=[a[0],a[1]-h];ctx.save();ctx.lineCap='butt';stroke(ctx,a,p,'#142625',2.1);stroke(ctx,[a[0],a[1]-2],[p[0],p[1]-2.4],'#85734d',.75);stroke(ctx,[p[0],p[1]-2.4],[p[0],p[1]+2.5],'#b29a63',1);ctx.restore();
}
function paintHalf(ctx,half,P,tw,th,style,layer){
 const a=P(half.a),b=P(half.b);ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 if(layer==='outline'){stroke(ctx,a,b,'#091a21',5.4);ctx.restore();return;}
 // Dash phase follows the physical polyline measure, not every tile. Both
 // halves share one midpoint and one continuous phase; corners remain joined.
 if(style.dashed){ctx.lineCap='butt';ctx.setLineDash([4,3]);ctx.lineDashOffset=-half.phase*Math.hypot(tw/2,th/2);}
 stroke(ctx,a,b,style.color,style.width);ctx.restore();
}
return{project,trackHalf,routeHalf,routeIndex,ornament,paintTile,paintOrnament,wallGeometry,wallFace,wallCorner,paintHalf};
});