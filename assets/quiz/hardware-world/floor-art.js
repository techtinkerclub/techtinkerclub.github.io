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
 // Fine muted copper under solder mask, clearly darker than live paths.
 const t=ornament(board,x,y);ctx.lineCap='round';for(const seg of t.lines){const a=P(seg[0]),b=P(seg[1]);stroke(ctx,a,b,'#192b2f',2.8);stroke(ctx,a,b,'#75684d',1.1);}
 for(const v of t.vias){const p=P(v);circle(ctx,p,2.6,'#83724f');circle(ctx,p,1.1,'#13272b')}
 ctx.restore();
}
function paintHalf(ctx,half,P,tw,th,style,layer){
 const a=P(half.a),b=P(half.b);ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 if(layer==='outline'){stroke(ctx,a,b,'#091a21',5.4);ctx.restore();return;}
 // Dash phase follows the physical polyline measure, not every tile. Both
 // halves share one midpoint and one continuous phase; corners remain joined.
 if(style.dashed){ctx.lineCap='butt';ctx.setLineDash([4,3]);ctx.lineDashOffset=-half.phase*Math.hypot(tw/2,th/2);}
 stroke(ctx,a,b,style.color,style.width);ctx.restore();
}
return{project,trackHalf,routeHalf,routeIndex,ornament,paintTile,paintHalf};
});