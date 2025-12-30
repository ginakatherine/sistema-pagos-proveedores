import { NextRequest, NextResponse } from 'next/server';
import conectarDB from '../../../../../../lib/dbConnect';
import { Proveedor } from '../../../../../../models/Proveedor';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; documentoId: string }> }
) {
  try {
    await conectarDB();

    const { id: proveedorId, documentoId } = await params;

    const proveedor = await Proveedor.findById(proveedorId);
    if (!proveedor) {
      return NextResponse.json(
        { error: 'Proveedor no encontrado' },
        { status: 404 }
      );
    }

    const documento = proveedor.documentos.id(documentoId);
    if (!documento) {
      return NextResponse.json(
        { error: 'Documento no encontrado' },
        { status: 404 }
      );
    }

    // Retornar el archivo
    return new NextResponse(documento.archivo, {
      headers: {
        'Content-Type': documento.mimeType || 'application/octet-stream',
        'Content-Disposition': `inline; filename="${documento.nombre}"`,
      },
    });

  } catch (error) {
    console.error('Error obteniendo documento:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}