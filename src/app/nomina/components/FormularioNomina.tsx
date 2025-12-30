// HU-012: Formulario para crear nuevas nóminas
'use client';

import { useState, useEffect } from 'react';
import { useToast } from '../../../hooks';

interface FormularioNominaProps {
  onClose: () => void;
  onSuccess: () => void;
}

interface Empleado {
  _id: string;
  nombres: string;
  apellidos: string;
  cedula: string;
  cargo: string;
  departamento: string;
  sueldoBase: number;
}

export default function FormularioNomina({ onClose, onSuccess }: FormularioNominaProps) {
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    empleadoId: '',
    mes: new Date().getMonth() + 1,
    anio: new Date().getFullYear(),
    sueldoBase: '',
    horasExtras: { cantidad: 0, valorHora: 0 },
    bonificaciones: 0,
    observaciones: ''
  });

  // Función para calcular descuentos automáticos
  const calcularDescuentos = (sueldoBase: number) => {
    // IESS: 9.45% del sueldo base (empleado)
    const iess = sueldoBase * 0.0945;
    
    // Impuesto a la renta se calcula según tabla de ingresos
    let impuestoRenta = 0;
    if (sueldoBase > 11310) { // Valor aproximado para 2025
      impuestoRenta = (sueldoBase - 11310) * 0.05; // 5% sobre el exceso
    }
    
    return {
      iess: Math.round(iess * 100) / 100,
      impuestoRenta: Math.round(impuestoRenta * 100) / 100,
      prestamos: 0,
      otros: 0
    };
  };

  // Función para manejar cambio de empleado
  const handleEmpleadoChange = (empleadoId: string) => {
    const empleadoSeleccionado = empleados.find((emp) => emp._id === empleadoId);
    if (empleadoSeleccionado) {
      setFormData({ 
        ...formData, 
        empleadoId, 
        sueldoBase: empleadoSeleccionado.sueldoBase.toString()
      });
    } else {
      setFormData({ ...formData, empleadoId, sueldoBase: '' });
    }
  };

  useEffect(() => {
    cargarEmpleados();
  }, []);

  const cargarEmpleados = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/empleados', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setEmpleados(data.data || []);
      }
    } catch (error) {
      console.error('Error al cargar empleados:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.empleadoId || !formData.sueldoBase) {
      showToast('Completa todos los campos requeridos');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // Calcular descuentos automáticamente
      const sueldoBase = parseFloat(formData.sueldoBase);
      const descuentos = calcularDescuentos(sueldoBase);
      
      const response = await fetch('/api/nomina', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          empleadoId: formData.empleadoId,
          periodo: { mes: parseInt(formData.mes.toString()), anio: parseInt(formData.anio.toString()) },
          sueldoBase: sueldoBase,
          horasExtras: { cantidad: formData.horasExtras?.cantidad || 0, valorHora: formData.horasExtras?.valorHora || 0 },
          bonificaciones: formData.bonificaciones || 0,
          descuentos: descuentos,
          observaciones: formData.observaciones || ''
        })
      });

      if (response.ok) {
        onSuccess();
      } else {
        const errorData = await response.json();
        showToast(`Error: ${errorData.message}`);
      }
    } catch {
      showToast('Error al crear la nómina');
    } finally {
      setLoading(false);
    }
  };

  const MESES = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-screen overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">
              Procesar Nómina
            </h3>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-xl font-semibold"
            >
              ×
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-4">
          <form id="nomina-form" onSubmit={handleSubmit} className="space-y-4">
            {/* Información básica */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Empleado <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.empleadoId}
                  onChange={(e) => handleEmpleadoChange(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                >
                  <option value="">Seleccionar empleado</option>
                  {empleados.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.nombres} {emp.apellidos} - {emp.cedula}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Sueldo Base <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.sueldoBase}
                  readOnly
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-black bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Selecciona un empleado"
                />
                <p className="text-xs text-black mt-1">Se carga automáticamente del empleado</p>
              </div>
            </div>

            {/* Período */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Mes
                </label>
                <select
                  value={formData.mes}
                  onChange={(e) => setFormData({ ...formData, mes: parseInt(e.target.value) })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {MESES.map((mes, index) => (
                    <option key={index + 1} value={index + 1}>
                      {mes}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-black mb-2">
                  Año
                </label>
                <select
                  value={formData.anio}
                  onChange={(e) => setFormData({ ...formData, anio: parseInt(e.target.value) })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {Array.from({ length: 3 }, (_, i) => new Date().getFullYear() + i).map(year => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Horas Extras */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Horas Extras (Cantidad)
                </label>
                <input
                  type="number"
                  value={formData.horasExtras?.cantidad || 0}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    horasExtras: { 
                      ...formData.horasExtras, 
                      cantidad: parseInt(e.target.value) || 0 
                    }
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Valor por Hora Extra
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.horasExtras?.valorHora || 0}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    horasExtras: { 
                      ...formData.horasExtras, 
                      valorHora: parseFloat(e.target.value) || 0 
                    }
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Bonificaciones */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bonificaciones
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.bonificaciones}
                onChange={(e) => setFormData({ ...formData, bonificaciones: parseFloat(e.target.value) || 0 })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="0.00"
              />
            </div>

            {/* Observaciones */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Observaciones
              </label>
              <textarea
                value={formData.observaciones}
                onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                rows={3}
                placeholder="Observaciones adicionales (opcional)..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Resumen de Cálculos */}
            {formData.sueldoBase && (
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h4 className="text-sm font-medium text-black mb-3">Resumen de Cálculos</h4>
                {(() => {
                  const sueldoBase = parseFloat(formData.sueldoBase) || 0;
                  const horasExtrasTotal = (formData.horasExtras?.cantidad || 0) * (formData.horasExtras?.valorHora || 0);
                  const bonificaciones = formData.bonificaciones || 0;
                  const totalIngresos = sueldoBase + horasExtrasTotal + bonificaciones;
                  
                  const descuentos = calcularDescuentos(sueldoBase);
                  const totalDescuentos = descuentos.iess + descuentos.impuestoRenta + descuentos.prestamos + descuentos.otros;
                  const sueldoNeto = totalIngresos - totalDescuentos;

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-black">
                      <div>
                        <h5 className="font-medium text-black mb-2">Ingresos</h5>
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span>Sueldo Base:</span>
                            <span>${sueldoBase.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Horas Extras:</span>
                            <span>${horasExtrasTotal.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Bonificaciones:</span>
                            <span>${bonificaciones.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between font-medium text-black border-t pt-1">
                            <span>Total Ingresos:</span>
                            <span>${totalIngresos.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h5 className="font-medium text-black mb-2">Descuentos</h5>
                        <div className="space-y-1">
                          <div className="flex justify-between">
                            <span>IESS (9.45%):</span>
                            <span>${descuentos.iess.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Imp. Renta:</span>
                            <span>${descuentos.impuestoRenta.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Préstamos:</span>
                            <span>${descuentos.prestamos.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Otros:</span>
                            <span>${descuentos.otros.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between font-medium text-black border-t pt-1">
                            <span>Total Descuentos:</span>
                            <span>${totalDescuentos.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h5 className="font-medium text-black mb-2">Resultado</h5>
                        <div className="bg-white p-3 rounded border">
                          <div className="text-center">
                            <p className="text-xs text-black">Sueldo Neto</p>
                            <p className="text-xl font-bold text-black">
                              ${sueldoNeto.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </form>
        </div>

        {/* Footer con botones */}
        <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors font-medium"
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="nomina-form"
            disabled={loading}
            className="px-6 py-2 bg-indigo-900 hover:bg-indigo-800 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center shadow-lg transition-all duration-200 font-medium"
          >
            {loading && (
              <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )}
            {loading ? 'Creando...' : 'Crear Nómina'}
          </button>
        </div>
      </div>
    </div>
  );
}