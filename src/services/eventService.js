import { getAuthToken } from './authService';
import { addToQueue, processQueue } from './offlineQueue';

const API_URL = 'https://uni-2-api.onrender.com/api';
const CACHE_KEY = 'uni2-events-cache';

// Helper para cache local
const getCachedEvents = () => {
  const cached = localStorage.getItem(CACHE_KEY);
  return cached ? JSON.parse(cached) : [];
};

const saveToCache = (events) => {
  localStorage.setItem(CACHE_KEY, JSON.stringify(events));
  console.log('💾 Eventos guardados en cache local:', events.length);
};

// Crear evento CON COLA OFFLINE
export const createEvent = async (eventData) => {
  try {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Debes iniciar sesión para crear eventos');
    }

    console.log('📤 Intentando crear evento...');

    // Si está offline, guardar en cola inmediatamente
    if (!navigator.onLine) {
      console.log('📴 Modo offline detectado - guardando en cola local');
      
      const queueId = addToQueue({
        type: 'CREATE_EVENT',
        data: eventData,
        endpoint: '/events',
        method: 'POST'
      });
      
      // Guardar también en cache local para mostrar inmediatamente
      const cachedEvents = getCachedEvents();
      const tempEvent = {
        ...eventData,
        _id: `offline-${Date.now()}`,
        isOffline: true,
        queueId: queueId,
        created: new Date().toISOString(),
        currentProgress: 0,
        participants: []
      };
      
      saveToCache([tempEvent, ...cachedEvents]);
      
      return {
        success: true,
        data: tempEvent,
        message: '✅ Evento guardado localmente. Se publicará cuando tengas internet.',
        offline: true,
        queueId: queueId
      };
    }

    // Si está online, enviar a API normalmente
    const response = await fetch(`${API_URL}/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(eventData)
    });

    const data = await response.json();
    console.log('📥 Respuesta API:', data);

    if (!response.ok) {
      throw new Error(data.message || 'Error al crear evento');
    }

    // Actualizar cache local
    const cachedEvents = getCachedEvents();
    saveToCache([data.data, ...cachedEvents]);

    return { success: true, data: data.data };
    
  } catch (error) {
    console.error('❌ Error createEvent:', error);
    
    // Si hay error de red (posiblemente offline), guardar en cola
    if (error.message.includes('Failed to fetch') || error.message.includes('Network')) {
      console.log('🌐 Error de red - guardando en cola offline');
      
      const queueId = addToQueue({
        type: 'CREATE_EVENT',
        data: eventData,
        endpoint: '/events',
        method: 'POST'
      });
      
      const cachedEvents = getCachedEvents();
      const tempEvent = {
        ...eventData,
        _id: `offline-${Date.now()}`,
        isOffline: true,
        queueId: queueId,
        created: new Date().toISOString()
      };
      
      saveToCache([tempEvent, ...cachedEvents]);
      
      return {
        success: true,
        data: tempEvent,
        message: '✅ Guardado localmente (error de red)',
        offline: true,
        queueId: queueId
      };
    }
    
    return { success: false, message: error.message };
  }
};

// Obtener eventos (ya funciona offline con cache)
export const getEvents = async () => {
  try {
    console.log('📥 Obteniendo eventos...');
    
    // Siempre devolver cache local primero (para inmediatez)
    const cachedEvents = getCachedEvents();
    
    // Si está online, intentar sincronizar con servidor
    if (navigator.onLine) {
      try {
        const response = await fetch(`${API_URL}/events`);
        
        if (response.ok) {
          const data = await response.json();
          
          // Combinar eventos offline con eventos del servidor
          const offlineEvents = cachedEvents.filter(e => e.isOffline);
          const serverEvents = data.data || [];
          
          const allEvents = [...offlineEvents, ...serverEvents];
          saveToCache(allEvents);
          
          // Procesar cola pendiente
          processQueue();
          
          return { 
            success: true, 
            data: allEvents,
            synced: true
          };
        }
      } catch (apiError) {
        console.log('⚠️ Error al sincronizar con servidor, usando cache:', apiError);
      }
    }
    
    // Si está offline o falló la API, devolver cache
    return {
      success: true,
      data: cachedEvents,
      offline: !navigator.onLine,
      message: !navigator.onLine ? '📴 Modo offline - datos locales' : 'Usando datos cacheados'
    };
    
  } catch (error) {
    console.error('❌ Error getEvents:', error);
    const cachedEvents = getCachedEvents();
    return {
      success: true,
      data: cachedEvents,
      offline: true,
      message: 'Error - mostrando cache local'
    };
  }
};

// Unirse a evento CON COLA OFFLINE
export const joinEvent = async (eventId) => {
  try {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Debes iniciar sesión');
    }

    console.log('🤝 Uniéndose a evento:', eventId);

    // Si está offline, guardar en cola
    if (!navigator.onLine) {
      const queueId = addToQueue({
        type: 'JOIN_EVENT',
        data: { eventId },
        endpoint: `/events/${eventId}/join`,
        method: 'POST'
      });
      
      // Actualizar cache local inmediatamente
      const cachedEvents = getCachedEvents();
      const updatedEvents = cachedEvents.map(event => {
        if (event._id === eventId || event.id === eventId) {
          return {
            ...event,
            currentProgress: (event.currentProgress || 0) + 1,
            participants: [
              ...(event.participants || []),
              { 
                userId: { name: 'Tú (offline)' },
                joinedAt: new Date().toISOString(),
                offline: true,
                queueId: queueId
              }
            ]
          };
        }
        return event;
      });
      
      saveToCache(updatedEvents);
      
      return {
        success: true,
        data: { message: '✅ Te has unido localmente' },
        offline: true,
        queueId: queueId
      };
    }

    // Online: enviar a API
    const response = await fetch(`${API_URL}/events/${eventId}/join`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Error al unirse');
    }

    return { success: true, data: data.data };
    
  } catch (error) {
    console.error('❌ Error joinEvent:', error);
    
    // Si es error de red, guardar en cola offline
    if (!navigator.onLine || error.message.includes('Network')) {
      const queueId = addToQueue({
        type: 'JOIN_EVENT',
        data: { eventId },
        endpoint: `/events/${eventId}/join`,
        method: 'POST'
      });
      
      return {
        success: true,
        data: { message: 'Unido localmente (offline)' },
        offline: true,
        queueId: queueId
      };
    }
    
    return { success: false, message: error.message };
  }
};

// Iniciar auto-sync cuando se importe el módulo
if (typeof window !== 'undefined') {
  setTimeout(() => {
    const { startAutoSync } = require('./offlineQueue');
    startAutoSync();
  }, 1000);
}