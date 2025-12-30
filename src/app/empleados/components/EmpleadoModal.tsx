'use client';

import { useState, useEffect } from 'react';
import { Empleado } from '../../../types';
import { DEPARTAMENTOS_CONFIG, getSueldoBasePorDepartamento, getInfoDepartamento, getCargosPorDepartamento } from '../../../utils/departamentos';
import { tienePermiso } from '../../../utils/permisos';
import { useAuth } from '../../../contexts/AuthContext';

export interface EmpleadoFormData {
  cedula: string;
  nombres: string;
  apellidos: string;
  email: string;
  telefono: string;
  fechaIngreso: string;
  cargo: string;
  departamento: string;
  sueldoBase: string;
  tipoContrato: string;
}

interface EmpleadoModalProps {
  isOpen: boolean;
  empleado: Empleado | null;
  onClose: () => void;
  onSubmit: (formData: EmpleadoFormData, isEdit: boolean) => Promise<void>;
}

export function EmpleadoModal({ isOpen, empleado, onClose, onSubmit }: EmpleadoModalProps) {
  const { user } = useAuth();
  const canEdit = user && tienePermiso(user.rol, 'empleados', 'editar');
  
  const [formData, setFormData] = useState({
    cedula: '',
    nombres: '',
    apellidos: '',
    email: '',
    telefono: '',
    fechaIngreso: '',
    cargo: '',
    departamento: '',
    sueldoBase: '',
    tipoContrato: 'indefinido'
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (empleado) {
      setFormData({
        cedula: empleado.cedula,
        nombres: empleado.nombres,
        apellidos: empleado.apellidos,
        email: empleado.email,
        telefono: empleado.telefono || '',
        fechaIngreso: typeof empleado.fechaIngreso === 'string' 
          ? empleado.fechaIngreso.split('T')[0] 
          : empleado.fechaIngreso.toISOString().split('T')[0], // Formato fecha para input date
        cargo: empleado.cargo,
        departamento: empleado.departamento,
        sueldoBase: empleado.sueldoBase.toString(),
        tipoContrato: empleado.tipoContrato
      });
    } else {
      resetForm();
    }
  }, [empleado]);

  const resetForm = () => {
    setFormData({
      cedula: '',
      nombres: '',
      apellidos: '',
      email: '',
      telefono: '',
      fechaIngreso: '',
      cargo: '',
      departamento: '',
      sueldoBase: '',
      tipoContrato: 'indefinido'
    });
  };

  // HU-012: Función para manejar cambio de departamento y asignar sueldo automático
  const handleDepartamentoChange = (departamento: string) => {
    const sueldoBase = getSueldoBasePorDepartamento(departamento);
    setFormData({
      ...formData,
      departamento,
      cargo: '', // Limpiar cargo al cambiar departamento
      sueldoBase: sueldoBase.toString()
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(formData, !!empleado);
      resetForm();
      onClose();
    } catch (error) {
      console.error('Error al enviar formulario:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-90vh overflow-y-auto border border-gray-100">
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 px-6 py-4 text-white relative">
          <h2 className="text-lg font-semibold">
            {!canEdit ? 'Ver Empleado' : empleado ? 'Editar Empleado' : 'Nuevo Empleado'}
          </h2>
          <button 
            type="button" 
            onClick={onClose}
            className="absolute top-4 right-4 text-white hover:text-gray-200 text-xl font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
          >
            ×
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-6 space-y-5 bg-white">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cédula *
                </label>
              <input
                type="text"
                required
                pattern="[0-9]{10}"
                maxLength={10}
                value={formData.cedula}
                onChange={(e) => setFormData({...formData, cedula: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                placeholder="1234567890"
                disabled={loading}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombres *
              </label>
              <input
                type="text"
                required
                value={formData.nombres}
                onChange={(e) => setFormData({...formData, nombres: e.target.value})}
                readOnly={!canEdit}
                className={`w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors ${!canEdit ? 'bg-gray-50 cursor-default' : ''}`}
                placeholder="Ingrese los nombres"
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Apellidos *
              </label>
              <input
                type="text"
                required
                value={formData.apellidos}
                onChange={(e) => setFormData({...formData, apellidos: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                placeholder="Ingrese los apellidos"
                disabled={loading}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email *
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                placeholder="empleado@empresa.com"
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teléfono
              </label>
              <input
                type="tel"
                value={formData.telefono}
                onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                placeholder="0987654321"
                disabled={loading}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha Ingreso *
              </label>
              <input
                type="date"
                required
                value={formData.fechaIngreso}
                onChange={(e) => setFormData({...formData, fechaIngreso: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cargo *
              </label>
              {formData.departamento ? (
                <select
                  required
                  value={formData.cargo}
                  onChange={(e) => setFormData({...formData, cargo: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white"
                  disabled={loading}
                >
                  <option value="">Seleccione un cargo</option>
                  {getCargosPorDepartamento(formData.departamento).map((cargo) => (
                    <option key={cargo} value={cargo}>
                      {cargo}
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  disabled
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-500 bg-gray-100 cursor-not-allowed"
                >
                  <option value="">Primero seleccione un departamento</option>
                </select>
              )}
              {!formData.departamento && (
                <p className="mt-1 text-sm text-gray-500">
                  Seleccione primero un departamento para ver los cargos disponibles
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Departamento *
              </label>
              <select
                required
                value={formData.departamento}
                onChange={(e) => handleDepartamentoChange(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white"
                disabled={loading}
              >
                <option value="">Seleccione un departamento</option>
                {DEPARTAMENTOS_CONFIG.map((dept) => (
                  <option key={dept.nombre} value={dept.nombre}>
                    {dept.nombre} - ${dept.sueldoBase.toLocaleString()}
                  </option>
                ))}
              </select>
              {formData.departamento && (
                <p className="mt-1 text-sm text-gray-600">
                  {getInfoDepartamento(formData.departamento)?.descripcion}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sueldo Base * <span className="text-sm text-gray-500">(Asignado automáticamente)</span>
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={formData.sueldoBase}
                readOnly
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 bg-gray-50 cursor-not-allowed"
                placeholder="Se asigna según el departamento"
                disabled={loading}
              />
              {formData.departamento && formData.sueldoBase && (
                <p className="mt-1 text-sm text-green-600">
                  ✓ Sueldo asignado para {formData.departamento}: ${parseFloat(formData.sueldoBase).toLocaleString()}
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo Contrato *
              </label>
              <select
                required
                value={formData.tipoContrato}
                onChange={(e) => setFormData({...formData, tipoContrato: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white"
                disabled={loading}
              >
                <option value="indefinido">Indefinido</option>
                <option value="fijo">Fijo</option>
                <option value="temporal">Temporal</option>
              </select>
            </div>
          </div>
          </div>
          
          <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors font-medium"
              disabled={loading}
            >
              {canEdit ? 'Cancelar' : 'Cerrar'}
            </button>
            {canEdit && (
              <button
                type="submit"
                className="px-6 py-2 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-lg transition-all duration-200 font-medium flex items-center space-x-2"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Guardando...</span>
                  </>
                ) : (
                  <span>{empleado ? 'Actualizar Empleado' : 'Registrar Empleado'}</span>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
