import React, { useState } from "react";
import '../styles/CreateEventPage.css'

const CreateEventPage = () => {
    const [formData, setFormData] = React.useState({
        name: "",
        description: "",
        date: "",
        location: "",
        participants: "",
        image: null,
    });

    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: value,
        }));
    }

    const handleImageChange = (e) => {
        const file = e.target.files ? e.target.files[0] : null;
        setFormData(prevData => ({
            ...prevData,
            image: file,
        }));
    }

    const handleSubmit = async (e) => {
        e,preventDefault();

        if (!formData.name || !formData.description || !formData.date){
            setMessage('Completa los campos obligatorios (Nombre, Descripción, Fecha).')
        }

        setIsSaving(true);
        setMessage('')

        console.log('- Datos paea guardar -');
        console.log('Nombre:', formData.name);
        console.log('Descripcion:', formData.description);
        console.log('Fecha:', formData.date);
        console.log('Archivo de imagen:'. formData.image ? formData.image.name : 'No proporcionado')


        await new Promise(resolve => setTimeout(resolve, 2000));

        setIsSaving(false);
        setMessage('Evento guardado')

        setFormData({
            name: '',
            description: '',
            date: '',
            image: null,
        });
        e.target.reset();
    };

        return (
        <div className="form-page-container">
            <div className="form-card">
                
                <h1 className="card-title">
                    Crear Nuevo Evento
                </h1>
                {message && (
                    <div className={`alert-base ${getMessageClass()}`}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="form-body">
                    
                    <div className="form-group">
                        <label htmlFor="nombre" className="form-label">
                            Nombre del Evento <span className="required-star">*</span>
                        </label>
                        <input
                            type="text"
                            id="nombre"
                            name="nombre"
                            value={formData.nombre}
                            onChange={handleInputChange}
                            required
                            className="input-field"
                            placeholder="Ej: Conferencia de Tecnología 2024"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="descripcion" className="form-label">
                            Descripción <span className="required-star">*</span>
                        </label>
                        <textarea
                            id="descripcion"
                            name="descripcion"
                            value={formData.descripcion}
                            onChange={handleInputChange}
                            required
                            rows="4"
                            className="input-field textarea-field"
                            placeholder="Detalles sobre el evento, agenda y ponentes."
                        ></textarea>
                    </div>

                    <div className="form-group">
                        <label htmlFor="fecha" className="form-label">
                            Fecha <span className="required-star">*</span>
                        </label>
                        <input
                            type="date"
                            id="fecha"
                            name="fecha"
                            value={formData.fecha}
                            onChange={handleInputChange}
                            required
                            min={new Date().toISOString().split('T')[0]}
                            className="input-field"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="locacion" className="form-label">
                            Locación <span className="required-star">*</span>
                        </label>
                        <input
                            type="text"
                            id="locacion"
                            name="locacion"
                            value={formData.locacion}
                            onChange={handleInputChange}
                            required
                            className="input-field"
                            placeholder="Ej: Cd Obregon"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="participantes" className="form-label">
                            Participantes <span className="required-star">*</span>
                        </label>
                        <input
                            type="text"
                            id="participantes"
                            name="participantes"
                            value={formData.participantes}
                            onChange={handleInputChange}
                            required
                            className="input-field"
                            placeholder="Ej: UTS"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="imagen" className="form-label">
                            Imagen del Evento (Opcional)
                        </label>
                        <input
                            type="file"
                            id="imagen"
                            name="imagen"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="input-file"
                        />
                         {formData.imagen && (
                            <p className="file-info-text">
                                Archivo seleccionado: {formData.imagen.name}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isSaving}
                        className="save-button"
                    >
                        {isSaving ? (
                            <>
                                <svg className="spinner-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Guardando...
                            </>
                        ) : (
                            'Guardar Evento'
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateEventPage;