// HU-017: Tarjetas de Métricas
'use client';

interface TarjetaMetricaProps {
  titulo: string;
  valor: number;
  icono: string;
  color: string;
  tendencia?: {
    valor: number;
    esPositiva: boolean;
  };
}

export default function TarjetaMetrica({ 
  titulo, 
  valor, 
  icono, 
  color,
  tendencia 
}: TarjetaMetricaProps) {
  const colores = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    yellow: 'from-yellow-500 to-yellow-600',
    red: 'from-red-500 to-red-600',
    purple: 'from-purple-500 to-purple-600',
    indigo: 'from-indigo-500 to-indigo-600'
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
      <div 
        className={`bg-gradient-to-r ${colores[color as keyof typeof colores]} p-4 rounded-t-lg`}
      >
        <div className="flex items-center justify-between">
          <span className="text-4xl">{icono}</span>
          <div className="text-right">
            <p className="text-white text-3xl font-bold">{valor}</p>
            <p className="text-white text-sm opacity-90">{titulo}</p>
          </div>
        </div>
      </div>
      
      {tendencia && (
        <div className="px-4 py-3 bg-gray-50 rounded-b-lg">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Última semana</span>
            <span className={`flex items-center gap-1 font-medium ${
              tendencia.esPositiva ? 'text-green-600' : 'text-red-600'
            }`}>
              {tendencia.esPositiva ? '↑' : '↓'} {tendencia.valor}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
