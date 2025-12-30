import { NextRequest, NextResponse } from 'next/server';
import conectarDB from '../../../../lib/dbConnect';
import { Proveedor } from '../../../../models/Proveedor';

export async function POST(request: NextRequest) {
  try {
    await conectarDB();

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const proveedorId = formData.get('proveedorId') as string;
    const tipo = formData.get('tipo') as string;
    const observaciones = formData.get('observaciones') as string;
    const subidoPor = formData.get('subidoPor') as string;

    if (!file || !proveedorId || !tipo || !subidoPor) {
      return NextResponse.json(
        { error: 'Datos incompletos' },
        { status: 400 }
      );
    }

    // Por ahora, guardamos el archivo como base64 en urlArchivo
    // En producción esto debería subirse a un servicio de almacenamiento
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64File = buffer.toString('base64');
    const dataUrl = `data:${file.type};base64,${base64File}`;

    // Crear documento según el modelo
    const nuevoDocumento = {
      tipo,
      nombreArchivo: file.name,
      urlArchivo: dataUrl, // En producción sería una URL real
      fechaSubida: new Date(),
      subidoPor,
      requerido: false,
      estado: 'pendiente',
      observaciones: observaciones || ''
    };

    // Actualizar proveedor
    const proveedor = await Proveedor.findByIdAndUpdate(
      proveedorId,
      { $push: { documentos: nuevoDocumento } },
      { new: true }
    );

    if (!proveedor) {
      return NextResponse.json(
        { error: 'Proveedor no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Documento subido exitosamente'
    });

  } catch (error) {
    console.error('Error subiendo documento:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}