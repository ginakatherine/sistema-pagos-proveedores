// HU-006, HU-007: Componente para crear nueva solicitud de pago con carga de facturas
'use client';

import { useState, useEffect } from 'react';
import { useSolicitudes, useProveedores } from '../../../hooks';
import { EstadoSolicitud } from '../../../types';

interface FormularioSolicitudProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function FormularioSolicitud({ onClose, onSuccess }: FormularioSolicitudProps) {
  const { crearSolicitud, subirFactura, loading: solicitudLoading } = useSolicitudes();
  const { proveedores, fetchProveedores } = useProveedores();
  
  const [formData, setFormData] = useState({
    proveedor: '',
    monto: '',
    descripcion: '',
    fechaVencimiento: '',
    comentarios: '',
  });
  
  const [facturas, setFacturas] = useState<File[]>([]);
  const [numeroFactura, setNumeroFactura] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchProveedores();
  }, [fetchProveedores]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Limpiar error cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    // Validar archivos
    const archivosValidos = files.filter(file => {
      const tiposPermitidos = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf'];
      const tamañoMaximo = 10 * 1024 * 1024; // 10MB
      
      if (!tiposPermitidos.includes(file.type)) {
        setErrors(prev => ({ ...prev, archivos: 'Solo se permiten imágenes (JPEG, PNG, GIF) y archivos PDF' }));
        return false;
      }
      
      if (file.size > tamañoMaximo) {
        setErrors(prev => ({ ...prev, archivos: 'El archivo es demasiado grande. Máximo 10MB por archivo' }));
        return false;
      }
      
      return true;
    });
    
    if (archivosValidos.length > 0) {
      setFacturas(prev => [...prev, ...archivosValidos]);
      setErrors(prev => ({ ...prev, archivos: '' }));
    }
  };

  const eliminarFactura = (index: number) => {
    setFacturas(prev => prev.filter((_, i) => i !== index));
  };

  const validarFormulario = () => {
    const nuevosErrores: Record<string, string> = {};

    if (!formData.proveedor) {
      nuevosErrores.proveedor = 'El proveedor es obligatorio';
    }

    if (!formData.monto || parseFloat(formData.monto) <= 0) {
      nuevosErrores.monto = 'El monto debe ser mayor a 0';
    }

    if (!formData.descripcion.trim()) {
      nuevosErrores.descripcion = 'La descripción es obligatoria';
    }

    if (!numeroFactura.trim() && facturas.length > 0) {
      nuevosErrores.numeroFactura = 'El número de factura es obligatorio cuando se adjuntan archivos';
    }

    setErrors(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validarFormulario()) {
      return;
    }

    try {
      setUploading(true);
      
      // Primero subir las facturas si existen
      const facturasSubidas = [];
      if (facturas.length > 0 && numeroFactura.trim()) {
        for (const archivo of facturas) {
          const facturaSubida = await subirFactura(archivo, numeroFactura);
          facturasSubidas.push(facturaSubida);
        }
      }

      // Crear la solicitud con las facturas subidas
      const solicitudData = {
        proveedor: formData.proveedor,
        monto: parseFloat(formData.monto),
        descripcion: formData.descripcion.trim(),
        fechaVencimiento: formData.fechaVencimiento ? new Date(formData.fechaVencimiento) : undefined,
        solicitante: '', // Se asignará en el backend basado en el token
        facturas: facturasSubidas,
        comentarios: formData.comentarios.trim(),
        estado: EstadoSolicitud.PENDIENTE,
        fechaSolicitud: new Date(),
      };

      await crearSolicitud(solicitudData);
      onSuccess();
      
    } catch (error) {
      console.error('Error al crear solicitud:', error);
      setErrors(prev => ({ 
        ...prev, 
        general: error instanceof Error ? error.message : 'Error al crear la solicitud' 
      }));
    } finally {
      setUploading(false);
    }
  };

  const formatCurrency = (value: string) => {
    const numericValue = value.replace(/[^\d]/g, '');
    if (numericValue === '') return '';
    
    const numberValue = parseInt(numericValue);
    return numberValue.toLocaleString();
  };

  const handleMontoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedValue = formatCurrency(e.target.value);
    setFormData(prev => ({ ...prev, monto: formattedValue }));
    
    if (errors.monto) {
      setErrors(prev => ({ ...prev, monto: '' }));
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-100">
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 px-6 py-4 text-white relative">
          <h2 className="text-xl font-semibold">Nueva Solicitud de Pago</h2>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white hover:text-gray-200 text-xl font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          {/* Error general */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex">
                <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{errors.general}</p>
                </div>
              </div>
            </div>
          )}

          <form id="solicitud-form" onSubmit={handleSubmit} className="space-y-6">
            {/* Proveedor */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Proveedor *
              </label>
              <select
                name="proveedor"
                value={formData.proveedor}
                onChange={handleInputChange}
                className={`w-full border rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  errors.proveedor ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Seleccionar proveedor</option>
                {proveedores.map(proveedor => (
                  <option key={proveedor._id} value={proveedor._id}>
                    {proveedor.nombre} - {proveedor.ruc}
                  </option>
                ))}
              </select>
              {errors.proveedor && (
                <p className="text-red-500 text-sm mt-1">{errors.proveedor}</p>
              )}
            </div>

            {/* Monto */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monto *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-gray-500">$</span>
                <input
                  type="text"
                  name="monto"
                  value={formData.monto}
                  onChange={handleMontoChange}
                  placeholder="0"
                  className={`w-full border rounded-lg pl-8 pr-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    errors.monto ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
              </div>
              {errors.monto && (
                <p className="text-red-500 text-sm mt-1">{errors.monto}</p>
              )}
            </div>

            {/* Descripción */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descripción *
              </label>
              <textarea
                name="descripcion"
                value={formData.descripcion}
                onChange={handleInputChange}
                rows={3}
                placeholder="Describe el concepto del pago..."
                className={`w-full border rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  errors.descripcion ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.descripcion && (
                <p className="text-red-500 text-sm mt-1">{errors.descripcion}</p>
              )}
            </div>

            {/* Fecha de vencimiento */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha de Vencimiento (Opcional)
              </label>
              <input
                type="date"
                name="fechaVencimiento"
                value={formData.fechaVencimiento}
                onChange={handleInputChange}
                min={new Date().toISOString().split('T')[0]}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Número de factura */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Número de Factura
              </label>
              <input
                type="text"
                value={numeroFactura}
                onChange={(e) => setNumeroFactura(e.target.value)}
                placeholder="Ej: FACT-001-2024"
                className={`w-full border rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  errors.numeroFactura ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.numeroFactura && (
                <p className="text-red-500 text-sm mt-1">{errors.numeroFactura}</p>
              )}
            </div>

            {/* Carga de facturas */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Facturas Digitalizadas
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="facturas-upload"
                />
                <label
                  htmlFor="facturas-upload"
                  className="cursor-pointer flex flex-col items-center justify-center text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <span className="text-sm">Click para subir archivos</span>
                  <span className="text-xs text-gray-400 mt-1">
                    Formatos permitidos: JPG, PNG, GIF, PDF (máx. 10MB)
                  </span>
                </label>
              </div>

              {errors.archivos && (
                <p className="text-red-500 text-sm mt-1">{errors.archivos}</p>
              )}

              {/* Lista de archivos seleccionados */}
              {facturas.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-medium text-gray-700">Archivos seleccionados:</p>
                  {facturas.map((archivo, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                      <div className="flex items-center">
                        <svg className="w-4 h-4 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-sm text-gray-700">{archivo.name}</span>
                        <span className="text-xs text-gray-500 ml-2">
                          ({(archivo.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => eliminarFactura(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Comentarios */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comentarios Adicionales
              </label>
              <textarea
                name="comentarios"
                value={formData.comentarios}
                onChange={handleInputChange}
                rows={2}
                placeholder="Observaciones adicionales (opcional)..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </form>
        </div>

        {/* Footer con botones */}
        <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors font-medium"
            disabled={solicitudLoading || uploading}
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="solicitud-form"
            disabled={solicitudLoading || uploading}
            className="px-6 py-2 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center shadow-lg transition-all duration-200 font-medium"
            onClick={(e) => {
              e.preventDefault();
              const form = document.querySelector('#solicitud-form') as HTMLFormElement;
              if (form) {
                const event = new Event('submit', { bubbles: true, cancelable: true });
                form.dispatchEvent(event);
              }
            }}
          >
            {(solicitudLoading || uploading) && (
              <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )}
            {uploading ? 'Subiendo archivos...' : solicitudLoading ? 'Creando...' : 'Crear Solicitud'}
          </button>
        </div>
      </div>
    </div>
  );
}
