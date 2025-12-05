import React, { useState } from "react";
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
        targetGoal: 0,
        category: "other"
    });

    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    // Verificar si es admin
    React.useEffect(() => {
        if (!isAdmin()) {
            setMessage('❌ Solo administradores pueden crear eventos');
            setMessageType('error');
        }
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: name === 'targetGoal' ? parseInt(value) || 0 : value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isAdmin()) {
            setMessage('❌ Solo administradores pueden crear eventos');
            setMessageType('error');
            return;
        }

        if (!formData.title || !formData.description || !formData.date || !formData.location) {
            setMessage('Completa los campos obligatorios');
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
                organizer: formData.organizer || "Organizador",
                targetGoal: formData.targetGoal,
                category: formData.category
            };

            const result = await createEvent(eventData);

            if (result.success) {
                setMessage('✅ Evento creado exitosamente');
                setMessageType('success');
                
                // Limpiar formulario
                setFormData({
                    title: "",
                    description: "",
                    date: "",
                    location: "",
                    organizer: "",
                    targetGoal: 0,
                    category: "other"
                });
                
                setTimeout(() => {
                    setMessage('');
                    setMessageType('');
                }, 3000);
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
        return messageType === 'success' ? 'alert-success' : 'alert-error';
    };

    // Si no es admin, mostrar mensaje
    if (!isAdmin()) {
        return (
            <div className="form-page-container">
                <div className="form-card">
                    <h1 className="card-title">Crear Evento</h1>
                    <div className="alert-error" style={{ padding: '20px', textAlign: 'center' }}>
                        <h3>Acceso Restringido</h3>
                        <p>Solo usuarios administradores pueden crear eventos.</p>
                        <p>Inicia sesión como administrador para continuar.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="form-page-container">
            <div className="form-card">
                <h1 className="card-title">Crear Nueva Campaña</h1>
                
                {message && (
                    <div className={`alert-base ${getMessageClass()}`}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="form-body">
                    <div className="form-group">
                        <label htmlFor="title" className="form-label">
                            Título <span className="required-star">*</span>
                        </label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            required
                            className="input-field"
                            placeholder="Nombre de la campaña"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description" className="form-label">
                            Descripción <span className="required-star">*</span>
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            required
                            rows="4"
                            className="input-field textarea-field"
                            placeholder="Describe la campaña"
                        ></textarea>
                    </div>

                    <div className="form-group">
                        <label htmlFor="date" className="form-label">
                            Fecha y Hora <span className="required-star">*</span>
                        </label>
                        <input
                            type="datetime-local"
                            id="date"
                            name="date"
                            value={formData.date}
                            onChange={handleInputChange}
                            required
                            className="input-field"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="location" className="form-label">
                            Ubicación <span className="required-star">*</span>
                        </label>
                        <input
                            type="text"
                            id="location"
                            name="location"
                            value={formData.location}
                            onChange={handleInputChange}
                            required
                            className="input-field"
                            placeholder="Lugar del evento"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="organizer" className="form-label">
                            Organizador
                        </label>
                        <input
                            type="text"
                            id="organizer"
                            name="organizer"
                            value={formData.organizer}
                            onChange={handleInputChange}
                            className="input-field"
                            placeholder="Quién organiza"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="targetGoal" className="form-label">
                            Meta de Voluntarios
                        </label>
                        <input
                            type="number"
                            id="targetGoal"
                            name="targetGoal"
                            value={formData.targetGoal}
                            onChange={handleInputChange}
                            min="0"
                            className="input-field"
                            placeholder="Ej: 50"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="category" className="form-label">
                            Categoría
                        </label>
                        <select
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleInputChange}
                            className="input-field"
                        >
                            <option value="food">Alimentos</option>
                            <option value="clothes">Ropa</option>
                            <option value="books">Libros</option>
                            <option value="toys">Juguetes</option>
                            <option value="medical">Medicinas</option>
                            <option value="other">Otros</option>
                        </select>
                    </div>

                    <button type="submit" disabled={isSaving} className="save-button">
                        {isSaving ? 'Creando...' : 'Crear Campaña'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateEventPage;