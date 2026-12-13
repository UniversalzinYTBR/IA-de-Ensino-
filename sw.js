const CACHE = "nex-v1";
const FILES = ["./", "./index.html", "./style.css", "./manifest.json", "./links.json",
  "./js/engine.js", "./js/knight.js", "./js/app.js", "./dados/gramatica.js", "./bank/Addlist.json",
  "./assets/icons/icon-192.png", "./assets/icons/icon-512.png", "./assets/icons/instagram.svg"].map(encodeURI);

// Guarda também as listas ativas do catálogo bank/Addlist.json (offline desde a primeira abertura)
async function precacheBank(cache) {
  try {
    const cat = await (await fetch("./bank/Addlist.json", { cache: "no-cache" })).json();
    const lists = (cat.listas || []).filter(l => l && l.arquivo && l.Active !== false && l.active !== false);
    await Promise.all(lists.map(l => cache.add(encodeURI("./" + l.arquivo)).catch(() => null)));
  } catch (e) { /* sem catálogo: usa o cache em tempo de execução */ }
}
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(async c => { await Promise.all(FILES.map(f => c.add(f).catch(() => null))); await precacheBank(c); }).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(self.location.origin)) return;
  const isLinks = req.url.includes("links.json") || req.url.includes("Addlist.json");
  if (isLinks) { // rede primeiro: edições no links.json aparecem; offline usa o cache
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; }).catch(() => caches.match(req)));
    return;
  }
  if (decodeURI(req.url).includes("/bank/linguagem/")) { // palavras: usa o cache e atualiza em segundo plano
    e.respondWith(caches.match(req).then(c => { const f = fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(k => k.put(req, cp)); return r; }).catch(() => c); return c || f; }));
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return res; }).catch(() => caches.match("./index.html"))));
});
