// Breeze Panda: mreža prvo, a cijela stranica se sprema u keš pa radi i offline. Popis datoteka je u offline.json (pravi ga mkoffline.py).
var C="lhub-v2",D="lhub-data";
function precache(){return fetch("offline.json",{cache:"no-store"}).then(function(r){return r.json()}).then(function(j){
 return caches.open(D).then(function(c){return caches.match("__ver").then(function(m){return(m?m.text():Promise.resolve("")).then(function(old){
  if(old===j.v)return;
  var i=0,n=j.files.length;function next(){if(i>=n)return Promise.resolve();var f=j.files.slice(i,i+6);i+=6;return Promise.all(f.map(function(u){return fetch(u,{cache:"reload"}).then(function(r){if(r&&r.ok)return c.put(u,r)}).catch(function(){})})).then(next)}
  return next().then(function(){return c.put("__ver",new Response(j.v))})})})})}).catch(function(){})}
self.addEventListener("install",function(e){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==C&&n!==D}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}).then(precache))});
self.addEventListener("message",function(e){if(e.data==="precache")e.waitUntil(precache())});
self.addEventListener("fetch",function(e){
 var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url);if(u.origin!==location.origin)return;
 e.respondWith(fetch(r).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)})}return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(m){return m||(r.mode==="navigate"?caches.match("index.html"):undefined)||new Response("Offline",{status:503})})}))});
