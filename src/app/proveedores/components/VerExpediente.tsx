// HU-009: Modal simple para ver expediente del proveedor
'use client';

import { useState, useEffect } from 'react';
import { TipoDocumento, DocumentoProveedor, Proveedor } from '../../../types';
import jsPDF from 'jspdf';

interface VerExpedienteProps {
  proveedor: Proveedor;
  onCerrar: () => void;
}

export default function VerExpediente({ proveedor, onCerrar }: VerExpedienteProps) {
  const [documentos, setDocumentos] = useState<DocumentoProveedor[]>([]);
  const [loading, setLoading] = useState(true);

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

  const getTipoLabel = (tipo: TipoDocumento) => {
    const labels = {
      [TipoDocumento.COMPROBANTE_BANCARIO]: 'Certificado Bancario',
      [TipoDocumento.DOCUMENTO_LEGAL]: 'Documentación Legal',
      [TipoDocumento.CONTRATO]: 'Contrato',
      [TipoDocumento.CERTIFICADO]: 'Certificado',
      [TipoDocumento.IDENTIFICACION]: 'Identificación',
      [TipoDocumento.REGISTRO_MERCANTIL]: 'Registro Mercantil',
      [TipoDocumento.ESTADOS_FINANCIEROS]: 'Estados Financieros'
    };
    return labels[tipo];
  };

  const descargarExpediente = () => {
    const fecha = new Date().toLocaleDateString();
    const completitud = calcularCompletitud();
    
    const doc = new jsPDF();
    
    // Título principal
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(`EXPEDIENTE DEL PROVEEDOR`, 105, 25, { align: 'center' });
    
    // Cuadro: Información del proveedor
    doc.rect(15, 35, 180, 45);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('INFORMACION DEL PROVEEDOR', 20, 45);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Nombre: ${proveedor.nombre}`, 20, 55);
    doc.text(`RUC/RFC: ${proveedor.rfc || proveedor.ruc || 'N/A'}`, 20, 62);
    doc.text(`Email: ${proveedor.email}`, 20, 69);
    doc.text(`Telefono: ${proveedor.telefono || 'N/A'}`, 105, 55);
    doc.text(`Estado: ${proveedor.activo ? 'Activo' : 'Inactivo'}`, 105, 62);
    
    let yPos = 90;
    
    // Cuadro: Dirección (si existe)
    if (proveedor.direccion) {
      doc.rect(15, yPos, 180, 35);
      doc.setFont('helvetica', 'bold');
      doc.text('DIRECCION', 20, yPos + 10);
      doc.setFont('helvetica', 'normal');
      doc.text(`${proveedor.direccion.calle || 'N/A'}`, 20, yPos + 18);
      doc.text(`${proveedor.direccion.ciudad || 'N/A'}, ${proveedor.direccion.estado || 'N/A'}`, 20, yPos + 25);
      doc.text(`CP: ${proveedor.direccion.codigoPostal || 'N/A'}, ${proveedor.direccion.pais || 'N/A'}`, 105, yPos + 25);
      yPos += 45;
    }
    
    // Cuadro: Información bancaria (si existe)
    if (proveedor.cuentaBancaria && (proveedor.cuentaBancaria.banco || proveedor.cuentaBancaria.numeroCuenta)) {
      doc.rect(15, yPos, 180, 25);
      doc.setFont('helvetica', 'bold');
      doc.text('INFORMACION BANCARIA', 20, yPos + 10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Banco: ${proveedor.cuentaBancaria.banco || 'N/A'}`, 20, yPos + 18);
      doc.text(`Cuenta: ${proveedor.cuentaBancaria.numeroCuenta || 'N/A'}`, 105, yPos + 18);
      yPos += 35;
    }
    
    // Cuadro: Contacto principal (si existe)
    if (proveedor.contactoPrincipal && (proveedor.contactoPrincipal.nombre || proveedor.contactoPrincipal.email)) {
      doc.rect(15, yPos, 180, 25);
      doc.setFont('helvetica', 'bold');
      doc.text('CONTACTO PRINCIPAL', 20, yPos + 10);
      doc.setFont('helvetica', 'normal');
      doc.text(`${proveedor.contactoPrincipal.nombre || 'N/A'} - ${proveedor.contactoPrincipal.puesto || 'N/A'}`, 20, yPos + 18);
      doc.text(`${proveedor.contactoPrincipal.email || 'N/A'} | ${proveedor.contactoPrincipal.telefono || 'N/A'}`, 105, yPos + 18);
      yPos += 35;
    }
    
    // Cuadro: Estado del expediente
    doc.rect(15, yPos, 180, 25);
    doc.setFont('helvetica', 'bold');
    doc.text('ESTADO DEL EXPEDIENTE', 20, yPos + 10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Completitud: ${completitud.porcentaje}% ${completitud.esCompleto ? '(Completo)' : '(Incompleto)'}`, 20, yPos + 18);
    doc.text(`Documentos: ${completitud.completos} de ${completitud.total}`, 105, yPos + 18);
    yPos += 35;
    
    // Cuadro: Documentos
    if (documentos.length > 0) {
      const alturaDocumentos = Math.min(documentos.length * 12 + 20, 80);
      doc.rect(15, yPos, 180, alturaDocumentos);
      doc.setFont('helvetica', 'bold');
      doc.text('DOCUMENTOS ADJUNTOS', 20, yPos + 10);
      doc.setFont('helvetica', 'normal');
      let docYPos = yPos + 18;
      documentos.forEach((doc_item, i) => {
        if (docYPos > yPos + alturaDocumentos - 10) return;
        doc.text(`${i + 1}. ${getTipoLabel(doc_item.tipo)}`, 20, docYPos);
        doc.text(`${doc_item.nombreArchivo} - ${new Date(doc_item.fechaSubida).toLocaleDateString()}`, 25, docYPos + 6);
        docYPos += 12;
      });
    } else {
      doc.rect(15, yPos, 180, 20);
      doc.setFont('helvetica', 'bold');
      doc.text('DOCUMENTOS ADJUNTOS', 20, yPos + 10);
      doc.setFont('helvetica', 'normal');
      doc.text('Sin documentos subidos', 20, yPos + 18);
    }
    
    // Pie de página
    doc.setFontSize(8);
    doc.text(`Generado el ${fecha}`, 105, 285, { align: 'center' });
    
    // Descargar
    doc.save(`expediente_${proveedor.nombre.replace(/\s+/g, '_')}_${fecha.replace(/\//g, '-')}.pdf`);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-xl w-full max-h-[80vh] overflow-y-auto border border-gray-100">
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 px-4 py-3 text-white relative">
          <h2 className="text-lg font-semibold">
            Expediente - {proveedor.nombre}
          </h2>
          <button 
            onClick={onCerrar} 
            className="absolute top-3 right-4 text-white hover:text-gray-200 text-xl font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
          >
            ×
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Información del proveedor */}
          <div className="bg-gray-50 p-3 rounded-lg">
            <h3 className="text-sm font-medium mb-2">Información del Proveedor</h3>
            <div className="text-sm space-y-1">
              <p><span className="font-medium">RUC:</span> {proveedor.rfc || 'N/A'}</p>
              <p><span className="font-medium">Email:</span> {proveedor.email}</p>
              <p><span className="font-medium">Teléfono:</span> {proveedor.telefono || 'N/A'}</p>
            </div>
          </div>

          {/* Lista de documentos */}
          <div>
            <h3 className="text-sm font-medium mb-2">Documentos</h3>
            
            {loading ? (
              <p className="text-center py-4 text-sm">Cargando...</p>
            ) : documentos.length === 0 ? (
              <p className="text-gray-500 text-center py-4 text-sm">Sin documentos.</p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {documentos.map((doc) => (
                  <div key={doc._id} className="p-2 border rounded bg-white">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{getTipoLabel(doc.tipo)}</p>
                        <p className="text-xs text-gray-600">{doc.nombreArchivo}</p>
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

          {/* Botones */}
          <div className="flex justify-between pt-2">
            <button
              onClick={descargarExpediente}
              className="px-4 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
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