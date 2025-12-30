'use client';

import { Proveedor } from '../../../types';

interface ProveedoresStatsProps {
  proveedores: Proveedor[];
  loading: boolean;
}

export function ProveedoresStats({ proveedores, loading }: ProveedoresStatsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white overflow-hidden shadow rounded-lg animate-pulse">
            <div className="p-5">
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-6 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const proveedoresActivos = proveedores.filter(p => p.activo).length;
  const proveedoresInactivos = proveedores.filter(p => !p.activo).length;
  const totalProveedores = proveedores.length;

  const stats = [
    {
      title: 'Total Proveedores',
      value: totalProveedores,
    },
    {
      title: 'Proveedores Activos',
      value: proveedoresActivos,
    },
    {
      title: 'Proveedores Inactivos',
      value: proveedoresInactivos,
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {stats.map((stat, index) => (
        <div key={index} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-5">
            <div className="flex items-center gap-4">
              <div className="text-3xl">
              </div>
              <div className="flex-1">
                <dt className="text-sm font-medium text-gray-600 mb-1">
                  {stat.title}
                </dt>
                <dd className="text-2xl font-bold text-gray-900">
                  {stat.value}
                </dd>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}