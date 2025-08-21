// Service Worker for Japan Trip Planner PWA

// Define el nombre de la caché y los archivos a cachear
const CACHE_NAME = 'japan-trip-planner-v4';
const urlsToCache = [
    './', // Cachea el archivo HTML principal
    './index.html', // Alias para el archivo principal
    'https://cdn.tailwindcss.com',
    'https://unpkg.com/lucide@latest',
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
];

// Evento 'install': Se dispara cuando el Service Worker se instala.
// Aquí abrimos la caché y añadimos los archivos principales.
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Cache abierta');
                return cache.addAll(urlsToCache);
            })
    );
});

// Evento 'fetch': Se dispara cada vez que la aplicación solicita un recurso (una imagen, un script, etc.).
// El Service Worker intercepta esta petición.
self.addEventListener('fetch', event => {
    // No cacheamos las peticiones a la API del tiempo para tener siempre datos actualizados.
    if (event.request.url.includes('api.openweathermap.org')) {
        return fetch(event.request);
    }

    // Para todas las demás peticiones, intentamos servirlas desde la caché.
    // Si el recurso no está en la caché, hacemos una petición a la red.
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Si encontramos una respuesta en la caché, la devolvemos.
                if (response) {
                    return response;
                }
                // Si no, hacemos la petición a la red.
                return fetch(event.request);
            })
    );
});

// Evento 'activate': Se dispara cuando el Service Worker se activa.
// Aquí podemos limpiar cachés antiguas si hemos actualizado la versión.
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
