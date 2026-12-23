"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../primary-curriculum");
const read=(p)=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const index=read("data/index.json");
let draftCount=0,oldCount=0,childCount=0,reviewCount=0;
for(const s of index){
  const d=read("data/"+s.id+".json");
  assert.equal(d.draft.length,s.rows,s.id);
  assert.equal(d.old.length,s.oldRows,s.id);
  assert.equal(d.draft.filter(r=>r.review).length,s.reviewed,s.id);
  draftCount+=d.draft.length;oldCount+=d.old.length;childCount+=d.draft.reduce((a,r)=>a+r.kids.length,0);
  reviewCount+=s.reviewed;
}
assert.equal(draftCount,1035);assert.equal(oldCount,657);assert.equal(childCount,769);
assert.ok(reviewCount>=84 && reviewCount<=draftCount);
const pe=read("data/physical-education.json");
assert.equal(pe.draft.length,29);assert.equal(pe.draft.reduce((a,r)=>a+r.kids.length,0),6);
assert.equal(new Set(pe.old.map(r=>r.id)).size,12);assert.equal(pe.old.length,15);
for(const [rows,target] of [[pe.draft,pe.old],[pe.old,pe.draft]]) {
  const ids=new Set(target.map(r=>r.id));
  for(const r of rows){
    assert.ok(r.review && r.review.type && r.review.notes && r.review.readiness,r.id);
    assert.ok(r.review.refs.every(id=>ids.has(id)),r.id);
    assert.ok(r.review.authority.some(a=>a.url.startsWith("https://www.gov.uk/")),r.id);
    assert.ok(r.review.authority.some(a=>a.url.startsWith("https://nationalcurriculum.uk/")),r.id);
  }
}
assert.equal(pe.old.filter(r=>r.scope==="KS1 or KS2").length,6);
assert.ok(pe.old.filter(r=>r.id.includes("range-strokes")).every(r=>r.review.type==="Moved to proposed guidance"));
const server=http.createServer((req,res)=>{
  const name=decodeURIComponent(req.url.split("?")[0]).replace(/^\/+|\/+$/g,"")||"index.html";
  const f=path.resolve(root,name);
  if(!f.startsWith(root+path.sep)){res.writeHead(404);return res.end();}
  try{res.setHeader("Content-Type",{".js":"text/javascript",".json":"application/json",".css":"text/css",".html":"text/html"}[path.extname(f)]||"application/octet-stream");res.end(fs.readFileSync(f));}
  catch{res.writeHead(404);res.end();}
});
async function main(){
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1440,390]){
      const page=await browser.newPage({viewport:{width,height:900},acceptDownloads:true});
      const failures=[];page.on("pageerror",e=>failures.push(e.message));
      await page.goto("http://127.0.0.1:"+server.address().port+"/");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("41 of 41"));
      await page.selectOption("#subject","physical-education");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("29 of 29")&&document.querySelector("#count").textContent.includes("29 with reviewed"));
      assert.match(await page.locator("#records").innerText(),/Readiness prompt/);
      await page.selectOption("#stage","1");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("13 of 29"));
      await page.selectOption("#stage","2");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("16 of 29"));
      await page.selectOption("#review","unreviewed");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("0 of 29"));
      await page.selectOption("#review","reviewed");
      await page.selectOption("#stage","");
      await page.selectOption("#view","old");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("15 of 15")&&document.querySelector("#count").textContent.includes("15 with reviewed"));
      assert.match(await page.locator("#records").innerText(),/Moved to proposed guidance/);
      assert.match(await page.locator("#records").innerText(),/KS1 or KS2/);
      assert.match(await page.locator("#records").innerText(),/Draft reference, KS2/);
      await page.locator("#query").fill("range-strokes");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("2 of 15"));
      assert.equal(await page.locator("#records tbody tr").count(),2);
      const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#export").click()]);
      const csv=fs.readFileSync(await download.path(),"utf8");
      assert.match(csv,/"draft_reference_ids"/);assert.match(csv,/"readiness_prompt"/);assert.match(csv,/Moved to proposed guidance/);
      await page.locator("#query").fill("");
      await page.selectOption("#review","");
      await page.selectOption("#subject","mathematics");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("235 of 235"));
      assert.match(await page.locator("#records tbody").innerText(),/Awaiting review/);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,"page width "+width);
      assert.deepEqual(failures,[]);
      await page.close();
    }
  }finally{await browser.close();}
  console.log("PASS primary curriculum: "+draftCount+" draft, "+childCount+" child, "+oldCount+" current, "+reviewCount+" reviewed; PE both directions, stages, reviewed filters, CSV, desktop and phone.");
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
