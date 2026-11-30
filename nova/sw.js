/* PetFocus (versao nova): deixa o app abrir mesmo sem internet.
   Sempre tenta a versao mais recente primeiro; sem internet, usa a ultima guardada no celular.
   So mexe nos caches que comecam com petfocus-nova: os da versao antiga ficam como estao. */
var CACHE = 'petfocus-nova-1';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k.indexOf('petfocus-nova') === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req, {cache:'no-cache'}).then(function(res){
    if(res && res.ok){ var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); }
    return res;
  }).catch(function(){
    return caches.open(CACHE).then(function(c){ return c.match(req).then(function(hit){ return hit || c.match('./index.html'); }); });
  }));
});