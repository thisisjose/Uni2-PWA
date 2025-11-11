import axios from 'axios';

const API_URL = '';

export const login = async ({ email, password }) => {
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
