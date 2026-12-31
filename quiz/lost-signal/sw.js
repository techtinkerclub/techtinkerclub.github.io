'use strict';
const PREFIX='ttc-lost-signal-', CACHE=PREFIX+'379c660de1ef';
const ASSETS=["./", "./index.html", "./repair-engines-84448abcc269.js", "./maths-arithmetic-0ac439752e3f.js", "./game-379c660de1ef.js", "./art-72756492e0df.json", "./dungeon-art-6360982f59fe.json","./makecode-visuals-55d59aa71fac.json", "./processor-art-f186179a68b8.json", "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./icon-512.png", "/assets/quiz/questions.json"], urls=new Set(ASSETS.map(s=>new URL(s,self.registration.scope).href));
const absolute=p=>new URL(p,self.registration.scope).href;
const currentMatch=async r=>(await caches.open(CACHE)).match(r);
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(p=>new Request(absolute(p),{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;const scope=self.registration.scope;
 if(r.mode==='navigate' && u.href.startsWith(scope)){event.respondWith(fetch(r,{cache:'no-cache'}).then(resp=>{if(!resp.ok)throw Error('network');return resp}).catch(()=>currentMatch(absolute('./index.html'))));return}
 if(!urls.has(u.href))return;
 if(u.pathname==='/assets/quiz/questions.json'){event.respondWith(fetch(r,{cache:'no-cache'}).then(resp=>{if(!resp.ok)throw Error('bank');let copy=resp.clone();return caches.open(CACHE).then(c=>c.put(r,copy)).then(()=>resp)}).catch(()=>currentMatch(r)));return}
 event.respondWith(currentMatch(r).then(resp=>resp||fetch(r)));
});
