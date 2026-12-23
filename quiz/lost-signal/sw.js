'use strict';
const PREFIX='ttc-lost-signal-', CACHE=PREFIX+'ff025467f42c';
const ASSETS=["./", "./index.html", "./game.js", "./art.json", "./manifest.webmanifest", "./icon.svg", "./icon-192.png", "./icon-512.png", "/assets/quiz/questions.json"], urls=new Set(ASSETS.map(s=>new URL(s,self.registration.scope).href));
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;const scope=self.registration.scope;
 if(r.mode==='navigate' && u.href.startsWith(scope)){event.respondWith(fetch(r).then(resp=>{if(!resp.ok)throw Error('network');return resp}).catch(()=>caches.match(new URL('./index.html',scope).href)));return}
 if(!urls.has(u.href))return;const bank=u.pathname==='/assets/quiz/questions.json';
 if(bank){event.respondWith(fetch(r).then(resp=>{if(!resp.ok)throw Error('bank');let copy=resp.clone();return caches.open(CACHE).then(c=>c.put(r,copy)).then(()=>resp)}).catch(()=>caches.match(r)));return}
 event.respondWith(caches.match(r).then(resp=>resp||fetch(r)));
});
