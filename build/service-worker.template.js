// GERADO NO BUILD (build/gen-assets.mjs) a partir de build/service-worker.template.js — não edite dist/service-worker.js.
// A versão do cache muda sozinha a cada build com conteúdo diferente (hash dos recursos).
const CACHE_VERSION = __CACHE_VERSION__;
const PACK_CACHE_ESS = "forja-pack-essential";
const PACK_CACHE_CMP = "forja-pack-complete";
const VIDEO_CACHE = "forja-de-linhagens-videos-v1";
const KEEP_CACHES = new Set([CACHE_VERSION, PACK_CACHE_ESS, PACK_CACHE_CMP, VIDEO_CACHE]);

const CORE_ASSETS = __CORE_ASSETS__;


self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => !KEEP_CACHES.has(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function matchFromPacks(req) {
  for (const name of [PACK_CACHE_ESS, PACK_CACHE_CMP, VIDEO_CACHE, CACHE_VERSION]) {
    const c = await caches.open(name);
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
  }
  return null;
}

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Nunca cachear chamadas externas (Firebase Auth/Firestore/Analytics/Google) nem rotas de auth
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/__/auth/") || url.pathname.startsWith("/__/firebase/")) return;

  // asset-manifest.json: sempre tenta rede primeiro para detectar atualizacoes de hash; fallback cache
  if (url.pathname.endsWith("/asset-manifest.json")) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(PACK_CACHE_ESS).then(c => c.put("./asset-manifest.json", copy));
          }
          return res;
        })
        .catch(() => matchFromPacks(req))
    );
    return;
  }

  // Listas de arquivos geradas no build (img/ui/manifest.js, img/anim/manifest.js): nome fixo, sem hash.
  // Rede primeiro (sem cache HTTP); senão o pacote baixado guarda a lista velha e imagem nova nunca aparece.
  if (url.pathname.endsWith("/manifest.js")) {
    event.respondWith(
      fetch(req, { cache: "no-cache" })
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then(c => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.open(CACHE_VERSION).then(c => c.match(req, { ignoreSearch: true })).then(hit => hit || matchFromPacks(req)))
    );
    return;
  }

  // Videos (intro e Deuses) e Musicas (.m4a): cache-first nos pacotes se baixado,
  // senao carrega sob demanda (streaming) da rede sem bloquear
  if (url.pathname.includes("/videos/") || url.pathname.includes("/video/") || url.pathname.includes("/music/")) {
    event.respondWith(
      matchFromPacks(req).then(hit => hit || fetch(req))
    );
    return;
  }

  // Navegacao / index.html / manifest: rede primeiro (atualiza cache), fallback para cache offline.
  // Os scripts e o CSS ficam em assets/ com hash no nome: caem na regra cache-first abaixo (nunca ficam velhos).
  if (req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("/index.html") || url.pathname.endsWith("/manifest.webmanifest")) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then(c => c.put(req, copy));
          }
          return res;
        })
        .catch(() => matchFromPacks(req).then(hit => hit || caches.match("./index.html")))
    );
    return;
  }

  // Demais recursos (img, fx, fundos, sfx): cache-first nos pacotes baixados, com fallback para rede
  event.respondWith(
    matchFromPacks(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE_VERSION).then(c => c.put(req, copy));
      }
      return res;
    }))
  );
});