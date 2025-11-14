const CACHE_NAME = 'cache-v10';
const urlsToCache = [
  '/', 
  '/index.html',
  //'/dashboard', 
  '/vite.svg',
  //'/styles/LoginPage.css',
  //'/styles/EventListPage.css',
  '/icons/img.png',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

self.addEventListener('fetch', (event) => {
  // Ignorar peticiones de la API para simplificar (la API se maneja en eventService.js)
  if (event.request.url.includes('https://unidos-api-1.onrender.com/')) {
    return;
  }
  
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // 1. Devuelve el recurso si está en caché
        if (response) {
          return response;
        }

        // 2. Si no está en caché, clona la petición para poder usarla dos veces (fetch y caché)
        const fetchRequest = event.request.clone(); 
        
        // 3. Intenta ir a la red
        return fetch(fetchRequest)
          .then((networkResponse) => {
            
            // 4. Chequeos de la respuesta de red (ej. si es 200 y es GET)
            if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
              return networkResponse;
            }
            
            // 5. CLONAR la respuesta de red (necesario para que el caché pueda leerla)
            const responseToCache = networkResponse.clone();
            
            // 6. GUARDAR DINÁMICAMENTE la respuesta exitosa (Ej: el bundle JS)
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return networkResponse; // Devolver la respuesta de red al navegador
          })
          .catch(() => {
            // 7. Si la red falla (Offline)
            if (event.request.mode === 'navigate') {
              return caches.match('/index.html');
            }
            // Devolver un 404 simulado para evitar el TypeError
            return new Response(null, { status: 404, statusText: 'Resource Not Found (Offline)' });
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
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});