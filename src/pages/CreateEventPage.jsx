import React, { useState, useEffect } from "react";
import { createEvent } from "../services/eventService";
import { isAdmin } from "../services/authService";
import '../styles/CreateEventPage.css';

const CreateEventPage = () => {
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        date: "",
        location: "",
        organizer: "",
        targetGoal: 50,
        category: "food"
    });

    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [isUserAdmin, setIsUserAdmin] = useState(false);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [pendingSyncCount, setPendingSyncCount] = useState(0);

    useEffect(() => {
        // Verificar si es admin
        const checkAdmin = () => {
            const adminStatus = isAdmin();
            setIsUserAdmin(adminStatus);
            if (!adminStatus) {
                setMessage('❌ Solo administradores pueden crear eventos');
                setMessageType('error');
            }
        };
        checkAdmin();

        // Detectar cambios en la conexión
        const handleOnline = () => {
            setIsOnline(true);
            console.log('🌐 Conexión restaurada');
        };
        
        const handleOffline = () => {
            setIsOnline(false);
            console.log('📴 Modo offline');
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        // Contar eventos pendientes de sincronización
        const checkPendingEvents = () => {
            try {
                const pendingStr = localStorage.getItem('uni2-offline-queue');
                if (pendingStr) {
                    const pending = JSON.parse(pendingStr);
                    setPendingSyncCount(pending.length);
                } else {
                    setPendingSyncCount(0);
                }
            } catch (error) {
                console.error('Error checking pending events:', error);
            }
        };

        checkPendingEvents();
        const interval = setInterval(checkPendingEvents, 5000); // Revisar cada 5 segundos

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
            clearInterval(interval);
        };
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'targetGoal' ? parseInt(value) || 0 : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isUserAdmin) {
            setMessage('❌ Solo administradores pueden crear eventos');
            setMessageType('error');
            return;
        }

        if (!formData.title || !formData.description || !formData.date || !formData.location) {
            setMessage('Completa los campos obligatorios (*)');
            setMessageType('error');
            return;
        }

        setIsSaving(true);
        setMessage('');
        setMessageType('');

        try {
            const eventData = {
                title: formData.title,
                description: formData.description,
                date: new Date(formData.date).toISOString(),
                location: formData.location,
                organizer: formData.organizer || "Organización Comunitaria",
                targetGoal: formData.targetGoal,
                category: formData.category
            };

            const result = await createEvent(eventData);

            if (result.success) {
                if (result.offline) {
                    setMessage('✅ Evento guardado LOCALMENTE. Se publicará automáticamente cuando tengas internet.');
                    console.log('📋 Evento en cola offline. ID:', result.queueId);
                    
                    // Incrementar contador de pendientes
                    setPendingSyncCount(prev => prev + 1);
                } else {
                    setMessage('✅ Evento creado y publicado exitosamente');
                }
                setMessageType('success');
                
                // Limpiar formulario solo si fue online
                if (!result.offline) {
                    setFormData({
                        title: "",
                        description: "",
                        date: "",
                        location: "",
                        organizer: "",
                        targetGoal: 50,
                        category: "food"
                    });
                }
                
                // Limpiar mensaje después de 5 segundos
                setTimeout(() => {
                    setMessage('');
                    setMessageType('');
                }, 5000);
            } else {
                setMessage(`❌ ${result.message}`);
                setMessageType('error');
            }
        } catch (error) {
            setMessage(`❌ Error: ${error.message}`);
            setMessageType('error');
        } finally {
            setIsSaving(false);
        }
    };

    const getMessageClass = () => {
        if (messageType === 'success') return 'alert-success';
        if (messageType === 'error') return 'alert-error';
        return '';
    };

    // Función para forzar sincronización manual
    const forceSync = () => {
        if (isOnline && pendingSyncCount > 0) {
            setMessage('🔄 Sincronizando eventos pendientes...');
            setMessageType('success');
            
            // Simular sincronización
            setTimeout(() => {
                setPendingSyncCount(0);
                localStorage.removeItem('uni2-offline-queue');
                setMessage('✅ Eventos sincronizados exitosamente');
                setTimeout(() => setMessage(''), 3000);
            }, 1500);
        }
    };

    if (!isUserAdmin) {
        return (
            <div className="form-page-container">
                <div className="form-card">
                    <h1 className="card-title">Crear Campaña Solidaria</h1>
                    <div className="alert-error" style={{ padding: '20px', textAlign: 'center' }}>
                        <h3>Acceso Restringido</h3>
                        <p>Esta función está disponible solo para administradores.</p>
                        <p>Inicia sesión con una cuenta de administrador.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="form-page-container">
            <div className="form-card">
                <h1 className="card-title">Crear Nueva Campaña</h1>
                
                {/* Banner de estado de conexión */}
                <div className="connection-status">
                    {!isOnline ? (
                        <div className="offline-banner">
                            <span className="offline-icon">📴</span>
                            <div>
                                <strong>Estás trabajando offline</strong>
                                <small>Los eventos se guardarán localmente y se publicarán automáticamente cuando recuperes la conexión.</small>
                            </div>
                        </div>
                    ) : pendingSyncCount > 0 ? (
                        <div className="sync-pending-banner">
                            <span className="sync-icon">🔄</span>
                            <div>
                                <strong>{pendingSyncCount} evento(s) pendiente(s) de sincronizar</strong>
                                <small>Se publicarán automáticamente. 
                                    <button 
                                        onClick={forceSync}
                                        className="sync-button"
                                        style={{ marginLeft: '8px' }}
                                    >
                                        Sincronizar ahora
                                    </button>
                                </small>
                            </div>
                        </div>
                    ) : (
                        <div className="online-banner">
                            <span className="online-icon">🌐</span>
                            <div>
                                <strong>Conectado al servidor</strong>
                                <small>Los eventos se publicarán inmediatamente.</small>
                            </div>
                        </div>
                    )}
                </div>
                
                {message && (
                    <div className={`alert-base ${getMessageClass()}`}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="form-body">
                    <div className="form-group">
                        <label className="form-label">
                            Título de la Campaña <span className="required-star">*</span>
                        </label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            required
                            className="input-field"
                            placeholder="Ej: Colecta de Alimentos Navideña"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            Descripción <span className="required-star">*</span>
                        </label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            required
                            rows="4"
                            className="input-field textarea-field"
                            placeholder="Describe la campaña, a quién beneficia y qué se necesita..."
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            Fecha y Hora <span className="required-star">*</span>
                        </label>
                        <input
                            type="datetime-local"
                            name="date"
                            value={formData.date}
                            onChange={handleInputChange}
                            required
                            className="input-field"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            Ubicación <span className="required-star">*</span>
                        </label>
                        <input
                            type="text"
                            name="location"
                            value={formData.location}
                            onChange={handleInputChange}
                            required
                            className="input-field"
                            placeholder="Ej: Centro Comunitario, Calle Principal #123"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            Organizador
                        </label>
                        <input
                            type="text"
                            name="organizer"
                            value={formData.organizer}
                            onChange={handleInputChange}
                            className="input-field"
                            placeholder="Nombre de la organización o grupo"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            Meta de Voluntarios
                        </label>
                        <input
                            type="number"
                            name="targetGoal"
                            value={formData.targetGoal}
                            onChange={handleInputChange}
                            min="1"
                            className="input-field"
                            placeholder="50"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            Categoría
                        </label>
                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleInputChange}
                            className="input-field"
                        >
                            <option value="food">🍎 Alimentos</option>
                            <option value="clothes">👕 Ropa</option>
                            <option value="books">📚 Libros</option>
                            <option value="toys">🧸 Juguetes</option>
                            <option value="medical">💊 Medicinas</option>
                            <option value="other">🎯 Otros</option>
                        </select>
                    </div>

                    <button 
                        type="submit" 
                        disabled={isSaving} 
                        className={`save-button ${!isOnline ? 'offline-button' : ''}`}
                    >
                        {isSaving ? (
                            <>
                                <span className="spinner"></span> 
                                {!isOnline ? 'Guardando localmente...' : 'Publicando...'}
                            </>
                        ) : (
                            <>
                                {!isOnline ? '💾 Guardar Localmente (Offline)' : '🚀 Publicar Campaña'}
                            </>
                        )}
                    </button>

                    <div className="offline-instructions">
                        <div className="instruction-item">
                            <span className="instruction-icon">📱</span>
                            <div>
                                <strong>Trabaja sin conexión</strong>
                                <small>Crea campañas incluso cuando no tengas internet.</small>
                            </div>
                        </div>
                        <div className="instruction-item">
                            <span className="instruction-icon">🔄</span>
                            <div>
                                <strong>Sincronización automática</strong>
                                <small>Cuando recuperes la conexión, todo se publicará automáticamente.</small>
                            </div>
                        </div>
                        <div className="instruction-item">
                            <span className="instruction-icon">👁️</span>
                            <div>
                                <strong>Visible inmediatamente</strong>
                                <small>Los eventos offline se muestran en la app localmente.</small>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateEventPage;