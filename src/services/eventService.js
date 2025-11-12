import axios from "axios";

const API_URL = "";

export const getEvents = async () => {
  try {
    const token = localStorage.getItem("authToken");

    if (!token) {
      throw new Error("No hay token de autenticación...");
    }

    const responde = await axios.get(`${API_BASE_URL}/eventos`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    console.error("Error al obtener eventos:", error);
    throw new Error("No se pudieron cargar los registros...");
  }
};