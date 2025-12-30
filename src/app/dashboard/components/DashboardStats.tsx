'use client';

import Link from 'next/link';
import { useDashboard } from '@/hooks';

export function DashboardStats() {
  const { stats, loading, error } = useDashboard();

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-8 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
        Error al cargar estadísticas: {error}
      </div>
    );
  }
  const cards = [
    {
      title: 'Proveedores Activos',
      value: stats.totalProveedores,
      icon: '👥',
      link: '/proveedores'
    },
    {
      title: 'Solicitudes Pendientes',
      value: stats.solicitudesPendientes,
      icon: '📋',
      link: '/solicitudes'
    },
    {
      title: 'Usuarios del Sistema',
      value: stats.totalUsuarios,
      icon: '👤',
      link: '/usuarios'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {cards.map((card, index) => (
        <Link key={index} href={card.link}>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 hover:shadow-md transition-all duration-200 cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="text-4xl">
                {card.icon}
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-1">{card.title}</h3>
                <p className="text-3xl font-bold text-gray-900">{card.value}</p>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}