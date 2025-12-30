'use client';

interface RecentActivityProps {
  activities?: Array<{
    id: string;
    type: string;
    description: string;
    timestamp: string;
    user?: string;
  }>;
}

export function RecentActivity({ activities = [] }: RecentActivityProps) {
  const defaultActivities = [
    {
      id: '1',
      type: 'solicitud',
      description: 'Nueva solicitud de pago pendiente',
      timestamp: new Date().toISOString(),
      user: 'Sistema'
    },
    {
      id: '2',
      type: 'proveedor',
      description: 'Proveedor actualizado',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      user: 'Admin'
    }
  ];

  const displayActivities = activities.length > 0 ? activities : defaultActivities;

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'solicitud': return '📋';
      case 'proveedor': return '🏢';
      case 'usuario': return '👤';
      case 'pago': return '💰';
      default: return '📄';
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'solicitud': return 'bg-blue-100 text-blue-800';
      case 'proveedor': return 'bg-green-100 text-green-800';
      case 'usuario': return 'bg-purple-100 text-purple-800';
      case 'pago': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Actividad Reciente</h2>
      <div className="space-y-4">
        {displayActivities.slice(0, 5).map((activity) => (
          <div key={activity.id} className="flex items-start space-x-3">
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${getActivityColor(activity.type)}`}>
              <span className="text-sm">{getActivityIcon(activity.type)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900">{activity.description}</p>
              <p className="text-xs text-gray-500">
                {activity.user && `${activity.user} • `}
                {new Date(activity.timestamp).toLocaleString()}
              </p>
            </div>
          </div>
        ))}
        {displayActivities.length === 0 && (
          <div className="text-center py-4">
            <p className="text-gray-500">No hay actividad reciente</p>
          </div>
        )}
      </div>
    </div>
  );
}