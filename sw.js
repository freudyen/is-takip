/* İş Takip servis çalışanı: yüklenebilirlik, çevrimdışı kopya, bildirim düğmeleri.
   Önce ağdan alır (güncellemeler hemen gelsin), ağ yoksa son kopyayı gösterir. */
var CACHE = 'is-takip-shell-v2';
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k.indexOf('is-takip-shell') === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(function(res){
      if(res.ok){ var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); }
      return res;
    }).catch(function(){ return caches.match(req).then(function(r){ return r || caches.match('./'); }); })
  );
});
self.addEventListener('notificationclick', function(e){
  var act = e.action, id = (e.notification.data || {}).id;
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type:'window', includeUncontrolled:true }).then(function(list){
    if(list.length){
      if(act && id){ list[0].postMessage({ act:act, id:id }); return; }
      return list[0].focus();
    }
    return self.clients.openWindow(act && id ? './#act=' + act + '&id=' + id : './');
  }));
});
