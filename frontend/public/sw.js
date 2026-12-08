// Privacy-first worker: no runtime caching of API responses, HTML, photos or messages.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.mode!=="navigate"||request.method!=="GET")return;
 const url=new URL(request.url),scope=new URL(self.registration.scope);
 if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname)||url.pathname.startsWith(scope.pathname+"api/")||url.pathname.startsWith("/backend/"))return;
 event.respondWith(fetch(request,{cache:"no-store"}).catch(()=>new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LastLink · Offline</title><body style="background:#110d18;color:white;font:16px system-ui;padding:32px;text-align:center"><h1>LastLink is offline</h1><p>Reconnect to the internet and reload to access your account.</p></body></html>',{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}})));
});
