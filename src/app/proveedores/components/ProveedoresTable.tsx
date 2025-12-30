'use client';

import { useState } from 'react';
import { Proveedor } from '../../../types';
import { tienePermiso } from '../../../utils/permisos';
import { useAuth } from '../../../contexts/AuthContext';
import GestionDocumentosCompacto from './GestionDocumentosCompacto';
import VerExpediente from './VerExpediente';

interface ProveedoresTableProps {
  proveedores: Proveedor[];
  loading: boolean;
  onEdit: (proveedor: Proveedor) => void;
  onDelete: (id: string) => void;
}

export function ProveedoresTable({ proveedores, loading, onEdit, onDelete }: ProveedoresTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [documentosModalOpen, setDocumentosModalOpen] = useState(false);
  const [selectedProveedorDocumentos, setSelectedProveedorDocumentos] = useState<Proveedor | null>(null);
  const [expedienteModalOpen, setExpedienteModalOpen] = useState(false);
  const [selectedProveedorExpediente, setSelectedProveedorExpediente] = useState<Proveedor | null>(null);
  const { user } = useAuth();

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  const filteredProveedores = proveedores.filter((proveedor) =>
    proveedor.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    proveedor.rfc?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    proveedor.ruc?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    proveedor.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // HU-009: Función para visualizar expediente directamente
  const handleVisualizarExpediente = (proveedor: Proveedor) => {
    setSelectedProveedorExpediente(proveedor);
    setExpedienteModalOpen(true);
  };

  // HU-009: Función para gestión completa (desde botón de acciones)
  const handleGestionDocumentos = (proveedor: Proveedor) => {
    setSelectedProveedorDocumentos(proveedor);
    setDocumentosModalOpen(true);
  };

  // HU-009: Función para cerrar gestión de documentos
  const handleCerrarDocumentos = () => {
    setDocumentosModalOpen(false);
    setSelectedProveedorDocumentos(null);
  };

  // Función para cerrar expediente
  const handleCerrarExpediente = () => {
    setExpedienteModalOpen(false);
    setSelectedProveedorExpediente(null);
  };

  return (
    <div>
      {/* Barra de búsqueda */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">
            Lista de Proveedores ({filteredProveedores.length})
          </h3>
          <input
            type="text"
            placeholder="Buscar proveedores..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Tabla */}
      {filteredProveedores.length === 0 ? (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No hay proveedores</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm ? 'No se encontraron proveedores que coincidan con la búsqueda' : 'Comienza creando tu primer proveedor.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/50">
                <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                  Proveedor
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                  RFC/RUC
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                  Contacto
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">
                  Estado
                </th>
                <th className="px-6 py-3.5 text-center text-xs font-medium text-gray-600 uppercase tracking-wide">
                  Expediente
                </th>
                <th className="px-6 py-3.5 text-center text-xs font-medium text-gray-600 uppercase tracking-wide">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredProveedores.map((proveedor) => (
                <tr 
                  key={proveedor._id} 
                  className="hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {proveedor.nombre}
                      </div>
                      <div className="text-sm text-gray-500">
                        {proveedor.email || 'Sin email'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {proveedor.rfc || proveedor.ruc}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {proveedor.contactoPrincipal?.nombre || proveedor.contacto || 'Sin contacto'}
                    </div>
                    <div className="text-sm text-gray-500">
                      {proveedor.telefono || 'Sin teléfono'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md ${
                      proveedor.activo 
                        ? 'bg-gray-100 text-gray-700' 
                        : 'bg-gray-50 text-gray-400'
                    }`}>
                      {proveedor.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  {/* HU-009: Columna de estado del expediente */}
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center">
                      {proveedor.documentos && proveedor.documentos.length > 0 ? (
                        <button
                          onClick={() => handleVisualizarExpediente(proveedor)}
                          className="text-xs hover:text-blue-600 cursor-pointer"
                          title="Ver expediente"
                        >
                          📁 {proveedor.documentos.length} Documento{proveedor.documentos.length > 1 ? 's' : ''}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleVisualizarExpediente(proveedor)}
                          className="text-xs hover:text-blue-600 cursor-pointer"
                          title="Crear expediente"
                        >
                          📄 Sin Documento
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center space-x-2">
                      {/* HU-009: Botón para gestionar documentos (solo supervisores) */}
                      {user && user.rol === 2 && (
                        <button
                          onClick={() => handleGestionDocumentos(proveedor)}
                          className="inline-flex items-center justify-center w-8 h-8 bg-purple-50 hover:bg-purple-100 rounded transition-colors"
                          title="Gestionar documentos"
                        >
                          <svg className="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z" />
                            <path fillRule="evenodd" d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                      )}
                      {user && tienePermiso(user.rol, 'proveedores', 'ver') && !tienePermiso(user.rol, 'proveedores', 'editar') && (
                        <button
                          onClick={() => onEdit(proveedor)}
                          className="inline-flex items-center justify-center w-8 h-8 bg-green-50 hover:bg-green-100 rounded transition-colors"
                          title="Ver detalles"
                        >
                          <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                            <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                          </svg>
                        </button>
                      )}
                      {user && tienePermiso(user.rol, 'proveedores', 'editar') && (
                        <button
                          onClick={() => onEdit(proveedor)}
                          className="inline-flex items-center justify-center w-8 h-8 bg-blue-50 hover:bg-blue-100 rounded transition-colors"
                          title="Editar"
                        >
                          <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.828-2.828z" />
                          </svg>
                        </button>
                      )}
                      {user && tienePermiso(user.rol, 'proveedores', 'eliminar') && (
                        <button
                          onClick={() => proveedor._id && onDelete(proveedor._id)}
                          className="inline-flex items-center justify-center w-8 h-8 bg-red-50 hover:bg-red-100 rounded transition-colors"
                          title="Eliminar"
                        >
                          <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9zM4 5a2 2 0 012-2h8a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 112 0v4a1 1 0 11-2 0V9zm4 0a1 1 0 112 0v4a1 1 0 11-2 0V9z" clipRule="evenodd" />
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

      {/* HU-009: Modal de gestión de documentos */}
      {documentosModalOpen && selectedProveedorDocumentos && (
        <GestionDocumentosCompacto
          proveedor={selectedProveedorDocumentos}
          onCerrar={handleCerrarDocumentos}
        />
      )}

      {/* Modal simple para ver expediente */}
      {expedienteModalOpen && selectedProveedorExpediente && (
        <VerExpediente
          proveedor={selectedProveedorExpediente}
          onCerrar={handleCerrarExpediente}
        />
      )}
    </div>
  );
}