// HU-015: Auditoría y Registro
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface AuditoriaRegistroProps {
  configuracion: Record<string, unknown>;
}

export default function AuditoriaRegistro({ configuracion }: AuditoriaRegistroProps) {
  const router = useRouter();
  const [auditoria, setAuditoria] = useState({
    nivelAuditoria: (configuracion?.nivelAuditoria as string) || 'completo',
    retencionDias: (configuracion?.retencionDias as number) || 365,
    registroAccesos: (configuracion?.registroAccesos as boolean) ?? true,
    registroCambios: (configuracion?.registroCambios as boolean) ?? true,
    registroAprobaciones: (configuracion?.registroAprobaciones as boolean) ?? true,
    exportarCSV: (configuracion?.exportarCSV as boolean) ?? true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/configuracion', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(auditoria)
      });
      
      const result = await response.json();
      
      if (response.ok) {
        alert('Configuración de auditoría guardada exitosamente');
      } else {
        alert(`Error: ${result.message || 'No se pudo guardar la configuración'}`);
      }
    } catch {
      alert('Error al guardar la configuración');
    }
  };

  const handleVerLogs = () => {
    router.push('/auditoria');
  };

  const handleExportarCSV = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/auditoria?export=true', {
        headers: { 
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const result = await response.json();
        
        if (result.success && result.data && result.data.length > 0) {
          // Convertir los datos a CSV
          const logs = result.data;
          const csvHeaders = 'Fecha,Usuario,Acción,Entidad,Detalles,IP\n';
          const csvData = logs.map((log: { timestamp: string; usuario?: string; accion?: string; entidad?: string; detalles?: string; ip?: string }) => {
            const fecha = new Date(log.timestamp).toLocaleString();
            const usuario = log.usuario || 'Sistema';
            const accion = log.accion || '';
            const entidad = log.entidad || '';
            const detalles = (log.detalles || '').replace(/,/g, ';'); // Reemplazar comas
            const ip = log.ip || '';
            return `"${fecha}","${usuario}","${accion}","${entidad}","${detalles}","${ip}"`;
          }).join('\n');
          
          const csvContent = csvHeaders + csvData;
          const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.style.display = 'none';
          a.href = url;
          a.download = `auditoria_${new Date().toISOString().split('T')[0]}.csv`;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
          alert(`Archivo CSV descargado exitosamente (${logs.length} registros)`);
        } else {
          // Crear CSV vacío con solo headers
          const csvHeaders = 'Fecha,Usuario,Acción,Entidad,Detalles,IP\n';
          const csvContent = csvHeaders + '"No hay datos de auditoría disponibles","","","","",""';
          const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.style.display = 'none';
          a.href = url;
          a.download = `auditoria_vacio_${new Date().toISOString().split('T')[0]}.csv`;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
          alert('CSV descargado. No hay datos de auditoría disponibles en el sistema.');
        }
      } else {
        const errorData = await response.json();
        alert(`Error al exportar: ${errorData.message || 'Error desconocido'}`);
      }
    } catch {
      alert('Error al generar el archivo CSV. Verifique la conexión.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Auditoría y Registro</h3>
        <p className="text-sm text-gray-500">Registro y trazabilidad de actividades</p>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Configuración de Auditoría</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-black mb-1">Nivel de Auditoría</label>
              <select
                value={auditoria.nivelAuditoria}
                onChange={(e) => setAuditoria({...auditoria, nivelAuditoria: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                <option value="basico">Básico</option>
                <option value="completo">Completo</option>
                <option value="avanzado">Avanzado</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">Retención (días)</label>
              <input
                type="number"
                value={auditoria.retencionDias}
                onChange={(e) => setAuditoria({...auditoria, retencionDias: Number(e.target.value)})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Tipos de Registro</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm text-black">Accesos al sistema</label>
              <input
                type="checkbox"
                checked={auditoria.registroAccesos}
                onChange={(e) => setAuditoria({...auditoria, registroAccesos: e.target.checked})}
                className="h-4 w-4 text-indigo-600"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm text-black">Cambios en datos</label>
              <input
                type="checkbox"
                checked={auditoria.registroCambios}
                onChange={(e) => setAuditoria({...auditoria, registroCambios: e.target.checked})}
                className="h-4 w-4 text-indigo-600"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm text-black">Aprobaciones</label>
              <input
                type="checkbox"
                checked={auditoria.registroAprobaciones}
                onChange={(e) => setAuditoria({...auditoria, registroAprobaciones: e.target.checked})}
                className="h-4 w-4 text-indigo-600"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-gray-200 flex justify-between items-center">
        <div className="flex space-x-2">
          <button 
            type="button" 
            onClick={handleVerLogs}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center gap-2"
          >
            Ver Logs
          </button>
          <button 
            type="button" 
            onClick={handleExportarCSV}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center gap-2"
          >
            Exportar CSV
          </button>
        </div>
        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-medium">
          Guardar Configuración
        </button>
      </div>
    </form>
  );
}
