import { useState, useEffect } from 'react';

export interface DashboardStats {
  totalProveedores: number;
  totalSolicitudes: number;
  totalUsuarios: number;
  solicitudesPendientes: number;
  solicitudesAprobadas: number;
  solicitudesRechazadas: number;
}

interface SolicitudBasica {
  estado: string;
}

export const useDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalProveedores: 0,
    totalSolicitudes: 0,
    totalUsuarios: 0,
    solicitudesPendientes: 0,
    solicitudesAprobadas: 0,
    solicitudesRechazadas: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No hay token de autenticación');
      }

      // Fetch en paralelo para mejor rendimiento
      const [proveedoresRes, solicitudesRes, usuariosRes] = await Promise.all([
        fetch('/api/proveedores', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }),
        fetch('/api/solicitudes', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }),
        fetch('/api/auth/usuarios', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }),
      ]);

      if (!proveedoresRes.ok || !solicitudesRes.ok || !usuariosRes.ok) {
        throw new Error('Error al cargar datos del dashboard');
      }

      const [proveedoresData, solicitudesData, usuariosData] = await Promise.all([
        proveedoresRes.json(),
        solicitudesRes.json(),
        usuariosRes.json(),
      ]);

      const proveedores = proveedoresData.success ? proveedoresData.data : [];
      const solicitudes = solicitudesData.success ? solicitudesData.data : [];
      const usuarios = usuariosData.success ? usuariosData.data : [];

      // Calcular estadísticas
      const solicitudesPendientes = solicitudes.filter((s: SolicitudBasica) => s.estado === 'Pendiente').length;
      const solicitudesAprobadas = solicitudes.filter((s: SolicitudBasica) => s.estado === 'Aprobado').length;
      const solicitudesRechazadas = solicitudes.filter((s: SolicitudBasica) => s.estado === 'Rechazado').length;

      setStats({
        totalProveedores: proveedores.length,
        totalSolicitudes: solicitudes.length,
        totalUsuarios: usuarios.length,
        solicitudesPendientes,
        solicitudesAprobadas,
        solicitudesRechazadas,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  return {
    stats,
    loading,
    error,
    refetch: fetchDashboardStats,
  };
};