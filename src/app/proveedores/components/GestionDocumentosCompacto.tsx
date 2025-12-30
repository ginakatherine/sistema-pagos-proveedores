// HU-009: Gestión de documentos adicionales para supervisores - Sprint 4
'use client';

import { useState, useEffect } from 'react';
import { TipoDocumento, DocumentoProveedor, Proveedor } from '../../../types';

interface GestionDocumentosProps {
  proveedor: Proveedor;
  onCerrar: () => void;
}

export default function GestionDocumentosSupervisor({ proveedor, onCerrar }: GestionDocumentosProps) {
  const [documentos, setDocumentos] = useState<DocumentoProveedor[]>([]);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [tipoSeleccionado, setTipoSeleccionado] = useState<TipoDocumento>(TipoDocumento.COMPROBANTE_BANCARIO);
  const [observaciones, setObservaciones] = useState('');
  const [cargando, setCargando] = useState(false);
  const [loading, setLoading] = useState(true);

  // Criterio 3: Validar completitud de expedientes
  const documentosRequeridos = [
    TipoDocumento.COMPROBANTE_BANCARIO,
    TipoDocumento.DOCUMENTO_LEGAL
  ];

  useEffect(() => {
    fetchDocumentos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proveedor._id]);

  const fetchDocumentos = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/proveedores/${proveedor._id}/documentos`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setDocumentos(data.documentos);
      }
    } catch (error) {
      console.error('Error al cargar documentos:', error);
    } finally {
      setLoading(false);
    }
  };

  // Criterio 1: Subir documentos adicionales
  const handleSubirDocumento = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!archivo) return;

    setCargando(true);
    try {
      const formData = new FormData();
      formData.append('archivo', archivo);
      formData.append('tipo', tipoSeleccionado);
      formData.append('observaciones', observaciones);

      const token = localStorage.getItem('token');
      const response = await fetch(`/api/proveedores/${proveedor._id}/documentos`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (response.ok) {
        await fetchDocumentos();
        setArchivo(null);
        setObservaciones('');
        setTipoSeleccionado(TipoDocumento.COMPROBANTE_BANCARIO);
      }
    } catch (error) {
      console.error('Error al subir documento:', error);
    } finally {
      setCargando(false);
    }
  };

  // Criterio 3: Calcular completitud del expediente
  const calcularCompletitud = () => {
    const documentosSubidos = documentos.filter(doc => 
      documentosRequeridos.includes(doc.tipo)
    );
    
    return {
      completos: documentosSubidos.length,
      total: documentosRequeridos.length,
      porcentaje: Math.round((documentosSubidos.length / documentosRequeridos.length) * 100),
      esCompleto: documentosSubidos.length === documentosRequeridos.length
    };
  };

  // Generar reporte simple
  const generarReporte = () => {
    const fecha = new Date().toLocaleDateString();
    const contenido = `Expediente ${proveedor.nombre}

Datos:
- RUC: ${proveedor.rfc || 'N/A'}
- Email: ${proveedor.email}
- Estado: ${completitud.porcentaje}% completo

Documentos:
${documentos.map(doc => `- ${getTipoLabel(doc.tipo)}`).join('\n')}

Generado: ${fecha}`;

    const blob = new Blob([contenido], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${proveedor.nombre}_${fecha}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Criterio 2: Categorizar tipos de documentos
  const getTipoLabel = (tipo: TipoDocumento) => {
    const labels = {
      [TipoDocumento.CONTRATO]: 'Contrato',
      [TipoDocumento.CERTIFICADO]: 'Certificado',
      [TipoDocumento.DOCUMENTO_LEGAL]: 'Documentación Legal',
      [TipoDocumento.IDENTIFICACION]: 'Identificación',
      [TipoDocumento.COMPROBANTE_BANCARIO]: 'Certificado Bancario',
      [TipoDocumento.REGISTRO_MERCANTIL]: 'Registro Mercantil',
      [TipoDocumento.ESTADOS_FINANCIEROS]: 'Estados Financieros'
    };
    return labels[tipo];
  };

  const completitud = calcularCompletitud();

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      {/* Modal compacto */}
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto border border-gray-100">
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 px-4 py-3 text-white relative">
          <h2 className="text-lg font-semibold">
            Gestión de Documentos - {proveedor.nombre}
          </h2>
          <button 
            onClick={onCerrar} 
            className="absolute top-3 right-4 text-white hover:text-gray-200 text-xl font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
          >
            ×
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Completitud del expediente */}
          <div className="p-3 bg-gray-50 rounded-lg">
            <h3 className="text-sm font-medium mb-2">Completitud del Expediente</h3>
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all ${
                    completitud.esCompleto ? 'bg-green-500' : 'bg-yellow-500'
                  }`}
                  style={{ width: `${completitud.porcentaje}%` }}
                />
              </div>
              <span className="text-sm font-medium">{completitud.porcentaje}%</span>
              <span className="text-xs text-gray-600">
                {completitud.esCompleto ? 'COMPLETO' : 'INCOMPLETO'}
              </span>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {completitud.completos} de {completitud.total} documentos requeridos subidos
            </p>
          </div>

          {/* Subir documento */}
          <div>
            <h3 className="text-sm font-medium mb-3">Subir Documento</h3>
            
            <form onSubmit={handleSubirDocumento} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Tipo *</label>
                  <select
                    value={tipoSeleccionado}
                    onChange={(e) => setTipoSeleccionado(e.target.value as TipoDocumento)}
                    className="w-full px-2 py-1 border rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value={TipoDocumento.COMPROBANTE_BANCARIO}>
                      Certificado Bancario
                    </option>
                    <option value={TipoDocumento.DOCUMENTO_LEGAL}>
                      Documentación Legal
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Archivo *</label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={(e) => setArchivo(e.target.files?.[0] || null)}
                    className="w-full px-2 py-1 border rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Observaciones</label>
                <textarea
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  rows={2}
                  className="w-full px-2 py-1 border rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="Observaciones..."
                />
              </div>

              <button
                type="submit"
                disabled={cargando || !archivo}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded text-sm disabled:opacity-50"
              >
                {cargando ? 'Subiendo...' : 'Subir Documento'}
              </button>
            </form>
          </div>

          {/* Lista de documentos existentes */}
          <div>
            <h3 className="text-sm font-medium mb-2">Documentos del Expediente</h3>
            
            {loading ? (
              <p className="text-center py-4 text-sm">Cargando...</p>
            ) : documentos.length === 0 ? (
              <p className="text-gray-500 text-center py-4 text-sm">No hay documentos.</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {documentos.map((doc) => (
                  <div key={doc._id} className="p-2 border rounded">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{getTipoLabel(doc.tipo)}</span>
                          {documentosRequeridos.includes(doc.tipo) && (
                            <span className="text-xs text-gray-600">
                              Requerido
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-600 truncate">{doc.nombreArchivo}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(doc.fechaSubida).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Botones de acción */}
          <div className="flex justify-between pt-2">
            <button
              onClick={generarReporte}
              className="px-4 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 flex items-center gap-2"
            >
              Descargar Expediente
            </button>
            <button
              onClick={onCerrar}
              className="px-4 py-2 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}