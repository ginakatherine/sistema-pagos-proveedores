// HU-011: Hook para gestión de notificaciones
import { useState, useEffect } from 'react';
import { Notificacion } from '../types';

export const useNotificaciones = () => {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNotificaciones = async (filtros?: { tipo?: string; leida?: boolean }) => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No hay token');

      const params = new URLSearchParams();
      if (filtros?.tipo) params.append('tipo', filtros.tipo);
      if (filtros?.leida !== undefined) params.append('leida', String(filtros.leida));

      const response = await fetch(`/api/notificaciones?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        setNotificaciones(data.data);
        setNoLeidas(data.noLeidas);
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const marcarLeida = async (ids?: string[], todas?: boolean) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/notificaciones', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ids, todas })
      });

      if (response.ok) {
        fetchNotificaciones();
      }
    } catch (err) {
      console.error('Error al marcar notificación:', err);
    }
  };

  useEffect(() => {
    fetchNotificaciones();
    const interval = setInterval(fetchNotificaciones, 30000); // Actualizar cada 30 segundos
    return () => clearInterval(interval);
  }, []);

  return { notificaciones, noLeidas, loading, error, fetchNotificaciones, marcarLeida };
};
