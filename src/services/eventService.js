import localforage from 'localforage';

const API_URL = 'https://unidos-api-1.onrender.com/api'; 
const EVENTS_ENDPOINT = API_URL + '/events';
const EVENT_STORE = 'events_list_cache'; 

export const getEvents = async () => {
    console.log('--- Intentando obtener eventos (Cache-First) ---');

    try {
        const cachedData = await localforage.getItem(EVENT_STORE);
        if (cachedData) {
            console.log('Mostrando eventos desde IndexedDB (OFFLINE)');
            return cachedData;
        }
    } catch (error) {
        console.warn("Advertencia: No se pudo leer la caché local. Intentando red.", error);
    }
   
    try {
        const response = await fetch(EVENTS_ENDPOINT, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ message: 'Error desconocido' }));
            throw new Error(`Error al obtener eventos. Código: ${response.status}. Mensaje: ${errorData.message || 'Error de la API'}`);
        }

        const data = await response.json(); 
        
        await localforage.setItem(EVENT_STORE, data);
        console.log('Eventos actualizados y guardados en IndexedDB.');
        
        return data;

    } catch (error) {
        console.error("Error en getEvents:", error);
    
        throw new Error(`No se pudieron cargar los eventos. Motivo: ${error.message}. Verifica tu conexión.`);
    }
};