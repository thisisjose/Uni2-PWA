import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // <-- 1. Importar useNavigate
import InputField from '../components/InputField';
import { login } from '../services/authService';
import '../styles/LoginPage.css'


const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    
    const navigate = useNavigate(); 

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try{
            const userData = await login({ email, password});
            console.log('Login exitoso', userData);
            if (userData && userData.token) {
                localStorage.setItem('authToken', userData.token);
                navigate('/dashboard')
            } else {
                throw new Error("Inicio de sesión exitoso, pero no se recibió el token.");
            }

        } catch (err) {
            setError(err.message); 
        } finally {
            setLoading(false)
        }
    };

    return (
        <div className="login-page-container">
            <div className="login-card">
                <h1 className="login-title">Iniciar Sesión</h1>
                
                <form onSubmit={handleSubmit} className="login-form">
                    
                    <InputField 
                        label="Correo Electrónico"
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <InputField 
                        label="Contraseña"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    {error && <p style={{ color: 'red' }}>{error}</p>}

                    <button type="submit" disabled={loading} className="login-button">
                        {loading ? 'Cargando...' : 'Entrar'}
                    </button>
                    
                    <p className="forgot-password">
                        <a href="#">¿Olvidaste tu contraseña?</a>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default LoginPage;