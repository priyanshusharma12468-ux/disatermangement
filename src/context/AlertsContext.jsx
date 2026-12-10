import React, { createContext, useContext, useState, useEffect } from 'react';
import workflowApi from '../services/workflowApi';

const AlertsContext = createContext(null);

export function AlertsProvider({ children }) {
  const [alerts, setAlerts] = useState([]);
  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const loadAlerts = () => {
      const current = workflowApi.getAlerts();
      setAlerts(current);
      setUnreadCount(current.length);
    };

    loadAlerts();
    const unsub = workflowApi.subscribe(() => {
      loadAlerts();
    });

    return () => {
      unsub();
    };
  }, []);

  const openSOS = () => setIsSOSOpen(true);
  const closeSOS = () => setIsSOSOpen(false);

  const markAllAsRead = () => {
    setUnreadCount(0);
  };

  const value = {
    alerts,
    unreadCount,
    markAllAsRead,
    isSOSOpen,
    openSOS,
    closeSOS,
  };

  return <AlertsContext.Provider value={value}>{children}</AlertsContext.Provider>;
}

export function useAlerts() {
  const context = useContext(AlertsContext);
  if (!context) {
    throw new Error('useAlerts must be used within an AlertsProvider');
  }
  return context;
}
