/* Agenda Interna – Service Worker (cache v5) */

const STATIC_CACHE = "agenda-interna-static-v5"
const DYNAMIC_CACHE = "agenda-interna-dynamic-v5"

// Assets essenciais que DEVEM estar em cache
const STATIC_ASSETS = ["/", "/offline.html", "/manifest.json"]

self.addEventListener("install", (evt) => {
  console.log("🔧 SW: Instalando...")
  evt.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => {
        console.log("📦 SW: Fazendo cache dos assets críticos")
        return cache.addAll(STATIC_ASSETS)
      })
      .then(() => {
        console.log("✅ SW: Cache inicial completo")
        return self.skipWaiting()
      })
      .catch((error) => {
        console.error("❌ SW: Erro no cache inicial:", error)
      }),
  )
})

self.addEventListener("activate", (evt) => {
  console.log("🚀 SW: Ativando...")
  evt.waitUntil(
    caches
      .keys()
      .then((keys) => {
        const deletePromises = keys.map((key) => {
          if (key !== STATIC_CACHE && key !== DYNAMIC_CACHE) {
            console.log("🗑️ SW: Removendo cache antigo:", key)
            return caches.delete(key)
          }
        })
        return Promise.all(deletePromises)
      })
      .then(() => {
        console.log("✅ SW: Ativo e controlando todas as páginas")
        return self.clients.claim()
      }),
  )
})

self.addEventListener("fetch", (evt) => {
  const { request } = evt

  // Ignorar requisições não-HTTP
  if (!request.url.startsWith("http")) return

  const url = new URL(request.url)

  console.log("🌐 SW: Interceptando:", request.url)

  // ESTRATÉGIA PRINCIPAL: Documentos HTML
  if (request.destination === "document" || request.headers.get("accept")?.includes("text/html")) {
    evt.respondWith(
      // Tentar rede primeiro
      fetch(request)
        .then((response) => {
          console.log("✅ SW: Documento online:", request.url)
          // ✅ CORREÇÃO: Verificar se response pode ser clonado
          if (response.ok && response.status === 200) {
            const responseClone = response.clone()
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(request, responseClone)
            })
          }
          return response
        })
        .catch(() => {
          console.log("📱 SW: Documento offline, buscando cache...")
          // Se falhar, tentar cache
          return caches.match(request).then((cached) => {
            if (cached) {
              console.log("✅ SW: Documento do cache:", request.url)
              return cached
            }
            // Se não tem cache, mostrar página offline
            console.log("🔄 SW: Mostrando página offline")
            return caches.match("/offline.html")
          })
        }),
    )
    return
  }

  // ESTRATÉGIA API: Network-first com fallback
  if (url.pathname.startsWith("/api/")) {
    evt.respondWith(
      fetch(request)
        .then((response) => {
          console.log("✅ SW: API online:", request.url)
          // ✅ CORREÇÃO: Só clonar se necessário e possível
          if (response.ok && response.status === 200) {
            const responseClone = response.clone()
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(request, responseClone)
            })
          }
          return response
        })
        .catch(() => {
          console.log("📱 SW: API offline, buscando cache...")
          return caches.match(request).then((cached) => {
            if (cached) {
              console.log("✅ SW: API do cache:", request.url)
              return cached
            }
            // Fallback para APIs offline
            console.log("🔄 SW: API fallback offline")
            return new Response(
              JSON.stringify({
                events: [],
                offline: true,
                message: "Dados offline não disponíveis",
              }),
              {
                status: 200,
                headers: { "Content-Type": "application/json" },
              },
            )
          })
        }),
    )
    return
  }

  // ESTRATÉGIA GERAL: Cache-first para outros recursos
  evt.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        console.log("✅ SW: Recurso do cache:", request.url)
        return cached
      }

      console.log("🌐 SW: Buscando recurso online:", request.url)
      return fetch(request)
        .then((response) => {
          // ✅ CORREÇÃO: Só cachear se response for válido
          if (response.ok && response.status === 200) {
            const responseClone = response.clone()
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(request, responseClone)
            })
          }
          return response
        })
        .catch(() => {
          console.log("❌ SW: Recurso não disponível:", request.url)
          return new Response("Offline", { status: 503 })
        })
    }),
  )
})

// Mensagens do cliente
self.addEventListener("message", (evt) => {
  if (evt.data && evt.data.type === "SKIP_WAITING") {
    self.skipWaiting()
  }
})
