/* Kin Tea POS offline cache: open instantly from the copy saved on this device, download the newest version in the background,
   and tell the page when a newer version arrived (the page switches to it when the shop is idle). Works offline too. */
const C="kintea-v29";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add(new Request("./",{cache:"no-cache"}))).catch(()=>{}))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("kintea-")&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
/* tell the open page that a newer version is ready (the page that is still loading may need a moment to appear) */
async function tell(id){for(let k=0;k<40;k++){const c=id&&await self.clients.get(id);if(c){c.postMessage({t:"kt-upd"});return}
  if(!id||k===39){(await self.clients.matchAll({type:"window"})).forEach(x=>x.postMessage({t:"kt-upd"}));return}await new Promise(r=>setTimeout(r,500))}}
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(!(u.origin===location.origin||u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com"))return;
  const nav=r.mode==="navigate";
  e.respondWith((async()=>{
    const cache=await caches.open(C);
    const old=await cache.match(r,{ignoreSearch:true})||(nav?await cache.match("./"):undefined);
    const oldCopy=nav&&old?old.clone():null;
    const net=fetch(r,{cache:"no-cache"}).then(async res=>{
      if(res&&(res.ok||res.type==="opaque")){
        const changed=oldCopy?await Promise.all([oldCopy.text(),res.clone().text()]).then(([a,b])=>a!==b).catch(()=>false):false;
        await cache.put(r,res.clone()).catch(()=>{});
        if(nav){await cache.put("./",res.clone()).catch(()=>{});
          if(changed)await tell(e.resultingClientId)}
      }
      return res});
    if(old){e.waitUntil(net.catch(()=>{}));return old}
    try{return await net}catch(err){return Response.error()}
  })());
});
