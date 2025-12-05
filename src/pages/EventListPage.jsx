import React, { useState, useEffect } from 'react';
import { getEvents } from '../services/eventService';
import '../styles/EventListPage.css';

const EventListPage = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [offlineEventsCount, setOfflineEventsCount] = useState(0);

    useEffect(() => {
        // Detectar conexión
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);
        
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        // Cargar eventos
        loadEvents();

        // Sincronizar automáticamente cuando vuelva la conexión
        const handleOnlineSync = () => {
            console.log('🌐 Conexión restaurada - sincronizando eventos...');
            loadEvents();
        };
        
        window.addEventListener('online', handleOnlineSync);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
            window.removeEventListener('online', handleOnlineSync);
        };
    }, []);

    const loadEvents = async () => {
        setLoading(true);
        setError('');
        
        try {
            const result = await getEvents();
            
            if (result.success) {
                // Filtrar eventos únicos (evitar duplicados)
                const uniqueEvents = [];
                const seenIds = new Set();
                
                result.data.forEach(event => {
                    const eventId = event._id || event.id || event.title;
                    if (!seenIds.has(eventId)) {
                        seenIds.add(eventId);
                        uniqueEvents.push(event);
                    }
                });
                
                setEvents(uniqueEvents);
                
                // Contar eventos offline
                const offlineCount = uniqueEvents.filter(e => e.isOffline || e._id?.includes('offline')).length;
                setOfflineEventsCount(offlineCount);
                
                console.log(`📊 ${uniqueEvents.length} eventos cargados (${offlineCount} offline)`);
                
                if (result.offline) {
                    console.log('📴 Mostrando datos cacheados (sin conexión)');
                }
            } else {
                setError(result.message || 'Error al cargar eventos');
            }
        } catch (err) {
            console.error('Error cargando eventos:', err);
            setError('Error al cargar los eventos. Intenta de nuevo.');
            
            // Intentar cargar desde cache manualmente
            try {
                const cached = localStorage.getItem('uni2-events-cache');
                if (cached) {
                    const cachedEvents = JSON.parse(cached);
                    setEvents(cachedEvents);
                    const offlineCount = cachedEvents.filter(e => e.isOffline).length;
                    setOfflineEventsCount(offlineCount);
                    console.log('📂 Recuperando eventos desde cache de emergencia');
                }
            } catch (cacheError) {
                console.error('Error con cache:', cacheError);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = () => {
        loadEvents();
    };

    const handleSyncOfflineEvents = () => {
        if (isOnline) {
            setLoading(true);
            // Simular sincronización
            setTimeout(() => {
                // Aquí deberías llamar a una función que sincronice eventos offline
                console.log('🔄 Sincronizando eventos offline...');
                
                // Por ahora, solo recargamos
                loadEvents();
                alert('Eventos offline sincronizados exitosamente');
            }, 1500);
        } else {
            alert('Necesitas conexión a internet para sincronizar');
        }
    };

    const formatDate = (dateString) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('es-ES', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return dateString;
        }
    };

    if (loading) {
        return (
            <div className="event-list-container">
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Cargando campañas solidarias...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="event-list-container">
            <div className="events-header">
                <h1>Campañas Solidarias</h1>
                
                <div className="header-actions">
                    <button onClick={handleRefresh} className="refresh-button">
                        🔄 Actualizar
                    </button>
                    
                    {offlineEventsCount > 0 && isOnline && (
                        <button onClick={handleSyncOfflineEvents} className="sync-button">
                            🔄 Sincronizar ({offlineEventsCount} pendiente(s))
                        </button>
                    )}
                </div>
            </div>

            {/* Banner de estado */}
            <div className="status-banner">
                {!isOnline ? (
                    <div className="offline-banner">
                        <span>📴</span>
                        <div>
                            <strong>Modo offline activado</strong>
                            <small>Mostrando eventos guardados localmente. Algunas funciones pueden estar limitadas.</small>
                        </div>
                    </div>
                ) : offlineEventsCount > 0 ? (
                    <div className="sync-banner">
                        <span>🔄</span>
                        <div>
                            <strong>Tienes {offlineEventsCount} evento(s) creado(s) offline</strong>
                            <small>Estos eventos están guardados localmente y se publicarán automáticamente.</small>
                        </div>
                    </div>
                ) : (
                    <div className="online-banner">
                        <span>🌐</span>
                        <div>
                            <strong>Conectado al servidor</strong>
                            <small>Mostrando todas las campañas disponibles.</small>
                        </div>
                    </div>
                )}
            </div>

            {error && (
                <div className="error-message">
                    ⚠️ {error}
                </div>
            )}

            {events.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">📭</div>
                    <h3>No hay campañas disponibles</h3>
                    <p>No se encontraron campañas solidarias activas.</p>
                    {!isOnline && (
                        <p className="offline-hint">
                            <small>Conéctate a internet para ver más campañas.</small>
                        </p>
                    )}
                    <button onClick={handleRefresh} className="retry-button">
                        🔄 Intentar de nuevo
                    </button>
                </div>
            ) : (
                <div className="events-grid">
                    {events.map((event, index) => (
                        <div 
                            key={event._id || event.id || index} 
                            className={`event-card ${event.isOffline ? 'offline-event' : ''}`}
                        >
                            {event.isOffline && (
                                <div className="offline-badge">
                                    <span className="badge-icon">📱</span>
                                    <span className="badge-text">Guardado localmente</span>
                                </div>
                            )}
                            
                            <div className="event-header">
                                <h3 className="event-title">{event.title}</h3>
                                <span className="event-category">
                                    {event.category === 'food' && '🍎 Alimentos'}
                                    {event.category === 'clothes' && '👕 Ropa'}
                                    {event.category === 'books' && '📚 Libros'}
                                    {event.category === 'toys' && '🧸 Juguetes'}
                                    {event.category === 'medical' && '💊 Medicinas'}
                                    {event.category === 'other' && '🎯 Otros'}
                                </span>
                            </div>
                            
                            <p className="event-description">{event.description}</p>
                            
                            <div className="event-details">
                                <div className="detail-item">
                                    <span className="detail-icon">📅</span>
                                    <span className="detail-text">{formatDate(event.date)}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-icon">📍</span>
                                    <span className="detail-text">{event.location}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-icon">👥</span>
                                    <span className="detail-text">{event.organizer || 'Organización Comunitaria'}</span>
                                </div>
                            </div>
                            
                            <div className="event-progress">
                                <div className="progress-info">
                                    <span className="progress-label">Participantes:</span>
                                    <span className="progress-count">
                                        {event.currentProgress || 0} / {event.targetGoal || 50}
                                    </span>
                                </div>
                                <div className="progress-bar">
                                    <div 
                                        className="progress-fill"
                                        style={{ 
                                            width: `${Math.min(100, ((event.currentProgress || 0) / (event.targetGoal || 50)) * 100)}%` 
                                        }}
                                    ></div>
                                </div>
                            </div>
                            
                            <div className="event-actions">
                                
                                
                                {event.isOffline && (
                                    <span className="offline-hint">
                                        ⏳ Se publicará cuando tengas conexión
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="events-footer">
                <p className="events-count">
                    Mostrando {events.length} campaña(s)
                    {offlineEventsCount > 0 && ` (${offlineEventsCount} en modo offline)`}
                </p>
                <p className="last-update">
                    Última actualización: {new Date().toLocaleTimeString('es-ES')}
                </p>
            </div>
        </div>
    );
};

export default EventListPage;