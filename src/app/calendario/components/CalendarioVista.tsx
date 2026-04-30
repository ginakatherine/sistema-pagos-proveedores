// HU-016: Componente Calendario
'use client';

import { useState } from 'react';
import { EventoCalendario } from '../../../types';

interface CalendarioVistaProps {
  eventos: EventoCalendario[];
  mes: number;
  anio: number;
  onCambiarMes: (mes: number, anio: number) => void;
}

export default function CalendarioVista({ 
  eventos, 
  mes, 
  anio, 
  onCambiarMes 
}: CalendarioVistaProps) {
  const [vistaActual, setVistaActual] = useState<'mes' | 'semana'>('mes');

  const nombresMeses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  const primerDia = new Date(anio, mes - 1, 1).getDay();
  const diasEnMes = new Date(anio, mes, 0).getDate();
  
  const dias = [];
  for (let i = 0; i < primerDia; i++) {
    dias.push(null);
  }
  for (let i = 1; i <= diasEnMes; i++) {
    dias.push(i);
  }

  const cambiarMes = (direccion: number) => {
    let nuevoMes = mes + direccion;
    let nuevoAnio = anio;
    
    if (nuevoMes > 12) {
      nuevoMes = 1;
      nuevoAnio++;
    } else if (nuevoMes < 1) {
      nuevoMes = 12;
      nuevoAnio--;
    }
    
    onCambiarMes(nuevoMes, nuevoAnio);
  };

  const obtenerEventosDia = (dia: number) => {
    return eventos.filter(e => {
      // Comparar en hora local para evitar desfase de zona horaria
      const fecha = new Date(e.fecha);
      const localDate = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000);
      return localDate.getUTCDate() === dia &&
             localDate.getUTCMonth() === mes - 1 &&
             localDate.getUTCFullYear() === anio;
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => cambiarMes(-1)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            ←
          </button>
          <h2 className="text-xl font-bold text-gray-900">
            {nombresMeses[mes - 1]} {anio}
          </h2>
          <button
            onClick={() => cambiarMes(1)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            →
          </button>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setVistaActual('mes')}
            className={`px-4 py-2 rounded-lg shadow-lg transition-all duration-200 ${
              vistaActual === 'mes' 
                ? 'bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Mes
          </button>
          <button
            onClick={() => setVistaActual('semana')}
            className={`px-4 py-2 rounded-lg shadow-lg transition-all duration-200 ${
              vistaActual === 'semana' 
                ? 'bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Semana
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {diasSemana.map(dia => (
          <div key={dia} className="text-center font-semibold text-gray-700 py-2">
            {dia}
          </div>
        ))}

        {dias.map((dia, idx) => {
          const eventosDia = dia ? obtenerEventosDia(dia) : [];
          const esHoy = dia && 
            new Date().getDate() === dia && 
            new Date().getMonth() === mes - 1 && 
            new Date().getFullYear() === anio;

          return (
            <div
              key={idx}
              className={`min-h-24 border rounded-lg p-2 ${
                !dia ? 'bg-gray-50' : 'bg-white hover:bg-gray-50'
              } ${esHoy ? 'border-indigo-600 border-2' : 'border-gray-200'}`}
            >
              {dia && (
                <>
                  <div className={`text-sm font-medium ${
                    esHoy ? 'text-indigo-600' : 'text-gray-700'
                  }`}>
                    {dia}
                  </div>
                  <div className="space-y-1 mt-1">
                    {eventosDia.slice(0, 3).map(evento => (
                      <div
                        key={evento.id}
                        className="text-xs p-1 rounded truncate cursor-pointer"
                        style={{ backgroundColor: evento.color + '40' }}
                        title={evento.solicitud.descripcion}
                      >
                        {evento.solicitud.proveedor && 
                          typeof evento.solicitud.proveedor === 'object' &&
                          evento.solicitud.proveedor.nombre
                        }
                      </div>
                    ))}
                    {eventosDia.length > 3 && (
                      <div className="text-xs text-gray-500">
                        +{eventosDia.length - 3} más
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
