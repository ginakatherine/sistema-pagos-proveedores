// HU-015: Gestión de Usuarios y Roles
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface GestionUsuariosProps {
  configuracion: Record<string, unknown>;
}

export default function GestionUsuarios({ configuracion }: GestionUsuariosProps) {
  const router = useRouter();
  const [politicas, setPoliticas] = useState({
    longitudMinima: (configuracion?.longitudMinima as number) || 8,
    requiereCaracteresEspeciales: (configuracion?.requiereCaracteresEspeciales as boolean) ?? true,
    expiracionDias: (configuracion?.expiracionDias as number) || 90,
    dobleFactorObligatorio: (configuracion?.dobleFactorObligatorio as boolean) ?? false,
    tiempoSesion: (configuracion?.tiempoSesion as number) || 480,
    intentosLoginMax: (configuracion?.intentosLoginMax as number) || 3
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
        body: JSON.stringify(politicas)
      });
      
      const result = await response.json();
      
      if (response.ok) {
        alert('Configuración de usuarios guardada exitosamente');
      } else {
        alert(`Error: ${result.message || 'No se pudo guardar la configuración'}`);
      }
    } catch {
      alert('Error al guardar la configuración');
    }
  };

  const handleGestionarUsuarios = () => {
    router.push('/usuarios');
  };

  return (
    <div className="bg-white rounded-lg shadow-sm">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Gestión de Usuarios y Roles</h3>
        <p className="text-sm text-gray-500">Control de acceso y políticas de seguridad</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Políticas de Contraseñas */}
        <div className="border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Políticas de Contraseñas</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-black mb-1">Longitud Mínima</label>
              <input
                type="number"
                value={politicas.longitudMinima}
                onChange={(e) => setPoliticas({...politicas, longitudMinima: Number(e.target.value)})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                min="6"
                max="20"
              />
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={politicas.requiereCaracteresEspeciales}
                onChange={(e) => setPoliticas({...politicas, requiereCaracteresEspeciales: e.target.checked})}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label className="ml-2 text-sm text-black">Requiere caracteres especiales</label>
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Expiración (días)</label>
              <input
                type="number"
                value={politicas.expiracionDias}
                onChange={(e) => setPoliticas({...politicas, expiracionDias: Number(e.target.value)})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Control de Sesiones */}
        <div className="border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Control de Sesiones</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-black mb-1">Tiempo de Sesión (min)</label>
              <select
                value={politicas.tiempoSesion}
                onChange={(e) => setPoliticas({...politicas, tiempoSesion: Number(e.target.value)})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              >
                <option value={30}>30 minutos</option>
                <option value={60}>1 hora</option>
                <option value={240}>4 horas</option>
                <option value={480}>8 horas</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Intentos fallidos máx.</label>
              <input
                type="number"
                value={politicas.intentosLoginMax}
                onChange={(e) => setPoliticas({...politicas, intentosLoginMax: Number(e.target.value)})}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                min="1"
                max="10"
              />
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={politicas.dobleFactorObligatorio}
                onChange={(e) => setPoliticas({...politicas, dobleFactorObligatorio: e.target.checked})}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label className="ml-2 text-sm text-black">Doble factor obligatorio</label>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-gray-200 flex justify-end space-x-3">
        <button
          type="button"
          onClick={handleGestionarUsuarios}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
        >
          Gestionar Usuarios
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
        >
          Guardar Políticas
        </button>
      </div>
      </form>
    </div>
  );
}
