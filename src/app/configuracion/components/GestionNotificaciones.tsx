// HU-015: Gestión de Notificaciones
'use client';

import { useState } from 'react';

interface GestionNotificacionesProps {
  configuracion: Record<string, unknown>;
}

export default function GestionNotificaciones({ configuracion }: GestionNotificacionesProps) {
  const [notificaciones, setNotificaciones] = useState({
    emailActivo: (configuracion?.emailActivo as boolean) ?? true,
    smsActivo: (configuracion?.smsActivo as boolean) ?? false,
    pushActivo: (configuracion?.pushActivo as boolean) ?? true,
    alertaVencimiento: (configuracion?.alertaVencimiento as boolean) ?? true,
    alertaNuevasSolicitudes: (configuracion?.alertaNuevasSolicitudes as boolean) ?? true,
    alertaAprobaciones: (configuracion?.alertaAprobaciones as boolean) ?? true,
    alertaErrores: (configuracion?.alertaErrores as boolean) ?? true,
    emailAdmin: (configuracion?.emailAdmin as string) || 'admin@inmoconstrucciones.com'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/configuracion', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(notificaciones)
      });
      
      const result = await response.json();
      
      if (response.ok) {
        alert('Configuración de notificaciones guardada exitosamente');
      } else {
        alert(`Error: ${result.message || 'No se pudo guardar la configuración'}`);
      }
    } catch {
      alert('Error al guardar la configuración');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Gestión de Notificaciones</h3>
        <p className="text-sm text-gray-500">Comunicación y alertas automáticas</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Canales de Notificación</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm text-black">Email</label>
              <input
                type="checkbox"
                checked={notificaciones.emailActivo}
                onChange={(e) => setNotificaciones({...notificaciones, emailActivo: e.target.checked})}
                className="h-4 w-4 text-indigo-600"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm text-black">SMS</label>
              <input
                type="checkbox"
                checked={notificaciones.smsActivo}
                onChange={(e) => setNotificaciones({...notificaciones, smsActivo: e.target.checked})}
                className="h-4 w-4 text-indigo-600"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm text-black">Push/Dashboard</label>
              <input
                type="checkbox"
                checked={notificaciones.pushActivo}
                onChange={(e) => setNotificaciones({...notificaciones, pushActivo: e.target.checked})}
                className="h-4 w-4 text-indigo-600"
              />
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-black mb-1">Email Administrador</label>
              <input
                type="email"
                value={notificaciones.emailAdmin}
                onChange={(e) => setNotificaciones({...notificaciones, emailAdmin: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                placeholder="admin@empresa.com"
              />
            </div>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Tipos de Alertas</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm text-black">Vencimiento de pagos</label>
              <input
                type="checkbox"
                checked={notificaciones.alertaVencimiento}
                onChange={(e) => setNotificaciones({...notificaciones, alertaVencimiento: e.target.checked})}
                className="h-4 w-4 text-indigo-600"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm text-black">Nuevas solicitudes</label>
              <input
                type="checkbox"
                checked={notificaciones.alertaNuevasSolicitudes}
                onChange={(e) => setNotificaciones({...notificaciones, alertaNuevasSolicitudes: e.target.checked})}
                className="h-4 w-4 text-indigo-600"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm text-black">Aprobaciones</label>
              <input
                type="checkbox"
                checked={notificaciones.alertaAprobaciones}
                onChange={(e) => setNotificaciones({...notificaciones, alertaAprobaciones: e.target.checked})}
                className="h-4 w-4 text-indigo-600"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm text-black">Errores del sistema</label>
              <input
                type="checkbox"
                checked={notificaciones.alertaErrores}
                onChange={(e) => setNotificaciones({...notificaciones, alertaErrores: e.target.checked})}
                className="h-4 w-4 text-indigo-600"
              />
            </div>
          </div>
        </div>
        </div>

        <div className="pt-6 border-t border-gray-200 flex justify-end">
          <button 
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
          >
            Guardar Configuración
          </button>
        </div>
      </form>
    </div>
  );
}
