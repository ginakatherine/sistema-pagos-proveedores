// HU-011: Panel de Notificaciones
'use client';

import { useState } from 'react';
import { useNotificaciones } from '../../../hooks';
import { Notificacion } from '../../../types';
import { useRouter } from 'next/navigation';

export default function PanelNotificaciones() {
  const { notificaciones, noLeidas, loading, marcarLeida } = useNotificaciones();
  const [filtroTipo, setFiltroTipo] = useState<string>('');
  const [mostrarSoloNoLeidas, setMostrarSoloNoLeidas] = useState(false);
  const router = useRouter();

  const notificacionesFiltradas = notificaciones.filter(n => {
    if (filtroTipo && n.tipo !== filtroTipo) return false;
    if (mostrarSoloNoLeidas && n.leida) return false;
    return true;
  });

  const handleClickNotificacion = (notif: Notificacion) => {
    if (!notif.leida && notif._id) {
      marcarLeida([notif._id]);
    }
    if (notif.accion?.url) {
      router.push(notif.accion.url);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Cargando notificaciones...</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Notificaciones {noLeidas > 0 && (
            <span className="ml-2 text-sm bg-red-500 text-white px-2 py-1 rounded-full">
              {noLeidas}
            </span>
          )}
        </h2>
        <button
          onClick={() => marcarLeida(undefined, true)}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          Marcar todas como leídas
        </button>
      </div>

      <div className="flex gap-4 mb-6">
        <select
          value={filtroTipo}
          onChange={(e) => setFiltroTipo(e.target.value)}
          className="border rounded px-3 py-2"
        >
          <option value="">Todos los tipos</option>
          <option value="solicitud">Solicitudes</option>
          <option value="aprobacion">Aprobaciones</option>
          <option value="rechazo">Rechazos</option>
          <option value="pago">Pagos</option>
          <option value="sistema">Sistema</option>
          <option value="documento">Documentos</option>
        </select>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={mostrarSoloNoLeidas}
            onChange={(e) => setMostrarSoloNoLeidas(e.target.checked)}
            className="rounded"
          />
          <span className="text-sm">Solo no leídas</span>
        </label>
      </div>

      <div className="space-y-3">
        {notificacionesFiltradas.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No hay notificaciones</p>
        ) : (
          notificacionesFiltradas.map(notif => (
            <div
              key={notif._id}
              onClick={() => handleClickNotificacion(notif)}
              className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                notif.leida 
                  ? 'bg-gray-50 border-gray-200' 
                  : 'bg-blue-50 border-blue-300'
              } hover:shadow-md`}
            >
              <div className="flex gap-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{notif.titulo}</h3>
                  <p className="text-sm text-gray-600 mt-1">{notif.mensaje}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(notif.fechaCreacion).toLocaleString('es-ES')}
                  </p>
                </div>
                {!notif.leida && (
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
