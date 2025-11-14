// src/services/eventService.js (Implementación Offline-First)

import localforage from 'localforage';
// Ya estás usando fetch, así que lo mantendremos en lugar de axios
// import axios from 'axios'; 

const API_URL = 'https://unidos-api-1.onrender.com/api'; 
const EVENTS_ENDPOINT = API_URL + '/events';
const EVENT_STORE = 'events_list_cache'; // Clave para IndexedDB

/**
 * Obtiene eventos, primero intenta desde la caché local (IndexedDB).
 */
export const getEvents = async () => {
    console.log('--- Intentando obtener eventos (Cache-First) ---');

    // 1. INTENTAR OBTENER DEL CACHÉ LOCAL
    try {
        const cachedData = await localforage.getItem(EVENT_STORE);
        if (cachedData) {
            console.log('Mostrando eventos desde IndexedDB (OFFLINE)');
            // Si hay datos en caché, los devolvemos INMEDIATAMENTE.
            return cachedData;
        }
    } catch (error) {
        console.warn("Advertencia: No se pudo leer la caché local. Intentando red.", error);
    }

    // 2. IR A LA RED (NETWORK)
    try {
        const response = await fetch(EVENTS_ENDPOINT, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                // Asegúrate de incluir aquí el token de autenticación si es necesario
                // 'Authorization': `Bearer ${localStorage.getItem('authToken')}`
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ message: 'Error desconocido' }));
            throw new Error(`Error al obtener eventos. Código: ${response.status}. Mensaje: ${errorData.message || 'Error de la API'}`);
        }

        const data = await response.json(); // data ahora es { data: [eventos] }
        
        // 3. GUARDAR EN CACHÉ antes de devolver
        await localforage.setItem(EVENT_STORE, data);
        console.log('Eventos actualizados y guardados en IndexedDB.');
        
        return data; // Devuelve la respuesta completa (ej: { data: [...] })

    } catch (error) {
        console.error("Error en getEvents:", error);
        
        // Si falló la red Y no teníamos caché (o la caché falló), lanzamos el error.
        throw new Error(`No se pudieron cargar los eventos. Motivo: ${error.message}. Verifica tu conexión.`);
    }
};