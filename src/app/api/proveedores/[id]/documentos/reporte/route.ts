// HU-009: API para generar reportes PDF de documentación - Sprint 4
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../../../lib/dbConnect';
import { Proveedor } from '../../../../../../models';
import { getUserFromRequest } from '../../../../../../utils/auth';
import { TipoDocumento } from '../../../../../../types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    
    // Solo supervisores pueden generar reportes
    const supervisor = await getUserFromRequest(request);
    if (!supervisor || supervisor.rol !== 2) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const proveedor = await Proveedor.findById(id).populate('documentos.subidoPor', 'nombre');
    if (!proveedor) {
      return NextResponse.json({ error: 'Proveedor no encontrado' }, { status: 404 });
    }

    // Criterio 4: Generar reportes de documentación PDF (HTML simulado)
    const documentos = proveedor.documentos || [];
    const documentosRequeridos = [
      TipoDocumento.IDENTIFICACION,
      TipoDocumento.REGISTRO_MERCANTIL,
      TipoDocumento.COMPROBANTE_BANCARIO
    ];

    interface DocumentoType {
      tipo: TipoDocumento;
      estado: string;
      nombreArchivo: string;
      fechaSubida: Date;
      subidoPor?: { nombre?: string };
      requerido?: boolean;
      observaciones?: string;
    }

    const documentosAprobados = documentos.filter((doc: DocumentoType) => 
      documentosRequeridos.includes(doc.tipo) && doc.estado === 'aprobado'
    );

    const completitud = {
      completos: documentosAprobados.length,
      total: documentosRequeridos.length,
      porcentaje: Math.round((documentosAprobados.length / documentosRequeridos.length) * 100),
      esCompleto: documentosAprobados.length === documentosRequeridos.length
    };

    const getTipoLabel = (tipo: string) => {
      const labels: Record<string, string> = {
        'contrato': 'Contrato',
        'certificado': 'Certificado',
        'documento_legal': 'Documento Legal',
        'identificacion': 'Identificación',
        'comprobante_bancario': 'Comprobante Bancario',
        'registro_mercantil': 'Registro Mercantil',
        'estados_financieros': 'Estados Financieros'
      };
      return labels[tipo] || tipo;
    };

    // Generar HTML del reporte (en producción se convertiría a PDF)
    const fechaReporte = new Date().toLocaleDateString('es-ES');
    const horaReporte = new Date().toLocaleTimeString('es-ES');

    const htmlReporte = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reporte de Documentación - ${proveedor.nombre}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.6; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
        .company-name { font-size: 24px; font-weight: bold; color: #333; }
        .report-title { font-size: 18px; color: #666; margin-top: 10px; }
        .info-section { margin: 20px 0; }
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
        .info-box { border: 1px solid #ddd; padding: 15px; border-radius: 5px; }
        .status-complete { background-color: #d4edda; border-color: #c3e6cb; color: #155724; }
        .status-incomplete { background-color: #fff3cd; border-color: #ffeaa7; color: #856404; }
        .documents-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        .documents-table th, .documents-table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        .documents-table th { background-color: #f8f9fa; font-weight: bold; }
        .status-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
        .status-aprobado { background-color: #d4edda; color: #155724; }
        .status-pendiente { background-color: #fff3cd; color: #856404; }
        .status-rechazado { background-color: #f8d7da; color: #721c24; }
        .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; }
        .required { color: #dc3545; font-weight: bold; }
    </style>
</head>
<body>
    <div class="header">
        <div class="company-name">Sistema de Pagos a Proveedores</div>
        <div class="report-title">Reporte de Documentación del Proveedor</div>
        <div>Generado el ${fechaReporte} a las ${horaReporte}</div>
    </div>

    <div class="info-section">
        <h2>Información del Proveedor</h2>
        <div class="info-grid">
            <div class="info-box">
                <strong>Nombre:</strong> ${proveedor.nombre}<br>
                <strong>RFC:</strong> ${proveedor.rfc || proveedor.ruc}<br>
                <strong>Email:</strong> ${proveedor.email}
            </div>
            <div class="info-box ${completitud.esCompleto ? 'status-complete' : 'status-incomplete'}">
                <strong>Estado del Expediente:</strong> ${completitud.esCompleto ? 'COMPLETO' : 'INCOMPLETO'}<br>
                <strong>Completitud:</strong> ${completitud.porcentaje}% (${completitud.completos}/${completitud.total})<br>
                <strong>Total de Documentos:</strong> ${documentos.length}
            </div>
        </div>
    </div>

    <div class="info-section">
        <h2>Documentos del Expediente</h2>
        <table class="documents-table">
            <thead>
                <tr>
                    <th>Tipo de Documento</th>
                    <th>Nombre del Archivo</th>
                    <th>Estado</th>
                    <th>Fecha de Subida</th>
                    <th>Subido Por</th>
                    <th>Observaciones</th>
                </tr>
            </thead>
            <tbody>
                ${documentos.map((doc: DocumentoType) => `
                    <tr>
                        <td>
                            ${getTipoLabel(doc.tipo)}
                            ${doc.requerido ? '<span class="required"> (Requerido)</span>' : ''}
                        </td>
                        <td>${doc.nombreArchivo}</td>
                        <td>
                            <span class="status-badge status-${doc.estado}">
                                ${doc.estado.toUpperCase()}
                            </span>
                        </td>
                        <td>${new Date(doc.fechaSubida).toLocaleDateString('es-ES')}</td>
                        <td>${doc.subidoPor?.nombre || 'N/A'}</td>
                        <td>${doc.observaciones || '-'}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    </div>

    <div class="info-section">
        <h2>Documentos Requeridos</h2>
        <table class="documents-table">
            <thead>
                <tr>
                    <th>Documento Requerido</th>
                    <th>Estado</th>
                </tr>
            </thead>
            <tbody>
                ${documentosRequeridos.map(tipoRequerido => {
                    const docEncontrado = documentos.find((doc: DocumentoType) => doc.tipo === tipoRequerido);
                    return `
                        <tr>
                            <td>${getTipoLabel(tipoRequerido)}</td>
                            <td>
                                <span class="status-badge status-${docEncontrado?.estado || 'pendiente'}">
                                    ${docEncontrado ? docEncontrado.estado.toUpperCase() : 'FALTANTE'}
                                </span>
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    </div>

    <div class="footer">
        <p>Reporte generado por: ${supervisor.nombre}</p>
        <p>Sistema de Pagos a Proveedores - ${fechaReporte}</p>
    </div>
</body>
</html>`;

    // En producción: usar puppeteer o similar para convertir HTML a PDF
    // Por ahora devolvemos HTML como respuesta simulada
    return new NextResponse(htmlReporte, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': `attachment; filename="Expediente_${proveedor.nombre}_${fechaReporte}.html"`
      }
    });

  } catch (error) {
    console.error('Error al generar reporte:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}