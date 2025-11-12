import React, {useState } from 'react';
import InputField from '../components/InputField';
import { login } from '../services/authService';
import '../styles/LoginPage.css'


const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try{
            const userData = await login({ email, password});
            console.log('Login exitoso', userData);

            if (userData && userData.Token) {
                localStorage.setItem('authToken', userData.token);
            }

            navigate('/dashboard')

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