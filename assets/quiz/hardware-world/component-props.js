/* Original board-inspired sprites, mounted to enlarged PCB footprints.
 * Approximate artwork contact coordinates are not a device land-pattern or
 * physical micro:bit placement. Only the conceptual CPU gets the exposed die. */
((root,factory)=>{let api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else root.TTCComponentProps=api})(typeof globalThis==='object'?globalThis:this,root=>{'use strict';
const WIDTH=1261,HEIGHT=1247,URL='/assets/quiz/hardware-world/circuit-props.png?v=1';
const qFront=[[.12,.61],[.20,.67],[.27,.74],[.34,.80],[.41,.87],[.57,.90],[.65,.82],[.72,.74],[.79,.67],[.86,.60]];
const SPECS=Object.freeze({
 resistor:{cut:[59,84,308,261],height:17,width:23,anchor:[.525,.65],pins:[[.22,.84],[.83,.46]],land:[8,4.5],pad:[3.1,2]},
 mlcc:{cut:[481,82,282,262],height:18,width:23,anchor:[.525,.655],pins:[[.22,.84],[.83,.47]],land:[7.6,4.5],pad:[3,2]},
 diode:{cut:[883,83,327,261],height:19,width:26,anchor:[.515,.60],pins:[[.10,.86],[.93,.34]],land:[9,4.8],pad:[3,1.8]},
 transistor:{cut:[62,457,305,288],height:21,width:25,anchor:[.52,.60],pins:[[.27,.225],[.52,.90],[.90,.71]],land:[7,6],pad:[2.5,1.6]},
 qfn:{cut:[451,437,358,309],height:26,width:33,anchor:[.49,.55],pins:[...qFront,...qFront.map(([x,y])=>[.98-x,1.10-y])],land:[9.8,9.5],pad:[1.8,.83]},
 die:{cut:[866,446,362,299],height:26,width:33,anchor:[.5,.56],pins:[],land:[10,10],pad:[2,1.3],fixture:true},
 crystal:{cut:[63,889,310,251],height:20,width:27,anchor:[.49,.59],pins:[[.07,.61],[.365,.91],[.90,.56],[.63,.26]],land:[8,6],pad:[2.6,1.7]},
 testpad:{cut:[427,841,381,330],height:22,width:30,anchor:[.5,.56],pins:[],land:[9.2,8.4],pad:[2.1,1.2],fixture:true},
 inspection:{cut:[867,799,356,393],height:29,width:29,anchor:[.5,.90],pins:[],land:[10,10],pad:[2,1.3],fixture:true}
});
const atlas=typeof root.Image==='function'?new root.Image():null;if(atlas)atlas.src=URL;
const U=[.879,-.477],V=[.879,.477];
const add=(p,a,k)=>[p[0]+a[0]*k,p[1]+a[1]*k];
function poly(ctx,p,fill,stroke=null,w=.7){ctx.beginPath();ctx.moveTo(...p[0]);for(let i=1;i<p.length;i++)ctx.lineTo(...p[i]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function line(ctx,a,b,color,width){ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
function dot(ctx,p,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(p[0],p[1],r,r*.56,0,0,Math.PI*2);ctx.fill()}
function rectOnBoard(p,a,b,h,w){return [add(add(p,a,-h),b,-w),add(add(p,a,h),b,-w),add(add(p,a,h),b,w),add(add(p,a,-h),b,w)]}
function layout(id,x,y){const s=SPECS[id]||SPECS.testpad,[sx,sy,sw,sh]=s.cut,scale=Math.min(s.height/sh,s.width/sw),w=sw*scale,h=sh*scale,x0=x-w*s.anchor[0],y0=y-h*s.anchor[1];return {s,sx,sy,sw,sh,w,h,x0,y0,anchor:[x,y],contacts:s.pins.map(([px,py])=>[x0+w*px,y0+h*py])}}
function landGeometry(id,x,y){
 let l=layout(id,x,y),{s,anchor,contacts}=l,outline=rectOnBoard(anchor,U,V,s.land[0],s.land[1]),pads=[];
 for(const p of contacts){let d=[p[0]-x,p[1]-y],u=d[0]*U[0]+d[1]*U[1],v=d[0]*V[0]+d[1]*V[1],first=Math.abs(u)>=Math.abs(v),a=first?U:V,b=first?V:U,sgn=(first?u:v)>=0?1:-1,out=[a[0]*sgn,a[1]*sgn],c=add(p,out,s.pad[0]*.48),end=add(c,out,s.pad[0]),via=add(end,out,id==='qfn'?2.1:3.3);pads.push({contact:p,out,c,end,via,shape:rectOnBoard(c,a,b,s.pad[0],s.pad[1]),fillet:[add(p,out,.7),add(p,out,1.8)]})}
 return {...l,outline,pads};
}
function paintMount(ctx,id,x,y){
 const l=landGeometry(id,x,y),{s,pads,outline,anchor}=l;ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
 // Dark mask under the body and a close silkscreen courtyard, not a
 // loose item on top of a tile. Contact points and art share one anchor.
 poly(ctx,outline,'#162b2e','#66817d',.64);
 ctx.fillStyle='#07171a75';ctx.beginPath();ctx.ellipse(x,y,Math.min(l.w*.45,13),Math.min(l.h*.20,5.5),-.20,0,Math.PI*2);ctx.fill();
 for(const p of pads){line(ctx,p.end,p.via,'#544b36',2.0);line(ctx,p.end,p.via,'#8f744e',.95);dot(ctx,p.via,id==='qfn'?1.35:1.75,'#ae8c57');dot(ctx,p.via,id==='qfn'?.52:.68,'#20383a');}
 for(const p of pads){poly(ctx,p.shape,'#b69b64','#66573a',.55);line(ctx,p.fillet[0],p.fillet[1],'#dce2d9',1.1);}
 if(s.fixture){for(const v of outline){let p=[x+(v[0]-x)*.84,y+(v[1]-y)*.84]; // mounting lands remain ornamental
   dot(ctx,p,1.8,'#977c4b');dot(ctx,p,.65,'#263c3d');}}
 ctx.restore();return l;
}
function fallback(ctx,id,x,y){
 const light=id==='mlcc'?'#bcb18f':id==='crystal'?'#bac0ba':'#4a555b',color=id==='mlcc'?'#796f59':'#28343b',at=(a,b,z=0)=>[x+(a-b),y+(a+b)*.54-z];
 const box=(a,b,c,d,h,top,side)=>{poly(ctx,[at(a,d,h),at(c,d,h),at(c,d),at(a,d)],side);poly(ctx,[at(c,b,h),at(c,d,h),at(c,d),at(c,b)],'#263940');poly(ctx,[at(a,b,h),at(c,b,h),at(c,d,h),at(a,d,h)],top)};
 ctx.save();box(-7,-3,7,3,5,light,color);box(-7,-3,-4,3,5,'#a5aca4','#6d7a79');box(4,-3,7,3,5,'#a5aca4','#6d7a79');ctx.restore();
}
function draw(ctx,id,x,y){
 if(!atlas||!atlas.complete||atlas.naturalWidth!==WIDTH||atlas.naturalHeight!==HEIGHT){fallback(ctx,id,x,y);return false;}
 const l=layout(id,x,y);ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(atlas,l.sx,l.sy,l.sw,l.sh,l.x0,l.y0,l.w,l.h);ctx.restore();return true;
}
return{URL,WIDTH,HEIGHT,SPECS,layout,landGeometry,paintMount,draw};
});