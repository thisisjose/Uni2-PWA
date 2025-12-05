import axios from 'axios';

const API_URL = '';

const TEST_EMAIL = 'admin@uni2.com';
const TEST_PASSWORD = 'admin123'

export const login = async ({ email, password }) => {

  if (email === TEST_EMAIL && password === TEST_PASSWORD) {
    console.log('--- USANDO MOCK DE USUARIO DE PRUEBA ---');
    
    return {
      success: true,
      user: { id: 1, email: TEST_EMAIL, name: 'Usuario de Prueba' },
      token: 'mock-jwt-token-para-pruebas',
      message: 'Autenticación exitosa (MOCK)',
    };
  }


  try {
    const response = await axios.post(API_URL, {
      email,
      password,
    });

    return response.data;
  } catch (error) {
    if (error.response) {
      throw (new Error(error.response.data.message) || 'Error de autenticación...');
    } else if (error.request) {
      throw new Error('No hubo respuesta por parte del servidor...');
    } else {
      throw new Error('Errror al enviar la solicitud...');
    }
  }
};
