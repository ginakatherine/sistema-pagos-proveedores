'use client';

import { LogAuditoria } from '../../../types';

interface EstadisticasAuditoriaProps {
  logs: LogAuditoria[];
  loading: boolean;
}

export function EstadisticasAuditoria({ logs, loading }: EstadisticasAuditoriaProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map((i) => (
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

  // Calcular estadísticas
  const totalLogs = logs.length;
  const logsInfo = logs.filter(log => (log.nivel === 'INFO' || (!log.nivel && log.accion.includes('LOGIN')))).length;
  const logsWarning = logs.filter(log => (log.nivel === 'WARNING' || (!log.nivel && log.accion.includes('UPDATE')))).length;
  const logsError = logs.filter(log => (log.nivel === 'ERROR' || log.nivel === 'CRITICAL' || (!log.nivel && log.accion.includes('DELETE')))).length;

  // Acciones más comunes
  const accionesCounts = logs.reduce((acc, log) => {
    acc[log.accion] = (acc[log.accion] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const accionMasComun = Object.entries(accionesCounts)
    .sort(([,a], [,b]) => b - a)[0];

  // Usuarios más activos
  const usuariosCounts = logs.reduce((acc, log) => {
    const usuario = typeof log.usuario === 'string' ? log.usuario : 'Usuario desconocido';
    acc[usuario] = (acc[usuario] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const usuarioMasActivo = Object.entries(usuariosCounts)
    .sort(([,a], [,b]) => b - a)[0];

  const stats = [
    {
      title: 'Total de Registros',
      value: totalLogs,
      icon: '📊',
      color: 'bg-blue-500',
      description: 'Registros en el período'
    },
    {
      title: 'Eventos de Información',
      value: logsInfo,
      icon: '✅',
      color: 'bg-green-500',
      description: 'Operaciones exitosas'
    },
    {
      title: 'Advertencias',
      value: logsWarning,
      icon: '⚠️',
      color: 'bg-yellow-500',
      description: 'Eventos de advertencia'
    },
    {
      title: 'Errores',
      value: logsError,
      icon: '❌',
      color: 'bg-red-500',
      description: 'Errores y eventos críticos'
    }
  ];

  return (
    <div className="space-y-6 mb-8">
      {/* Estadísticas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`w-8 h-8 ${stat.color} rounded-full flex items-center justify-center`}>
                    <span className="text-white text-lg">{stat.icon}</span>
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.title}
                    </dt>
                    <dd className="text-2xl font-bold text-gray-900">
                      {stat.value}
                    </dd>
                    <dd className="text-xs text-gray-400">
                      {stat.description}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Información adicional */}
      {totalLogs > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <h3 className="text-lg font-medium text-gray-900 mb-3">Actividad Destacada</h3>
              <div className="space-y-3">
                {accionMasComun && (
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-gray-900">Acción más frecuente</div>
                      <div className="text-sm text-gray-600">
                        {accionMasComun[0].replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                      </div>
                    </div>
                    <div className="text-lg font-bold text-blue-600">
                      {accionMasComun[1]}
                    </div>
                  </div>
                )}
                
                {usuarioMasActivo && (
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-gray-900">Usuario más activo</div>
                      <div className="text-sm text-gray-600">{usuarioMasActivo[0]}</div>
                    </div>
                    <div className="text-lg font-bold text-green-600">
                      {usuarioMasActivo[1]} acciones
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <h3 className="text-lg font-medium text-gray-900 mb-3">Distribución por Nivel</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Información</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full" 
                        style={{ width: `${totalLogs > 0 ? (logsInfo / totalLogs) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{logsInfo}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Advertencias</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-yellow-500 h-2 rounded-full" 
                        style={{ width: `${totalLogs > 0 ? (logsWarning / totalLogs) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{logsWarning}</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Errores</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-red-500 h-2 rounded-full" 
                        style={{ width: `${totalLogs > 0 ? (logsError / totalLogs) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{logsError}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}