const CACHE='asbatipro-shell-v22';
const BASE=self.registration.scope;
const ASSETS=[BASE,BASE+'index.html',BASE+'manifest.webmanifest',BASE+'asbatipro-icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('push',event=>{let data={};try{data=event.data?event.data.json():{};}catch(_){data={body:event.data?.text()||''};}const title=data.title||'AS BatiPro';const options={body:data.body||'Vous avez reçu une notification.',icon:BASE+'asbatipro-icon.svg',badge:BASE+'asbatipro-icon.svg',tag:data.tag||'asbatipro-'+Date.now(),data:{url:data.url||'./'},vibrate:[200,100,200],renotify:true};event.waitUntil(self.registration.showNotification(title,options));});
self.addEventListener('notificationclick',event=>{event.notification.close();const target=new URL(event.notification.data?.url||'./',self.registration.scope).href;event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{for(const client of list){if('focus'in client)return client.navigate(target).then(c=>c?.focus());}return clients.openWindow(target);}));});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 const requestUrl=new URL(e.request.url);
 const isPage=e.request.mode==='navigate'||requestUrl.pathname.endsWith('/index.html')||requestUrl.pathname===new URL(BASE).pathname;
 const isAppAsset=/\\.(js|css)$/.test(requestUrl.pathname);
 if(isPage||isAppAsset){
  e.respondWith(fetch(e.request,{cache:'no-store'}).then(response=>{
   if(response&&response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(e.request,copy));}
   return response;
  }).catch(()=>caches.match(e.request).then(cached=>cached||caches.match(BASE))));
  return;
 }
 e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).catch(()=>caches.match(BASE))));
});