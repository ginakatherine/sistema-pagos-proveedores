// HU-014: Hook para gestión de auditoría del sistema
import { useState, useEffect, useCallback } from 'react';
import { LogAuditoria } from '../types';

export interface FiltrosAuditoria {
  usuario?: string;
  accion?: string;
  entidad?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  page?: number;
  limit?: number;
}

export const useAuditoria = () => {
  const [logs, setLogs] = useState<LogAuditoria[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false
  });

  const fetchLogs = useCallback(async (filtros: FiltrosAuditoria = {}) => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      
      Object.entries(filtros).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });

      const response = await fetch(`/api/auditoria?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Error al cargar logs de auditoría');
      }

      const result = await response.json();
      
      if (result.success) {
        setLogs(result.data);
        if (result.pagination) {
          setPagination(result.pagination);
        }
      } else {
        throw new Error(result.message || 'Error al cargar logs');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  }, []); // fetchLogs no tiene dependencias externas

  const exportarLogs = useCallback(async (filtros: FiltrosAuditoria = {}) => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      
      Object.entries(filtros).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });
      params.append('export', 'true');

      const response = await fetch(`/api/auditoria?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Error al exportar logs de auditoría');
      }

      const result = await response.json();
      if (result.success) {
        return result.data;
      } else {
        throw new Error(result.message || 'Error al exportar logs');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []); // exportarLogs no tiene dependencias externas

  const filtrarPorTipoAccion = (accion: string) => {
    return logs.filter(log => log.accion === accion);
  };

  const filtrarPorUsuario = (usuario: string) => {
    return logs.filter(log => log.usuario.toLowerCase().includes(usuario.toLowerCase()));
  };

  const filtrarPorFecha = (fechaDesde: Date, fechaHasta: Date) => {
    return logs.filter(log => {
      const fechaLog = new Date(log.timestamp);
      return fechaLog >= fechaDesde && fechaLog <= fechaHasta;
    });
  };

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return {
    logs,
    loading,
    error,
    pagination,
    fetchLogs,
    exportarLogs,
    filtrarPorTipoAccion,
    filtrarPorUsuario,
    filtrarPorFecha,
  };
};