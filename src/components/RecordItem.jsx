import React from 'react';


const RecordItem = ({ record }) => {
    const formatDate = (dateString) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('es-ES', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric', 
                hour: '2-digit', 
                minute: '2-digit' 
            });
        } catch (e) {
            return "Fecha Inválida";
        }
    };

    if (!record) return null;

    return (
        <div className="record-item">
            <div className="record-header">
                <h3 className="record-title">{record.title}</h3>
                <span className={`record-status status-${record.status}`}>
                    {record.status}
                </span>
            </div>
            
            <p className="record-description">{record.description}</p>
            
            <div className="record-details">
                <p><strong>Ubicación:</strong> {record.location}</p>
                <p><strong>Fecha y Hora:</strong> {formatDate(record.date)}</p>
                <p><strong>Participantes:</strong> {record.participants ? record.participants.length : 0}</p>
            </div>
        </div>
    );
};

export default RecordItem;