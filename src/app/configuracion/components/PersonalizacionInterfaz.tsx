// HU-015: Personalización de Interfaz
'use client';

import { useState } from 'react';
import Image from 'next/image';

interface PersonalizacionInterfazProps {
  configuracion: Record<string, unknown>;
}

export default function PersonalizacionInterfaz({ configuracion }: PersonalizacionInterfazProps) {
  const [personalizacion, setPersonalizacion] = useState({
    logoUrl: (configuracion?.logoUrl as string) || '',
    colorPrimario: (configuracion?.colorPrimario as string) || '#4F46E5',
    pieReportes: (configuracion?.pieReportes as string) || 'Generado por Sistema de Pagos a Proveedores',
    mostrarLogo: (configuracion?.mostrarLogo as boolean) ?? true
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const logoUrl = event.target?.result as string;
        setPersonalizacion({...personalizacion, logoUrl});
      };
      reader.readAsDataURL(file);
    }
  };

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
        body: JSON.stringify(personalizacion)
      });
      
      const result = await response.json();
      
      if (response.ok) {
        alert('Personalización guardada exitosamente');
      } else {
        alert(`Error: ${result.message || 'No se pudo guardar la configuración'}`);
      }
    } catch {
      alert('Error al guardar la configuración');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Personalización de Interfaz</h3>
        <p className="text-sm text-gray-500">Apariencia y branding del sistema</p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Logo y Branding</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-black mb-1">Subir Logo</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
              {personalizacion.logoUrl && (
                <div className="mt-2">
                  <Image 
                    src={personalizacion.logoUrl} 
                    alt="Logo preview" 
                    width={64} 
                    height={64} 
                    className="h-16 w-auto" 
                  />
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-black mb-1">URL del Logo (opcional)</label>
              <input
                type="url"
                value={personalizacion.logoUrl}
                onChange={(e) => setPersonalizacion({...personalizacion, logoUrl: e.target.value})}
                placeholder="https://ejemplo.com/logo.png"
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={personalizacion.mostrarLogo}
                onChange={(e) => setPersonalizacion({...personalizacion, mostrarLogo: e.target.checked})}
                className="h-4 w-4 text-indigo-600"
              />
              <label className="text-sm text-black">Mostrar logo en login</label>
            </div>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">Configuración de Reportes</h4>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-black mb-1">Pie de Página</label>
              <input
                type="text"
                value={personalizacion.pieReportes}
                onChange={(e) => setPersonalizacion({...personalizacion, pieReportes: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                checked={personalizacion.mostrarLogo}
                onChange={(e) => setPersonalizacion({...personalizacion, mostrarLogo: e.target.checked})}
                className="h-4 w-4 text-indigo-600"
              />
              <label className="text-sm text-black">Incluir logo en reportes PDF</label>
            </div>
          </div>
        </div>
        </div>
        
        <div className="pt-6 border-t border-gray-200 flex justify-end">
          <button 
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
          >
            Guardar Configuración
          </button>
        </div>
      </form>
    </div>
  );
}
