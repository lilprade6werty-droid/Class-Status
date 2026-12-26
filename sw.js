/* Stamp Points admin: lets admin.html open without signal. Upload this file next to admin.html. */
var CACHE='stamp-admin-v75';
var FONTS=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
var LIBS=[
 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js',
 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js',
 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js'
];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(LIBS.map(function(u){
      return fetch(u).then(function(r){if(r.ok)return c.put(u,r);}).catch(function(){});
    })).then(function(){
      return fetch('admin.html',{cache:'reload'}).then(function(r){if(r.ok)return c.put('admin.html',r);}).catch(function(){});
    });
  }).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  var req=e.request; if(req.method!=='GET')return;
  var url=new URL(req.url);
  if(FONTS.test(req.url)){
    e.respondWith(caches.match(req.url).then(function(hit){
      return hit||fetch(req).then(function(r){var cp=r.clone(); caches.open(CACHE).then(function(c){c.put(req.url,cp);}); return r;}).catch(function(){return hit||Response.error();});
    }));
    return;
  }
  if(LIBS.indexOf(req.url)>=0){
    e.respondWith(caches.match(req.url).then(function(hit){
      return hit||fetch(req).then(function(r){var cp=r.clone(); caches.open(CACHE).then(function(c){c.put(req.url,cp);}); return r;});
    }));
    return;
  }
  if(url.origin===self.location.origin&&/\/admin\.html$/.test(url.pathname)){
    e.respondWith(new Promise(function(resolve){
      var done=false;
      /* always ask the site for the current file (not the browser's own 10-minute copy); on slow data, open the saved copy after 5 seconds
         while the new one keeps downloading in the background for next time */
      var timer=setTimeout(function(){caches.match('admin.html').then(function(hit){if(hit&&!done){done=true;resolve(hit);}});},5000);
      fetch(req.url,{cache:'no-cache',credentials:'same-origin'}).then(function(r){
        if(r.ok){var cp=r.clone(); caches.open(CACHE).then(function(c){c.put('admin.html',cp);});}
        if(!done){done=true; clearTimeout(timer); resolve(r);}
      }).catch(function(){
        clearTimeout(timer);
        caches.match('admin.html').then(function(hit){if(!done){done=true; resolve(hit||Response.error());}});
      });
    }));
  }
});
