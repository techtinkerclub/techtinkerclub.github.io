((root,factory)=>{const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TTCAstronautFacing=api})(typeof globalThis==='object'?globalThis:this,()=>{'use strict';
// World cardinal movement projects to the four isometric screen diagonals.
// The atlas contains real rear views (backpack) and front views (visor).
const DEFAULT=2,DIRS=[[-1,0],[0,-1],[1,0],[0,1]],url='/assets/quiz/hardware-world/astronaut-directions.png?v=1';
const CUTS=[[197,36,457,571],[169,36,429,571],[189,35,460,581],[165,35,438,581]].map(([l,t,r,b],i)=>Object.freeze({x:(i%2)*627+l,y:Math.floor(i/2)*627+t,w:r-l,h:b-t}));
function restore(direction){return Number.isInteger(direction)&&direction>=0&&direction<4?direction:DEFAULT}
function afterStep(previous,from,to,accepted){if(!accepted)return restore(previous);const dx=to.x-from.x,dy=to.y-from.y,d=DIRS.findIndex(([x,y])=>x===dx&&y===dy);return d<0?restore(previous):d}
function draw(ctx,atlas,direction,x,y,h,maxw){if(!atlas.complete||atlas.naturalWidth!==1254||atlas.naturalHeight!==1254)return false;const p=CUTS[restore(direction)],height=Math.min(h,maxw/Math.max(...CUTS.map(c=>c.w/c.h))),width=p.w/p.h*height;ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(atlas,p.x,p.y,p.w,p.h,Math.round(x-width/2),Math.round(y-height),Math.round(width),Math.round(height));ctx.restore();return true}
return Object.freeze({DEFAULT,url,CUTS:Object.freeze(CUTS),restore,afterStep,draw});});
