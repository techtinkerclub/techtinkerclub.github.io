'use strict';
const assert=require('node:assert/strict');
const F=require('../assets/quiz/hardware-world/floor-art.js'),P=require('../assets/quiz/hardware-world/play-model.js'),C=require('../assets/quiz/hardware-world/processor-model.js');
const Props=require('../assets/quiz/hardware-world/component-props.js'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const img=fs.readFileSync(path.join(__dirname,'../assets/quiz/hardware-world/circuit-props.png'));assert.equal(crypto.createHash('sha1').update('blob '+img.length+'\0').update(img).digest('hex'),'89ad71a2aa7828a924822703c4fc38ef041d8b25');assert.equal(img.readUInt32BE(16),Props.WIDTH);assert.equal(img.readUInt32BE(20),Props.HEIGHT);for(const s of Object.values(Props.SPECS)){const [x,y,w,h]=s.cut;assert.ok(x>=0&&y>=0&&x+w<=Props.WIDTH&&y+h<=Props.HEIGHT)}
let checks=0,ornaments=0,tracks=0,corners=0,mounts=0,wallChecks=0,wallCorners=0;for(const [id,s] of Object.entries(Props.SPECS)){assert.ok(s.anchor.every(v=>v>=0&&v<=1));assert.ok(s.pins.every(p=>p.every(v=>v>=0&&v<=1)));const body=Props.layout(id,245.125,170.375),lands=Props.landGeometry(id,245.125,170.375);assert.deepEqual(lands.anchor,body.anchor);assert.equal(lands.pads.length,body.contacts.length);for(let i=0;i<body.contacts.length;i++)assert.deepEqual(lands.pads[i].contact,body.contacts[i]);}
for(const [label,A] of [['power',P],['processor',C]])for(let i=0;i<1000;i++){
 const b=A.generate('pcb-floor-'+i),viewport={w:737,h:503},wallMaps=[new Map(),new Map(),new Map()];
 F.routeIndex(b,A.DIRS); // index also validates adjacency.
 for(const l of b.links){for(let j=1;j<l.cells.length;j++){
  const p=l.cells[j-1],q=l.cells[j],dx=q.x-p.x,dy=q.y-p.y,d=A.DIRS.findIndex(v=>v[0]===dx&&v[1]===dy);
  const a=F.routeHalf(b,A.DIRS,p.x,p.y,d,l.id),z=F.routeHalf(b,A.DIRS,q.x,q.y,(d+2)%4,l.id);
  assert.deepEqual(a.a,[2*p.x,2*p.y]);assert.deepEqual(a.b,z.a);assert.deepEqual(z.b,[2*q.x,2*q.y]);assert.equal(z.phase-a.phase,.5);tracks++;
  for(const cam of [{x:0,y:0},{x:13.125,y:-.375},{x:-21.37,y:74.625}]){
   let aa=F.project(a.a,cam,viewport),ab=F.project(a.b,cam,viewport),za=F.project(z.a,cam,viewport),zz=F.project(z.b,cam,viewport);assert.deepEqual(ab,za);
   let cross=(ab[0]-aa[0])*(zz[1]-za[1])-(ab[1]-aa[1])*(zz[0]-za[0]);assert.ok(Math.abs(cross)<1e-8);checks+=2;
  }
  if(j<l.cells.length-1){let r=l.cells[j+1],next=A.DIRS.findIndex(v=>v[0]===r.x-q.x&&v[1]===r.y-q.y),h=F.routeHalf(b,A.DIRS,q.x,q.y,next,l.id);assert.deepEqual(z.b,h.a);assert.equal(h.phase-z.phase,.5);if(next!==d)corners++}
 }}
 for(const cell of b.floors){const [x,y]=cell.split(',').map(Number),o=F.ornament(b,x,y);for(const seg of o.lines)for(const v of seg){const dx=Math.abs(v[0]-2*x)===1?Math.sign(v[0]-2*x):0,dy=Math.abs(v[1]-2*y)===1?Math.sign(v[1]-2*y):0;if(!dx&&!dy)continue;
  assert.ok(b.floors.has(A.key(x+dx,y+dy)));const neighbor=F.ornament(b,x+dx,y+dy),joined=neighbor.lines.some(s=>s.some(p=>p[0]===v[0]&&p[1]===v[1]));assert.ok(joined,'ornament seam '+label+' '+cell);ornaments++;
 }}
 const forbidden=new Set([b.start,b.tool,b.probe,b.gate,b.exitGate,...b.stations,...(b.bot||[]),...(b.bots||[]).flatMap(s=>s.cells)].filter(Boolean).map(p=>A.key(p.x,p.y))),used=new Set(),banks=new Map(),visible=A.visibility(b,b.start,6);
 assert.ok(b.decor.filter(d=>visible.has(A.key(d.x,d.y))).length>=1);
 for(const d of b.decor){const k=A.key(d.x,d.y);assert.ok(b.floors.has(k)&&!b.track.has(k)&&!forbidden.has(k)&&!used.has(k));assert.ok(Props.SPECS[d.type]);used.add(k);banks.set(d.bank,(banks.get(d.bank)||0)+1);mounts++;if(label==='power')assert.notEqual(d.type,'die');if(d.type==='die'){let cpu=b.stations.find(s=>s.id==='target.cpu');assert.equal(Math.abs(d.x-cpu.x),3);assert.equal(Math.abs(d.y-cpu.y),3)}}
 if(label==='processor')assert.equal(b.decor.filter(d=>d.type==='die').length,1);for(let n of banks.values())assert.ok(n<=3);
 for(const cell of b.floors){const [x,y]=cell.split(',').map(Number);for(const e of A.tileGeometry(b,x,y).edges){const phases=[{x:0,y:0},{x:13.125,y:-.375},{x:-21.37,y:74.625}];for(let i=0;i<phases.length;i++){const Q=v=>F.project(v,phases[i],viewport),g=F.wallGeometry(e,Q),inward={west:[1,0],north:[0,1],east:[-1,0],south:[0,-1]}[e.side];assert.deepEqual(g.a,Q(e.a));assert.deepEqual(g.b,Q(e.b));assert.deepEqual(g.ai,Q([e.a[0]+inward[0]*.20,e.a[1]+inward[1]*.20]));assert.deepEqual(g.bi,Q([e.b[0]+inward[0]*.20,e.b[1]+inward[1]*.20]));assert.equal(g.p[0],g.a[0]);assert.equal(g.q[0],g.b[0]);assert.ok(Math.abs(g.p[1]-g.a[1]-(e.rear?-e.height:e.height))<1e-8);wallChecks+=7;if(e.rear)for(const [vertex,pos] of [[e.a,g.p],[e.b,g.q]]){let k=vertex.join(','), prior=wallMaps[i].get(k);if(prior){assert.deepEqual(prior,pos);wallCorners++}else wallMaps[i].set(k,pos)}}}}

}
console.log('PCB_FLOOR_GEOMETRY:',checks,'shared projected midpoint+collinearity checks across 2000 maps,',tracks,'paired real half-traces,',corners,'continuous route turns,',ornaments,'matching decorative boundaries; all component scenery on existing walkable cells.');
console.log('PCB_MOUNT_AND_WALL:',mounts,'grouped mounted components off all functional paths, exact matching artwork contact/land coordinates; ',wallChecks,'projected real-floor/wall base and footing checks,',wallCorners,'identical shared rear wall corners over 3 camera phases.');
