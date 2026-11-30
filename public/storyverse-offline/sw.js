const CACHE="sv-book-library-shell-v2";
const SHELL="/storyverse-offline/index.html";
const ENTRY="/storyverse-offline";
self.addEventListener("install",event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);const response=await fetch(SHELL,{cache:"reload"});if(!response.ok||!response.headers.get("content-type")?.includes("text/html"))throw Error("Offline shell unavailable");await cache.put(SHELL,response);await self.skipWaiting();})()));
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
self.addEventListener("fetch",event=>{
 const u=new URL(event.request.url);
 if(event.request.method!=="GET"||u.origin!==self.location.origin)return;
 if(event.request.mode==="navigate"&&[ENTRY,ENTRY+"/",SHELL].includes(u.pathname)){
  event.respondWith((async()=>{try{const response=await fetch(event.request);if(response.ok)return response;}catch{}const cache=await caches.open(CACHE);return (await cache.match(SHELL))||Response.error();})());
 }
});
self.addEventListener("message",event=>{if(event.data?.type!=="SV_CHECK_SHELL")return;event.waitUntil((async()=>{const cache=await caches.open(CACHE);event.ports[0]?.postMessage({ready:!!(await cache.match(SHELL))});})());});
