import path from "path";
import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import '../styles/Sidebar.css'

const Sidebar = () => {
    const navigate = useNavigate()

    const [isOpen, setIsOpen] = useState(false)

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        navigate('/login');
    }

    const handleLinkClick = () => {
        if (window.innerWidth <= 768) {
            setIsOpen(false);
        }
    };

    const navItems = [
        {name: "Eventos", path: "eventos"},
        //{name: "Cuenta", path: "cuenta"},
        {name: "Crear Evento", path: "crear-evento", isAdmin: true}
    ];

    return (
        <div className={`sidebar ${isOpen ? 'open' : ''}`}>

            <button className="hamburger-button"
            onClick={() => setIsOpen(!isOpen)}>
                {isOpen ? '✖' : '☰'}
            </button>
            
            <h2 className="sidebar-title">Uni2</h2>
            <nav className="sidebar-nav">
                {navItems.map((item) =>(
                    <NavLink
                        key = {item.name}
                        to = {item.path}
                        onClick={handleLinkClick}
                        className={({isActive}) => 
                            isActive ? "nav-item active" : "nav-item"
                        }
                        >
                            {item.name}
                    </NavLink>
                ))}
            </nav>
            <button onClick={handleLogout} className="logout-button">
                Cerrar Sesión
            </button>
        </div>
    );
};

export default Sidebar;