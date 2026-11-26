/* PetFocus: deixa o app abrir mesmo sem internet.
   Sempre tenta a versão nova primeiro (assim as atualizações chegam a todos);
   sem internet, usa a última versão guardada no celular. */
var CACHE = 'petfocus-v2';   /* v2: sempre confere com o GitHub se tem versão nova (antes o celular guardava o app velho por até 10 min) */
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;   /* fontes do Google e o resto: direto da internet */
  e.respondWith(fetch(req, {cache:'no-cache'}).then(function(res){   /* no-cache: pergunta ao GitHub se mudou (rápido quando não mudou) */
    if(res && res.ok){ var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); }
    return res;
  }).catch(function(){
    return caches.match(req).then(function(hit){ return hit || caches.match('./index.html'); });
  }));
});
