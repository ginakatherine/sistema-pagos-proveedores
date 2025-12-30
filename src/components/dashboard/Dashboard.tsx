// HU-002: Dashboard Principal - Componente de estadísticas resumidas
'use client';

interface StatsCardProps {
  title: string;
  value: string | number;
  color: string;
  icon: string;
}

export function StatsCard({ title, value, color, icon }: StatsCardProps) {
  const colorClasses = {
    purple: 'from-purple-500 to-purple-600',
    green: 'from-green-500 to-green-600', 
    blue: 'from-blue-500 to-blue-600',
    red: 'from-red-500 to-red-600',
    yellow: 'from-yellow-500 to-yellow-600'
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className={`bg-gradient-to-r ${colorClasses[color as keyof typeof colorClasses] || 'from-gray-500 to-gray-600'} p-4`}>
        <div className="flex items-center justify-between">
          <span className="text-2xl">{icon}</span>
          <div className="text-right">
            <p className="text-white text-2xl font-bold">{value}</p>
            <p className="text-white text-sm opacity-90">{title}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// HU1 - Componente contenedor de estadísticas
interface DashboardStatsProps {
  stats: {
    pendientes: number;
    proveedores: number;
    totalPagado: number;
    usuarios: number;
  };
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatsCard
        title="Solicitudes Pendientes"
        value={stats.pendientes}
        color="purple"
        icon="📋"
      />
      
      <StatsCard
        title="Proveedores Activos"
        value={stats.proveedores}
        color="green"
        icon="🏢"
      />
      
      <StatsCard
        title="Total Pagado (USD)"
        value={`$${stats.totalPagado.toLocaleString()}`}
        color="blue"
        icon="💰"
      />
      
      <StatsCard
        title="Usuarios del Sistema"
        value={stats.usuarios}
        color="yellow"
        icon="👥"
      />
    </div>
  );
}
