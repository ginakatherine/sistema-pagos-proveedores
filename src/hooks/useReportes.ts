// HU-010: Hook para gestión de reportes estadísticos del sistema - Sprint 4
import { useState, useEffect } from 'react';

interface EstadisticasSolicitud {
  _id: string;
  total: number;
  montoTotal: number;
}

interface Estadisticas {
  solicitudesPorEstado: EstadisticasSolicitud[];
  totalProveedores: number;
  totalEmpleados: number;
  totalSolicitudes: number;
  periodo: {
    fechaInicio: string;
    fechaFin: string;
  };
}

export const useReportes = (fechaInicio?: string, fechaFin?: string) => {
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargarEstadisticas = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      if (fechaInicio) params.append('fechaInicio', fechaInicio);
      if (fechaFin) params.append('fechaFin', fechaFin);

      const token = localStorage.getItem('token');
      const response = await fetch(`/api/reportes/estadisticas?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Error al cargar estadísticas');
      }

      const data = await response.json();
      setEstadisticas(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarEstadisticas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fechaInicio, fechaFin]);

  return {
    estadisticas,
    loading,
    error,
    recargar: cargarEstadisticas
  };
};
