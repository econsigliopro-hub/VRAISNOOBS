const ASSETS = ["./","index.html","styles.css","app.js","manifest.json","logo.png","favicon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open("noobs-fx-premium-v2").then(c=>c.addAll(ASSETS)))});
self.addEventListener("fetch",e=>{e.respondWith(caches.match(e.request).then(r=>r || fetch(e.request)))});