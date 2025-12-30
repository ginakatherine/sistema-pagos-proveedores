// HU-001, HU-002: Tabla de usuarios con funciones CRUD
'use client';

import Link from 'next/link';

interface Usuario {
  _id: string;
  nombre: string;
  email: string;
  rol: number;
  activo: boolean;
  createdAt: string;
}

interface UsuarioTableProps {
  usuarios: Usuario[];
  loading: boolean;
}

export default function UsuarioTable({ usuarios, loading }: UsuarioTableProps) {
  
  const getRolName = (rol: number) => {
    switch (rol) {
      case 0: return 'Administrador';
      case 1: return 'Usuario';
      case 2: return 'Supervisor';
      default: return 'Usuario';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando usuarios...</p>
          </div>
        </div>
      </div>
    );
  }

  if (usuarios.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center py-8">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No hay usuarios</h3>
          <p className="mt-1 text-sm text-gray-500">
            No se encontraron usuarios registrados.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Barra de búsqueda */}
      <div className="mb-4 flex justify-end">
        <input
          type="text"
          placeholder="Search..."
          className="px-3 py-2 border border-gray-300 rounded-md w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Tabla con diseño profesional y limpio */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-200">
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">USUARIO</th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">EMAIL</th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">ROL</th>
              <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wide">ESTADO</th>
              <th className="px-6 py-3.5 text-center text-xs font-medium text-gray-600 uppercase tracking-wide">ACCIONES</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {usuarios.map((usuario) => (
              <tr key={usuario._id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                  {usuario.nombre}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {usuario.email}
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900">
                    {getRolName(usuario.rol)}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md ${
                    usuario.activo 
                      ? 'bg-gray-100 text-gray-700' 
                      : 'bg-gray-50 text-gray-400'
                  }`}>
                    {usuario.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex justify-center space-x-2">
                    <Link href={`/usuarios/editar/${usuario._id}`}>
                      <button 
                        className="inline-flex items-center justify-center w-8 h-8 bg-blue-50 hover:bg-blue-100 rounded transition-colors"
                        title="Editar"
                      >
                        <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.828-2.828z" />
                        </svg>
                      </button>
                    </Link>
                    <Link href={`/usuarios/eliminar/${usuario._id}`}>
                      <button 
                        className="inline-flex items-center justify-center w-8 h-8 bg-red-50 hover:bg-red-100 rounded transition-colors"
                        title="Eliminar"
                      >
                        <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9zM4 5a2 2 0 012-2h8a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 112 0v4a1 1 0 11-2 0V9zm4 0a1 1 0 112 0v4a1 1 0 11-2 0V9z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
