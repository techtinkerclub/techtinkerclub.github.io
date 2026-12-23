/* Original isometric, board-inspired scenery. Decorative components never
 * establish real V2.21 placement or connectivity; bare die is used only in
 * the conceptual CPU interior. Pixel crops verified against source alpha. */
((root,factory)=>{let api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else root.TTCComponentProps=api})(typeof globalThis==='object'?globalThis:this,root=>{'use strict';
const WIDTH=1261,HEIGHT=1247,URL='/assets/quiz/hardware-world/circuit-props.png?v=1';
const SPECS=Object.freeze({
 resistor:{cut:[59,84,308,261],height:28,width:40,anchor:.86},
 mlcc:{cut:[481,82,282,262],height:30,width:37,anchor:.86},
 diode:{cut:[883,83,327,261],height:30,width:40,anchor:.86},
 transistor:{cut:[62,457,305,288],height:31,width:37,anchor:.86},
 qfn:{cut:[451,437,358,309],height:34,width:42,anchor:.80},
 die:{cut:[866,446,362,299],height:36,width:43,anchor:.80},
 crystal:{cut:[63,889,310,251],height:31,width:38,anchor:.85},
 testpad:{cut:[427,841,381,330],height:32,width:43,anchor:.77},
 inspection:{cut:[867,799,356,393],height:42,width:42,anchor:.90}
});
const atlas=typeof root.Image==='function'?new root.Image():null;if(atlas)atlas.src=URL;
// While artwork loads, draw a small recognisable packaged part with solder
// lands rather than a featureless cube or a lamp pole.
function fallback(ctx,id,x,y){
 const light=id==='mlcc'?'#bcb18f':id==='crystal'?'#bac0ba':'#4a555b',color=id==='mlcc'?'#796f59':'#28343b';
 const poly=(p,c)=>{ctx.beginPath();ctx.moveTo(...p[0]);for(let i=1;i<p.length;i++)ctx.lineTo(...p[i]);ctx.closePath();ctx.fillStyle=c;ctx.fill()};
 const at=(a,b,z=0)=>[x+(a-b),y+(a+b)*.54-z],box=(a,b,c,d,h,top,side)=>{poly([at(a,d,h),at(c,d,h),at(c,d),at(a,d)],side);poly([at(c,b,h),at(c,d,h),at(c,d),at(c,b)],'#263940');poly([at(a,b,h),at(c,b,h),at(c,d,h),at(a,d,h)],top)};
 ctx.save();box(-13,-6,13,6,1,'#8a7956','#584e39');box(-10,-5,10,5,8,light,color);box(-10,-5,-6,5,8,'#a5aca4','#6d7a79');box(6,-5,10,5,8,'#a5aca4','#6d7a79');if(id==='diode')box(2,-5,4,5,8,'#b8c4b9','#768b85');ctx.restore();
}
function draw(ctx,id,x,y){
 const s=SPECS[id]||SPECS.inspection;
 if(!atlas||!atlas.complete||atlas.naturalWidth!==WIDTH||atlas.naturalHeight!==HEIGHT){fallback(ctx,id,x,y);return false;}
 const [sx,sy,sw,sh]=s.cut,scale=Math.min(s.height/sh,s.width/sw),w=sw*scale,h=sh*scale;
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(atlas,sx,sy,sw,sh,Math.round(x-w/2),Math.round(y-h*s.anchor),Math.round(w),Math.round(h));ctx.restore();return true;
}
return{URL,WIDTH,HEIGHT,SPECS,draw};
});