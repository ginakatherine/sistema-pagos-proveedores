'use client';

import { useState, useEffect } from 'react';

interface Empleado {
  _id: string;
  nombres: string;
  apellidos: string;
  cedula: string;
  cargo?: string;
  sueldoBase?: number;
}

export interface NominaFormData {
  empleadoId: string;
  mes: number;
  anio: number;
  sueldoBase: number;
  horasExtras: { cantidad: number; valorHora: number };
  bonificaciones: number;
  descuentos: { iess: number; impuestoRenta: number; prestamos: number; otros: number };
  observaciones: string;
}

export interface NominaCalculos {
  totalIngresos: number;
  totalDescuentos: number;
  sueldoNeto: number;
}

interface Props {
  isOpen: boolean;
  empleados: Empleado[];
  onClose: () => void;
  onSubmit: (formData: NominaFormData, calculos: NominaCalculos) => Promise<void>;
}

const initialForm: NominaFormData = {
  empleadoId: '', mes: new Date().getMonth() + 1, anio: new Date().getFullYear(),
  sueldoBase: 0, horasExtras: { cantidad: 0, valorHora: 0 }, bonificaciones: 0,
  descuentos: { iess: 0, impuestoRenta: 0, prestamos: 0, otros: 0 }, observaciones: ''
};

export function ProcesarNominaModal({ isOpen, empleados, onClose, onSubmit }: Props) {
  const [formData, setFormData] = useState<NominaFormData>(initialForm);
  const [loading, setLoading] = useState(false);
  const [calculos, setCalculos] = useState<NominaCalculos>({ totalIngresos: 0, totalDescuentos: 0, sueldoNeto: 0 });

  // Calcular nómina automáticamente
  useEffect(() => {
    const horasExtrasTotal = formData.horasExtras.cantidad * formData.horasExtras.valorHora;
    const totalIngresos = formData.sueldoBase + horasExtrasTotal + formData.bonificaciones;
    const totalDescuentos = Object.values(formData.descuentos).reduce((sum, val) => sum + val, 0);
    
    setCalculos({
      totalIngresos,
      totalDescuentos,
      sueldoNeto: totalIngresos - totalDescuentos
    });
  }, [formData]);

  const handleEmpleadoChange = (empleadoId: string) => {
    const empleado = empleados.find(e => e._id === empleadoId);
    setFormData(prev => ({ ...prev, empleadoId, sueldoBase: empleado?.sueldoBase || 0 }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData, calculos);
      setFormData(initialForm);
      onClose();
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateNestedField = (parent: 'horasExtras' | 'descuentos', field: string, value: number) => {
    setFormData(prev => ({
      ...prev,
      [parent]: { ...(prev[parent] as Record<string, number>), [field]: value }
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Procesar Nómina</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Información básica */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Empleado</label>
                <select
                  value={formData.empleadoId}
                  onChange={(e) => handleEmpleadoChange(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  required
                >
                  <option value="">Seleccionar empleado</option>
                  {empleados.map(emp => (
                    <option key={emp._id} value={emp._id}>
                      {emp.nombres} {emp.apellidos} - {emp.cargo}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mes</label>
                <select
                  value={formData.mes}
                  onChange={(e) => updateField('mes', parseInt(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {new Date(0, i).toLocaleString('es', { month: 'long' })}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Año</label>
                <input
                  type="number"
                  value={formData.anio}
                  onChange={(e) => updateField('anio', parseInt(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  min="2020"
                  max="2030"
                />
              </div>
            </div>

            {/* Ingresos */}
            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Ingresos</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sueldo Base</label>
                  <input
                    type="number"
                    value={formData.sueldoBase}
                    onChange={(e) => updateField('sueldoBase', parseFloat(e.target.value) || 0)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Horas Extras</label>
                  <input
                    type="number"
                    value={formData.horasExtras.cantidad}
                    onChange={(e) => updateNestedField('horasExtras', 'cantidad', parseFloat(e.target.value) || 0)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    placeholder="Cantidad"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Valor por Hora</label>
                  <input
                    type="number"
                    value={formData.horasExtras.valorHora}
                    onChange={(e) => updateNestedField('horasExtras', 'valorHora', parseFloat(e.target.value) || 0)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Bonificaciones</label>
                  <input
                    type="number"
                    value={formData.bonificaciones}
                    onChange={(e) => updateField('bonificaciones', parseFloat(e.target.value) || 0)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    step="0.01"
                  />
                </div>
              </div>
            </div>

            {/* Descuentos */}
            <div className="border rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Descuentos</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.entries(formData.descuentos).map(([key, value]) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
                      {key === 'iess' ? 'IESS' : key.replace(/([A-Z])/g, ' $1')}
                    </label>
                    <input
                      type="number"
                      value={value}
                      onChange={(e) => updateNestedField('descuentos', key, parseFloat(e.target.value) || 0)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      step="0.01"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Resumen */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-black mb-4">Resumen</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-sm text-black">Total Ingresos</p>
                  <p className="text-xl font-bold text-black">${calculos.totalIngresos.toLocaleString()}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-black">Total Descuentos</p>
                  <p className="text-xl font-bold text-black">${calculos.totalDescuentos.toLocaleString()}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-black">Sueldo Neto</p>
                  <p className="text-xl font-bold text-black">${calculos.sueldoNeto.toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Observaciones */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Observaciones</label>
              <textarea
                value={formData.observaciones}
                onChange={(e) => updateField('observaciones', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                rows={3}
                placeholder="Observaciones adicionales..."
              />
            </div>

            {/* Botones */}
            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading || !formData.empleadoId}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'Procesando...' : 'Procesar Nómina'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}