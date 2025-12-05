import { getAuthToken } from './authService';

const API_URL = 'https://uni-2-api.onrender.com/api';

// Crear evento (SOLO ADMIN)
export const createEvent = async (eventData) => {
  try {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Debes iniciar sesión para crear eventos');
    }

    console.log('📤 Creando evento:', eventData);

    const response = await fetch(`${API_URL}/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(eventData)
    });

    const data = await response.json();
    console.log('📥 Respuesta:', data);

    if (!response.ok) {
      throw new Error(data.message || 'Error al crear evento');
    }

    return { success: true, data: data.data };
    
  } catch (error) {
    console.error('Error en createEvent:', error);
    return { 
      success: false, 
      message: error.message 
    };
  }
};

// Obtener todos los eventos
export const getEvents = async () => {
  try {
    console.log('📥 Obteniendo eventos...');
    
    const response = await fetch(`${API_URL}/events`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Error al obtener eventos');
    }

    return { success: true, data: data.data };
    
  } catch (error) {
    console.error('Error en getEvents:', error);
    return { 
      success: false, 
      message: error.message 
    };
  }
};

// Unirse a evento
export const joinEvent = async (eventId) => {
  try {
    const token = getAuthToken();
    
    if (!token) {
      throw new Error('Debes iniciar sesión para unirte');
    }

    console.log('🤝 Uniéndose al evento:', eventId);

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
    console.error('Error en joinEvent:', error);
    return { 
      success: false, 
      message: error.message 
    };
  }
};