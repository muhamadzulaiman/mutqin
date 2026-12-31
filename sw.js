/* Mutqin: simpan app supaya boleh dibuka tanpa internet. Setiap versi ada simpanan sendiri dan tidak bercampur. */
var VERSI='2e3a965aa2',NAMA='mutqin-umum-'+VERSI,FAIL=["./", "manifest.webmanifest", "ikon-192.png", "m/cari-aa18cfe411.json", "m/mts-352e3bf273.json"];
// Halaman dan data disemak dengan cap sebelum disimpan. Fail rosak atau versi lain ditolak, dan app lama kekal digunakan
function capFail(f){if(f==='./')return VERSI;var m=/-([0-9a-f]{10})\.json$/.exec(f);return m?m[1]:''}
function ambil(f){
  return fetch(new Request(f,{cache:'reload'})).then(function(r){
    if(!r.ok)throw new Error(f);var c=capFail(f);if(!c)return r;
    return r.clone().arrayBuffer().then(function(b){return crypto.subtle.digest('SHA-256',b)}).then(function(h){
      if([].map.call(new Uint8Array(h).slice(0,5),function(x){return('0'+x.toString(16)).slice(-2)}).join('')!==c)throw new Error('cap '+f);return r;
    });
  });
}
self.addEventListener('install',function(e){e.waitUntil(caches.open(NAMA).then(function(c){return Promise.all(FAIL.map(function(f){return ambil(f).then(function(r){return c.put(f,r)})}))}))});
self.addEventListener('message',function(e){if(e.data==='guna')e.waitUntil(self.skipWaiting())});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf('mutqin-umum-')===0&&n!==NAMA}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  var dasar=new URL('./',location.href).href,f=e.request.mode==='navigate'?'./':u.href.split(/[?#]/)[0].replace(dasar,'');
  e.respondWith(caches.open(NAMA).then(function(c){return c.match(f,{ignoreSearch:true}).then(function(r){
    if(r)return r;if(FAIL.indexOf(f)<0)return fetch(e.request);
    return ambil(f).then(function(r){var s=r.clone();return c.put(f,s).then(function(){return r},function(){return r})},function(){return fetch(e.request)});   // simpanan pernah dipadam: isi semula
  })}));
});
