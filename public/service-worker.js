const CACHE_NAME = 'uni2-pwa-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/img.png',
  // Rutas de tu app para cachear
  '/dashboard',
  '/events', 
  '/create-event',
  '/login'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('📦 Cache abierto:', CACHE_NAME);
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', (event) => {
  // NO cachear llamadas a la API - siempre ir a internet
  if (event.request.url.includes('https://uni-2-api.onrender.com/api/')) {
    return;
  }
  
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          console.log('📂 Sirviendo desde cache:', event.request.url);
          return response;
        }

        const fetchRequest = event.request.clone(); 
        
        return fetch(fetchRequest)
          .then((networkResponse) => {
            
            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
              return networkResponse;
            }
            
            const responseToCache = networkResponse.clone();
            
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
                console.log('💾 Guardado en cache:', event.request.url);
              });

            return networkResponse; 
          })
          .catch(() => {
            // Si es navegación, devolver index.html
            if (event.request.mode === 'navigate') {
              return caches.match('/index.html');
            }
            
            // Si es imagen, devolver icono por defecto
            if (event.request.destination === 'image') {
              return caches.match('/icons/img.png');
            }
            
            // Para otros recursos, mensaje offline
            return new Response(
              '<h3>Modo Offline</h3><p>No hay conexión a internet.</p>',
              { headers: { 'Content-Type': 'text/html' } }
            );
          });
      })
  );
});

self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('🧹 Eliminando cache viejo:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Manejar mensajes (para actualizaciones)
self.addEventListener('message', (event) => {
  if (event.data && event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});