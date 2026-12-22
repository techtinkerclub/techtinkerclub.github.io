'use strict';
const assert=require('node:assert/strict'),F=require('../assets/quiz/hardware-world/astronaut-facing.js');
const directions=[[-1,0],[0,-1],[1,0],[0,1]];
for(let i=0;i<4;i++){const [x,y]=directions[i];assert.equal(F.afterStep((i+1)%4,{x:4,y:4},{x:4+x,y:4+y},true),i);assert.equal(F.afterStep((i+1)%4,{x:4,y:4},{x:4+x,y:4+y},false),(i+1)%4)}
assert.equal(F.afterStep(1,{x:2,y:2},{x:2,y:2},true),1);assert.equal(F.afterStep(3,{x:2,y:2},{x:3,y:3},true),3);for(let v of [null,undefined,4,-1,'2',NaN])assert.equal(F.restore(v),F.DEFAULT);
async function checkFacing(browser,origin,game,A,width,height,touch){
 const route=game==='power'?'play':'processor',store='ttc-hardware-'+(game==='power'?'power':'processor')+'-adventure-v1',seed='facing-'+game+'-'+width,board=A.generate(seed),allowed=A.walkBoard(board,false);
 const avoid=new Set([...board.stations,board.gate,board.tool,...(board.probe?[board.probe]:[])].filter(Boolean).map(p=>A.key(p.x,p.y)));
 const reachable=A.reachable(allowed),safe=(x,y)=>reachable.has(A.key(x,y))&&!avoid.has(A.key(x,y));
 const center=[...allowed.floors].map(k=>k.split(',').map(Number)).find(([x,y])=>safe(x,y)&&directions.every(([dx,dy])=>safe(x+dx,y+dy)));assert.ok(center);
 const boundary=[...allowed.floors].map(k=>k.split(',').map(Number)).find(([x,y])=>safe(x,y)&&directions.some(([dx,dy])=>!allowed.floors.has(A.key(x+dx,y+dy))));assert.ok(boundary);
 const page=await browser.newPage({viewport:{width,height},hasTouch:touch,deviceScaleFactor:touch?2:1});
 try{await page.emulateMedia({reducedMotion:'reduce'});await page.addInitScript(()=>{const old=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(image?.src?.includes('/astronaut-directions.png'))window.__facingDraw=args.slice(0,4);return old.call(this,image,...args)}});
 await page.goto(origin+'/quiz/hardware-world/'+route+'/?seed='+seed,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(store=>!!localStorage.getItem(store),store);
 const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),store);
 const waitSaved=async(x,y,h)=>page.waitForFunction(({store,x,y,h})=>{const p=JSON.parse(localStorage.getItem(store));return p&&p.x===x&&p.y===y&&p.heading===h},{store,x,y,h});
 const install=async([x,y],h)=>{let value={version:game==='power'?1:2,seed,x,y,history:[],explored:[],guide:true,calm:true};if(h!==undefined)value.heading=h;await page.evaluate(({store,value})=>localStorage.setItem(store,JSON.stringify(value)),{store,value});await page.reload({waitUntil:'domcontentloaded'});await waitSaved(x,y,h===undefined?F.DEFAULT:h);};
 const move=async(d,x,y)=>{if(touch)await page.locator('.dpad button[data-dir="'+d+'"]').tap();else{await page.locator('#scene').focus();await page.keyboard.press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][d])}await waitSaved(x,y,d);};
 const expectFrame=async(d)=>{const r=F.CUTS[d],expected=[r.x,r.y,r.w,r.h];await page.waitForFunction(expected=>window.__facingDraw&&expected.every((n,i)=>n===window.__facingDraw[i]),expected);};
 await install(center);await expectFrame(F.DEFAULT);
 for(let d=0;d<4;d++){const [dx,dy]=directions[d],x=center[0]+dx,y=center[1]+dy;await move(d,x,y);await expectFrame(d);await page.screenshot({path:'hardware-facing-'+game+'-'+width+'-'+['NW','NE','SE','SW'][d]+'.png'});await page.waitForTimeout(160);assert.equal((await read()).heading,d);await expectFrame(d);await move((d+2)%4,...center)}
 // Tap-to-walk projects a neighbouring floor tile from the camera-centred position.
 await install(center,3);let r=await page.locator('#scene').boundingBox(),scale=r.width<650?1.38:2.15,lw=Math.max(200,Math.round(r.width/scale)),lh=Math.max(160,Math.round(r.height/scale)),tx=r.x+r.width/2+23*r.width/lw,ty=r.y+r.height*.43+12.5*r.height/lh;if(touch)await page.touchscreen.tap(tx,ty);else await page.mouse.click(tx,ty);await waitSaved(center[0]+1,center[1],2);await expectFrame(2);
 const bd=directions.findIndex(([dx,dy])=>!allowed.floors.has(A.key(boundary[0]+dx,boundary[1]+dy))),last=(bd+1)%4;await install(boundary,last);await expectFrame(last);if(touch)await page.locator('.dpad button[data-dir="'+bd+'"]').tap();else{await page.locator('#scene').focus();await page.keyboard.press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][bd])}await page.waitForTimeout(220);let blocked=await read();assert.deepEqual([blocked.x,blocked.y,blocked.heading],[...boundary,last]);await expectFrame(last);await page.reload({waitUntil:'domcontentloaded'});await waitSaved(...boundary,last);await expectFrame(last);
 console.log('ASTRONAUT_FACING:',game,width,height,'four genuine atlas views, idle, collision rejection, legacy default and reload; input',touch?'touch':'keyboard');
 }finally{await page.close()}
}
module.exports=checkFacing;
