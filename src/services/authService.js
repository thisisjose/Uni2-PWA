import axios from 'axios';

const API_URL = 'https://uni-2-api.onrender.com/api/auth';

export const login = async ({ email, password }) => {
  try {
    console.log('🔐 Intentando login con:', email);
    
    // Primero intentar con API real
    const response = await axios.post(`${API_URL}/login`, {
      email,
      password,
    });

    console.log('✅ Login exitoso:', response.data);

    if (response.data.success) {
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
    console.log('⚠️ API no disponible, usando modo demo...');
    
    // MODO DEMO para presentación (funciona sin API)
    const DEMO_USERS = {
      'admin@uni2.com': {
        password: 'admin123',
        user: { 
          id: 'admin-demo', 
          email: 'admin@uni2.com', 
          name: 'Administrador Demo', 
          role: 'admin' 
        },
        token: 'demo-token-admin-' + Date.now()
      },
      'voluntario@uni2.com': {
        password: 'vol123', 
        user: {
          id: 'user-demo',
          email: 'voluntario@uni2.com',
          name: 'Voluntario Demo',
          role: 'user'
        },
        token: 'demo-token-user-' + Date.now()
      }
    };

    if (DEMO_USERS[email] && DEMO_USERS[email].password === password) {
      const userData = DEMO_USERS[email];
      
      localStorage.setItem('token', userData.token);
      localStorage.setItem('user', JSON.stringify(userData.user));
      
      return {
        success: true,
        user: userData.user,
        token: userData.token,
        message: 'Login exitoso (Modo Demo)',
      };
    }
    
    throw new Error('Credenciales incorrectas. Usa: admin@uni2.com / admin123');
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
  console.log('👋 Sesión cerrada');
};