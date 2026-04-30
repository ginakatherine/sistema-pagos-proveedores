// HU-008: Revisar y validar solicitudes de proveedores - Sprint 4
'use client';

import { useState } from 'react';
import { SolicitudPago } from '../../../types';

interface ValidacionSolicitudProps {
  solicitud: SolicitudPago;
  onValidar: (id: string, estado: string, comentarios: string) => Promise<void>;
  onCerrar: () => void;
}

export default function ValidacionSolicitud({ solicitud, onValidar, onCerrar }: ValidacionSolicitudProps) {
  const [estado, setEstado] = useState<string>('revisado');
  const [comentarios, setComentarios] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // Cambiar estado: Pendiente - Revisado/Requiere corrección
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comentarios.trim()) return;
    
    setLoading(true);
    try {
      await onValidar(solicitud._id!, estado, comentarios);
      onCerrar();
    } catch (error) {
      console.error('Error al validar solicitud:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-100">
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 px-6 py-4 text-white relative">
          <h2 className="text-xl font-semibold">
            Validar Solicitud #{solicitud.numeroSolicitud}
          </h2>
          <button
            onClick={onCerrar}
            className="absolute top-4 right-4 text-white hover:text-gray-200 text-xl font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
          >
            ×
          </button>
        </div>

        <div className="p-6">
        {/* Información de la solicitud */}
        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Proveedor:</span>
              <p>{typeof solicitud.proveedor === 'object' && solicitud.proveedor ? solicitud.proveedor.nombre : 'Sin proveedor'}</p>
            </div>
            <div>
              <span className="font-medium">Monto:</span>
              <p>${solicitud.monto?.toLocaleString() || '0'}</p>
            </div>
            <div>
              <span className="font-medium">Fecha:</span>
              <p>{solicitud.fechaSolicitud ? new Date(solicitud.fechaSolicitud).toLocaleDateString() : 'Sin fecha'}</p>
            </div>
            <div>
              <span className="font-medium">Estado actual:</span>
              <p className="text-yellow-600">{solicitud.estado || 'Sin estado'}</p>
            </div>
          </div>
          <div className="mt-3">
            <span className="font-medium">Descripción:</span>
            <p className="text-gray-700">{solicitud.descripcion || 'Sin descripción'}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">{/* Cambiar estado de validación */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Resultado de la validación
            </label>
            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="revisado">Revisado - Aprobado</option>
              <option value="requiere_correccion">Requiere corrección</option>
            </select>
          </div>

          {/* Registrar comentarios de validación */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comentarios de validación *
            </label>
            <textarea
              value={comentarios}
              onChange={(e) => setComentarios(e.target.value)}
              rows={4}
              required
              placeholder="Ingrese sus comentarios sobre la revisión..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onCerrar}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !comentarios.trim()}
              className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg transition-all duration-200 disabled:opacity-50"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {loading ? 'Validando...' : 'Validar Solicitud'}
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
}