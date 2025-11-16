// ========== SERVICE WORKER - MODO OFFLINE ==========
// Permite funcionamento completo sem conexão com internet

const CACHE_NAME = 'ematech-v2-dev'; // ALTERADO para forçar atualização
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './styles.css'
    // REMOVIDO: script.js, db.js, sync.js (não cachear durante debug)
];

// Instalação do Service Worker
self.addEventListener('install', (event) => {
    console.log('[Service Worker] Instalando...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[Service Worker] Cacheando recursos');
                return cache.addAll(ASSETS_TO_CACHE);
            })
            .then(() => {
                console.log('[Service Worker] Instalação completa');
                return self.skipWaiting(); // Ativar imediatamente
            })
            .catch((error) => {
                console.error('[Service Worker] Erro na instalação:', error);
            })
    );
});

// Ativação do Service Worker
self.addEventListener('activate', (event) => {
    console.log('[Service Worker] Ativando...');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== CACHE_NAME) {
                            console.log('[Service Worker] Removendo cache antigo:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('[Service Worker] Ativação completa');
                return self.clients.claim(); // Controlar todas as páginas imediatamente
            })
    );
});

// Interceptar requisições (estratégia: Cache First com Network Fallback)
self.addEventListener('fetch', (event) => {
    // Ignorar requisições não HTTP/HTTPS
    if (!event.request.url.startsWith('http')) {
        return;
    }
    
    event.respondWith(
        caches.match(event.request)
            .then((cachedResponse) => {
                if (cachedResponse) {
                    console.log('[Service Worker] Servindo do cache:', event.request.url);
                    return cachedResponse;
                }
                
                console.log('[Service Worker] Buscando da rede:', event.request.url);
                return fetch(event.request)
                    .then((networkResponse) => {
                        // Cachear novas respostas bem-sucedidas
                        if (networkResponse && networkResponse.status === 200) {
                            const responseClone = networkResponse.clone();
                            caches.open(CACHE_NAME)
                                .then((cache) => {
                                    cache.put(event.request, responseClone);
                                });
                        }
                        return networkResponse;
                    })
                    .catch((error) => {
                        console.error('[Service Worker] Erro na rede:', error);
                        
                        // Retornar página offline customizada se disponível
                        if (event.request.destination === 'document') {
                            return caches.match('./index.html');
                        }
                        
                        // Para outros recursos, retornar erro
                        return new Response('Offline', {
                            status: 503,
                            statusText: 'Service Unavailable'
                        });
                    });
            })
    );
});

// Sincronização em background (quando voltar online)
self.addEventListener('sync', (event) => {
    console.log('[Service Worker] Evento de sincronização:', event.tag);
    
    if (event.tag === 'sync-formularios') {
        event.waitUntil(sincronizarDados());
    }
});

// Função auxiliar para sincronização
async function sincronizarDados() {
    console.log('[Service Worker] Iniciando sincronização de dados...');
    
    try {
        // Notificar a página principal para executar sincronização
        const clients = await self.clients.matchAll();
        clients.forEach((client) => {
            client.postMessage({
                type: 'SYNC_REQUEST',
                timestamp: new Date().toISOString()
            });
        });
        
        console.log('[Service Worker] Sincronização iniciada');
        return Promise.resolve();
    } catch (error) {
        console.error('[Service Worker] Erro na sincronização:', error);
        return Promise.reject(error);
    }
}

// Mensagens da aplicação
self.addEventListener('message', (event) => {
    console.log('[Service Worker] Mensagem recebida:', event.data);
    
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'CACHE_URLS') {
        caches.open(CACHE_NAME)
            .then((cache) => {
                return cache.addAll(event.data.urls);
            })
            .then(() => {
                event.ports[0].postMessage({ success: true });
            })
            .catch((error) => {
                event.ports[0].postMessage({ success: false, error: error.message });
            });
    }
});

// Notificação de push (preparado para futuro)
self.addEventListener('push', (event) => {
    console.log('[Service Worker] Push recebido:', event);
    
    const options = {
        body: event.data ? event.data.text() : 'Notificação do Ematech',
        icon: './icon-192.png',
        badge: './badge-72.png',
        vibrate: [200, 100, 200]
    };
    
    event.waitUntil(
        self.registration.showNotification('Ematech - EMATER', options)
    );
});
