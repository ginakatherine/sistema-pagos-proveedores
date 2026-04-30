// HU-016: Hook para gestión del calendario
import { useState } from 'react';
import { SolicitudPago, EventoCalendario } from '../types';

export const useCalendario = () => {
  const [eventos, setEventos] = useState<EventoCalendario[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEventos = async (mes: number, anio: number, filtros?: {
    usuario?: string;
    proveedor?: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No hay token');

      const params = new URLSearchParams({
        mes: String(mes),
        anio: String(anio)
      });
      if (filtros?.usuario) params.append('usuario', filtros.usuario);
      if (filtros?.proveedor) params.append('proveedor', filtros.proveedor);

      const response = await fetch(`/api/calendario?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        const eventosFormateados = data.data.map((sol: SolicitudPago) => {
          const colores: Record<string, string> = {
            pendiente: '#FCD34D',
            aprobado: '#34D399',
            rechazado: '#F87171',
            pagado: '#60A5FA',
            revisado: '#34D399',
            requiere_correccion: '#F87171'
          };
          // Usar fechaVencimiento si existe (más relevante para el calendario de pagos)
          const fechaEvento = sol.fechaVencimiento
            ? new Date(sol.fechaVencimiento)
            : new Date(sol.fechaSolicitud);
          return {
            id: sol._id!,
            solicitud: sol,
            fecha: fechaEvento,
            tipo: 'solicitud',
            color: colores[sol.estado] || '#9CA3AF'
          };
        });
        setEventos(eventosFormateados);
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  return { eventos, loading, error, fetchEventos };
};
