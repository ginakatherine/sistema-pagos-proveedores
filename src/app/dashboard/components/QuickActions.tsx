'use client';

interface QuickActionsProps {
  userRole: number;
}

export function QuickActions({ userRole }: QuickActionsProps) {
  const adminActions = [
    {
      title: 'Crear Usuario',
      description: 'Agregar nuevo usuario al sistema',
      icon: '👤',
      href: '/usuarios/crear',
      color: 'bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800'
    },
    {
      title: 'Nueva Solicitud',
      description: 'Crear solicitud de pago',
      icon: '📝',
      href: '/solicitudes',
      color: 'bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800'
    },
    {
      title: 'Registrar Proveedor',
      description: 'Agregar nuevo proveedor',
      icon: '🏢',
      href: '/proveedores/crear',
      color: 'bg-purple-600 hover:bg-purple-700'
    },
    {
      title: 'Configuración',
      description: 'Configurar sistema',
      icon: '⚙️',
      href: '/configuracion',
      color: 'bg-gray-600 hover:bg-gray-700'
    }
  ];

  const userActions = adminActions.filter(action => 
    !['Crear Usuario', 'Configuración'].includes(action.title)
  );

  const actions = userRole === 0 ? adminActions : userActions;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Acciones Rápidas</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action, index) => (
          <a
            key={index}
            href={action.href}
            className={`${action.color} text-white rounded-lg p-4 text-center transition-colors`}
          >
            <div className="text-2xl mb-2">{action.icon}</div>
            <h3 className="font-medium">{action.title}</h3>
            <p className="text-sm opacity-90 mt-1">{action.description}</p>
          </a>
        ))}
      </div>
    </div>
  );
}