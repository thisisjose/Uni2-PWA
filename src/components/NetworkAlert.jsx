import React, { useState, useEffect } from 'react';
import { useNetworkStatus } from '../hooks/useNetworkStatus'; 
import '../styles/NetworkIndicator.css';

const NetworkAlert = () => {
  const isOnline = useNetworkStatus();
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    setIsVisible(true); 
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 2000); 

    return () => clearTimeout(timer);
    
  }, [isOnline]);

  if (!isVisible) {
    return null;
  }

  const statusText = isOnline 
    ? 'Conectado a Internet' 
    : 'Sin conexión (Modo Offline)';
  
  const statusClass = isOnline ? 'online' : 'offline';

  return (
    <div className={`network-alert ${statusClass}`}>
      <span>{statusText}</span>
    </div>
  );
};

export default NetworkAlert;