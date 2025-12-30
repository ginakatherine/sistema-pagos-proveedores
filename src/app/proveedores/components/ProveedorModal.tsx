'use client';

import { useState, useEffect } from 'react';
import { Proveedor } from '../../../types';
import { tienePermiso } from '../../../utils/permisos';
import { useAuth } from '../../../contexts/AuthContext';

interface ProveedorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (proveedor: Omit<Proveedor, '_id' | 'fechaCreacion' | 'fechaActualizacion'>) => void;
  proveedor?: Proveedor | null;
  loading?: boolean;
}

export function ProveedorModal({ 
  isOpen, 
  onClose, 
  onSave, 
  proveedor, 
  loading = false 
}: ProveedorModalProps) {
  const { user } = useAuth();
  const canEdit = user && tienePermiso(user.rol, 'proveedores', 'editar');
  
  const [formData, setFormData] = useState({
    nombre: '',
    rfc: '',
    email: '',
    telefono: '',
    direccion: {
      calle: '',
      ciudad: '',
      estado: '',
      codigoPostal: '',
      pais: 'Ecuador'
    },
    cuentaBancaria: {
      numeroCuenta: '',
      banco: ''
    },
    contactoPrincipal: {
      nombre: '',
      puesto: '',
      email: '',
      telefono: ''
    },
    activo: true
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (proveedor) {
      setFormData({
        nombre: proveedor.nombre || '',
        rfc: proveedor.rfc || proveedor.ruc || '',
        email: proveedor.email || '',
        telefono: proveedor.telefono || '',
        direccion: {
          calle: proveedor.direccion?.calle || '',
          ciudad: proveedor.direccion?.ciudad || '',
          estado: proveedor.direccion?.estado || '',
          codigoPostal: proveedor.direccion?.codigoPostal || '',
          pais: proveedor.direccion?.pais || 'Ecuador'
        },
        cuentaBancaria: {
          numeroCuenta: proveedor.cuentaBancaria?.numeroCuenta || '',
          banco: proveedor.cuentaBancaria?.banco || ''
        },
        contactoPrincipal: {
          nombre: proveedor.contactoPrincipal?.nombre || proveedor.contacto || '',
          puesto: proveedor.contactoPrincipal?.puesto || '',
          email: proveedor.contactoPrincipal?.email || '',
          telefono: proveedor.contactoPrincipal?.telefono || ''
        },
        activo: proveedor.activo !== undefined ? proveedor.activo : true
      });
    } else {
      setFormData({
        nombre: '',
        rfc: '',
        email: '',
        telefono: '',
        direccion: {
          calle: '',
          ciudad: '',
          estado: '',
          codigoPostal: '',
          pais: 'Ecuador'
        },
        cuentaBancaria: {
          numeroCuenta: '',
          banco: ''
        },
        contactoPrincipal: {
          nombre: '',
          puesto: '',
          email: '',
          telefono: ''
        },
        activo: true
      });
    }
  }, [proveedor]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    if (!formData.rfc.trim()) {
      newErrors.rfc = 'El RUC es requerido';
    } else if (!/^[0-9]{13}$/.test(formData.rfc)) {
      newErrors.rfc = 'El RUC debe tener 13 dígitos';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'El email no tiene un formato válido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Convertir a formato compatible
    const proveedorData = {
      ...formData,
      ruc: formData.rfc, // Mapear rfc a ruc para compatibilidad
      contacto: formData.contactoPrincipal.nombre || formData.nombre // Mapear contacto
    };

    onSave(proveedorData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-100">
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 px-6 py-4 text-white relative">
          <h3 className="text-xl font-semibold">
            {!canEdit ? 'Ver Proveedor' : proveedor ? 'Editar Proveedor' : 'Nuevo Proveedor'}
          </h3>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white hover:text-gray-200 text-xl font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
            disabled={loading}
          >
            ×
          </button>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Información Básica */}
            <div className="border-b border-gray-200 pb-6">
              <h4 className="text-md font-medium text-gray-900 mb-4">Información Básica</h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                    readOnly={!canEdit}
                    className={`w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors ${
                      errors.nombre ? 'border-red-300' : ''
                    } ${!canEdit ? 'bg-gray-50 cursor-default' : ''}`}
                    placeholder="Nombre del proveedor"
                  />
                  {errors.nombre && <p className="mt-1 text-sm text-red-600">{errors.nombre}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    RUC *
                  </label>
                  <input
                    type="text"
                    value={formData.rfc}
                    onChange={(e) => setFormData({...formData, rfc: e.target.value})}
                    readOnly={!canEdit}
                    className={`w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors ${
                      errors.rfc ? 'border-red-300' : ''
                    } ${!canEdit ? 'bg-gray-50 cursor-default' : ''}`}
                    placeholder="1234567890001"
                    maxLength={13}
                  />
                  {errors.rfc && <p className="mt-1 text-sm text-red-600">{errors.rfc}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className={`mt-1 block w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
                      errors.email ? 'border-red-300' : ''
                    }`}
                    placeholder="email@ejemplo.com"
                  />
                  {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={formData.telefono}
                    onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="555-123-4567"
                  />
                </div>
              </div>
            </div>

            {/* Dirección */}
            <div className="border-b border-gray-200 pb-6">
              <h4 className="text-md font-medium text-gray-900 mb-4">Dirección</h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Calle
                  </label>
                  <input
                    type="text"
                    value={formData.direccion.calle}
                    onChange={(e) => setFormData({
                      ...formData,
                      direccion: {...formData.direccion, calle: e.target.value}
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="Calle y número"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Ciudad
                  </label>
                  <input
                    type="text"
                    value={formData.direccion.ciudad}
                    onChange={(e) => setFormData({
                      ...formData,
                      direccion: {...formData.direccion, ciudad: e.target.value}
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="Ciudad"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Estado
                  </label>
                  <input
                    type="text"
                    value={formData.direccion.estado}
                    onChange={(e) => setFormData({
                      ...formData,
                      direccion: {...formData.direccion, estado: e.target.value}
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="Estado"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Código Postal
                  </label>
                  <input
                    type="text"
                    value={formData.direccion.codigoPostal}
                    onChange={(e) => setFormData({
                      ...formData,
                      direccion: {...formData.direccion, codigoPostal: e.target.value}
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="12345"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    País
                  </label>
                  <input
                    type="text"
                    value={formData.direccion.pais}
                    onChange={(e) => setFormData({
                      ...formData,
                      direccion: {...formData.direccion, pais: e.target.value}
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="País"
                  />
                </div>
              </div>
            </div>

            {/* Información Bancaria */}
            <div className="border-b border-gray-200 pb-6">
              <h4 className="text-md font-medium text-gray-900 mb-4">Información Bancaria</h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Banco
                  </label>
                  <input
                    type="text"
                    value={formData.cuentaBancaria.banco}
                    onChange={(e) => setFormData({
                      ...formData,
                      cuentaBancaria: {...formData.cuentaBancaria, banco: e.target.value}
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="Nombre del banco"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Número de Cuenta
                  </label>
                  <input
                    type="text"
                    value={formData.cuentaBancaria.numeroCuenta}
                    onChange={(e) => setFormData({
                      ...formData,
                      cuentaBancaria: {...formData.cuentaBancaria, numeroCuenta: e.target.value}
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="Número de cuenta"
                  />
                </div>

              </div>
            </div>

            {/* Contacto Principal */}
            <div className="border-b border-gray-200 pb-6">
              <h4 className="text-md font-medium text-gray-900 mb-4">Contacto Principal</h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Nombre
                  </label>
                  <input
                    type="text"
                    value={formData.contactoPrincipal.nombre}
                    onChange={(e) => setFormData({
                      ...formData,
                      contactoPrincipal: {...formData.contactoPrincipal, nombre: e.target.value}
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="Nombre del contacto"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Puesto
                  </label>
                  <input
                    type="text"
                    value={formData.contactoPrincipal.puesto}
                    onChange={(e) => setFormData({
                      ...formData,
                      contactoPrincipal: {...formData.contactoPrincipal, puesto: e.target.value}
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="Puesto"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.contactoPrincipal.email}
                    onChange={(e) => setFormData({
                      ...formData,
                      contactoPrincipal: {...formData.contactoPrincipal, email: e.target.value}
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="email@ejemplo.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={formData.contactoPrincipal.telefono}
                    onChange={(e) => setFormData({
                      ...formData,
                      contactoPrincipal: {...formData.contactoPrincipal, telefono: e.target.value}
                    })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm text-gray-900 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="555-123-4567"
                  />
                </div>
              </div>
            </div>

            {/* Estado */}
            <div className="bg-gray-50 p-4 rounded-lg border">
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={formData.activo}
                  onChange={(e) => setFormData({...formData, activo: e.target.checked})}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label className="block text-sm font-medium text-gray-700">
                  Proveedor activo
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-1">Desmarcar para desactivar el proveedor</p>
            </div>
          </form>
        </div>

        {/* Botones */}
        <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors font-medium"
          >
            {canEdit ? 'Cancelar' : 'Cerrar'}
          </button>
          {canEdit && (
            <button
              type="submit"
              disabled={loading}
              onClick={(e) => {
                e.preventDefault();
                const form = e.currentTarget.closest('div')?.previousElementSibling?.querySelector('form') as HTMLFormElement;
                if (form) {
                  const event = new Event('submit', { bubbles: true, cancelable: true });
                  form.dispatchEvent(event);
                }
              }}
              className="px-6 py-2 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-lg transition-all duration-200 font-medium flex items-center space-x-2"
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
                <span>{proveedor ? 'Actualizar Proveedor' : 'Crear Proveedor'}</span>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
