'use client';

import { useState } from 'react';
import { Empleado } from '../../../types';
import { tienePermiso } from '../../../utils/permisos';
import { useAuth } from '../../../contexts/AuthContext';

interface EmpleadosTableProps {
  empleados: Empleado[];
  loading: boolean;
  onEdit: (empleado: Empleado) => void;
  onGenerarNomina: (empleado: Empleado) => void;
}

export function EmpleadosTable({ empleados, loading, onEdit, onGenerarNomina }: EmpleadosTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();

  const filteredEmpleados = empleados.filter(empleado =>
    empleado.nombres.toLowerCase().includes(searchTerm.toLowerCase()) ||
    empleado.apellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
    empleado.cedula.includes(searchTerm) ||
    empleado.cargo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    empleado.departamento.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Búsqueda */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Buscar por nombre, cédula, cargo o departamento..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {filteredEmpleados.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            {searchTerm ? 'No se encontraron empleados que coincidan con la búsqueda' : 'No hay empleados registrados'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/50">
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                    Empleado
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                    Cédula
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                    Cargo
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                    Departamento
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                    Sueldo Base
                  </th>
                  <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                    Estado
                  </th>
                  <th className="px-6 py-3.5 text-center text-xs font-medium text-gray-600 uppercase tracking-wide">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredEmpleados.map((empleado) => (
                  <tr 
                    key={empleado._id} 
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {empleado.nombres} {empleado.apellidos}
                        </div>
                        <div className="text-sm text-gray-500">{empleado.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {empleado.cedula}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {empleado.cargo}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {empleado.departamento}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      ${empleado.sueldoBase?.toLocaleString() || 0}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md ${
                        empleado.activo 
                          ? 'bg-gray-100 text-gray-700' 
                          : 'bg-gray-50 text-gray-400'
                      }`}>
                        {empleado.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center space-x-2">
                        {user && tienePermiso(user.rol, 'empleados', 'ver') && !tienePermiso(user.rol, 'empleados', 'editar') && (
                          <button
                            onClick={() => onEdit(empleado)}
                            className="inline-flex items-center justify-center w-8 h-8 bg-green-50 hover:bg-green-100 rounded transition-colors"
                            title="Ver detalles"
                          >
                            <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                              <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                            </svg>
                          </button>
                        )}
                        {user && tienePermiso(user.rol, 'empleados', 'editar') && (
                          <button
                            onClick={() => onEdit(empleado)}
                            className="inline-flex items-center justify-center w-8 h-8 bg-blue-50 hover:bg-blue-100 rounded transition-colors"
                            title="Editar"
                          >
                            <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.828-2.828z" />
                            </svg>
                          </button>
                        )}
                        {user && tienePermiso(user.rol, 'nomina', 'crear') && (
                          <button
                            onClick={() => onGenerarNomina(empleado)}
                            className="inline-flex items-center justify-center w-8 h-8 bg-orange-50 hover:bg-orange-100 rounded transition-colors"
                            title="Generar Nómina"
                          >
                            <svg className="w-4 h-4 text-orange-600" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}