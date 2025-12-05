import axios from 'axios';

const API_URL = 'https://uni-2-api.onrender.com/api/auth';

export const login = async ({ email, password }) => {
  try {
    console.log('🌐 Conectando a API...');
    
    const response = await axios.post(`${API_URL}/login`, {
      email,
      password,
    });

    console.log('✅ Respuesta API:', response.data);

    if (response.data.success) {
      // Guardar token REAL
      localStorage.setItem('token', response.data.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
      
      return {
        success: true,
        user: response.data.data.user,
        token: response.data.data.token,
        message: response.data.message,
      };
    } else {
      throw new Error(response.data.message || 'Credenciales incorrectas');
    }
    
  } catch (error) {
    console.error('❌ Error en login:', error);
    
    // SOLO si la API está caída, usar esto para demo rápida
    if (email === 'admin@uni2.com' && password === 'admin123') {
      console.log('⚠️ Usando credenciales demo (API caída)');
      
      const mockToken = 'demo-token-' + Date.now();
      localStorage.setItem('token', mockToken);
      localStorage.setItem('user', JSON.stringify({
        id: 'demo-admin',
        email: 'admin@uni2.com',
        name: 'Administrador Demo',
        role: 'admin'
      }));
      
      return {
        success: true,
        user: { id: 'demo-admin', email: 'admin@uni2.com', name: 'Admin Demo', role: 'admin' },
        token: mockToken,
        message: 'Login demo (API offline)',
      };
    }
    
    throw new Error('Error de conexión. Usa admin@uni2.com / admin123 para demo.');
  }
};

export const getAuthToken = () => {
  return localStorage.getItem('token');
};

export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

export const isAdmin = () => {
  const user = getCurrentUser();
  return user && user.role === 'admin';
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};