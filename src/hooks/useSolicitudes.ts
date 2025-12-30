// HU-006, HU-007: Hook para gestión de solicitudes de pago y carga de facturas
import { useState, useEffect } from 'react';
import { SolicitudPago, Factura, EstadoSolicitud } from '../types';

export const useSolicitudes = () => {
  const [solicitudes, setSolicitudes] = useState<SolicitudPago[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSolicitudes = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No hay token de autenticación');
      }
      
      const response = await fetch('/api/solicitudes', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.status === 401) {
        // Token expirado o inválido
        localStorage.removeItem('token');
        window.location.href = '/login';
        return;
      }
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Error al cargar solicitudes');
      }
      
      const result = await response.json();
      // La API devuelve { success: true, data: [...] }
      const data = result.success ? result.data : [];
      setSolicitudes(data);
    } catch (err) {
      console.error('Error en fetchSolicitudes:', err);
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const crearSolicitud = async (solicitud: Omit<SolicitudPago, '_id' | 'numeroSolicitud'>) => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No hay token de autenticación');
      }
      
      const response = await fetch('/api/solicitudes', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(solicitud),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error del servidor: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success) {
        setSolicitudes(prev => [result.data, ...prev]);
        return result.data;
      } else {
        throw new Error(result.message || 'Error al crear solicitud');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const subirFactura = async (file: File, numeroFactura: string): Promise<Factura> => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('file', file);
      formData.append('numeroFactura', numeroFactura);

      const response = await fetch('/api/solicitudes/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        // Attempt to read server error message
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || 'Error al subir factura');
      }

      const result = await response.json();
      if (result.success) {
        return result.data;
      } else {
        throw new Error(result.message || 'Error al subir factura');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const actualizarEstadoSolicitud = async (id: string, estado: SolicitudPago['estado'], observaciones?: string) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No hay token de autenticación');
      }
      
      const response = await fetch(`/api/solicitudes/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ estado, observaciones }),
      });
      if (!response.ok) {
        throw new Error('Error al actualizar solicitud');
      }
      const solicitudActualizada = await response.json();
      setSolicitudes(prev => 
        prev.map(s => s._id === id ? solicitudActualizada : s)
      );
      return solicitudActualizada;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getSolicitudesPorEstado = (estado: SolicitudPago['estado']) => {
    return solicitudes.filter(s => s.estado === estado);
  };

  const getSolicitudesPendientes = () => getSolicitudesPorEstado(EstadoSolicitud.PENDIENTE);
  const getSolicitudesAprobadas = () => getSolicitudesPorEstado(EstadoSolicitud.APROBADO);

  useEffect(() => {
    // Solo hacer la llamada si hay un token en localStorage
    const token = localStorage.getItem('token');
    if (token) {
      fetchSolicitudes();
    }
  }, []);

  return {
    solicitudes,
    loading,
    error,
    fetchSolicitudes,
    crearSolicitud,
    subirFactura,
    actualizarEstadoSolicitud,
    getSolicitudesPorEstado,
    getSolicitudesPendientes,
    getSolicitudesAprobadas,
  };
};
