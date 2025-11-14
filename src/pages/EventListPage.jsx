import React, {useState, useEffect} from "react";
import { getEvents } from "../services/eventService";
import RecordItem from "../components/RecordItem";
import '../styles/EventListPage.css'

const EventListPage = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const responseData = await getEvents(); 
                if (responseData && Array.isArray(responseData.data)) {
                    setEvents(responseData.data);
                } else {
                    setEvents([]); 
                }
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        };

        fetchEvents();
    }, []);


    if (loading) return <div>Cargando registros...</div>;
    if (error) return <div>Error al cargar: {error}</div>

    return (
        <div className="event-list-page">
            <h2>Lista de eventos ({events.length} encontrados)</h2>
            <div className="record-list">
                {events.length > 0 ? (
                    events.map((event) => (
                        <RecordItem key={event._id} record={event}/>
                    ))
                ) : (
                    <p>No hay eventos registrados.</p>
                )}
            </div>
        </div>
    );
};

export default EventListPage;