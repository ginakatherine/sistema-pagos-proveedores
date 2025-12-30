// HU-007: API para subir facturas a Cloudinary
import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '../../../../utils/auth';
import { uploadToCloudinary } from '../../../../lib/cloudinary';

export async function POST(request: NextRequest) {
  try {
    // Verificar autenticación
    const user = await getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Token inválido' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const numeroFactura = formData.get('numeroFactura') as string;

    if (!file) {
      return NextResponse.json(
        { success: false, message: 'No se ha proporcionado ningún archivo' },
        { status: 400 }
      );
    }

    if (!numeroFactura) {
      return NextResponse.json(
        { success: false, message: 'El número de factura es obligatorio' },
        { status: 400 }
      );
    }

    // Validar tipo de archivo (imágenes y PDFs)
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, message: 'Formato de archivo no válido. Solo se permiten imágenes (JPEG, PNG, GIF) y PDFs' },
        { status: 400 }
      );
    }

    // Validar tamaño del archivo (máximo 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, message: 'El archivo es demasiado grande. Tamaño máximo permitido: 10MB' },
        { status: 400 }
      );
    }

    try {
      // Convertir archivo a Buffer
      const fileBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(fileBuffer);

      // Generar nombre único para el archivo
      const fileName = `${Date.now()}_${numeroFactura}_${file.name}`;

      // Subir archivo a Cloudinary
      const uploadResult = await uploadToCloudinary(
        buffer,
        fileName,
        `facturas/${user._id || 'unknown'}`
      );

      const facturaData = {
        numeroFactura,
        urlArchivo: uploadResult.secure_url,
        nombreArchivo: file.name,
        publicId: uploadResult.public_id,
        fechaSubida: new Date(),
        usuario: user._id || '',
      };

      // Log de auditoría
      try {
        const { LogAuditoria } = await import('../../../../models');
        await new LogAuditoria({
          usuario: user.email,
          accion: 'SUBIR_FACTURA',
          entidad: 'Factura',
          entidadId: uploadResult.public_id,
          datosNuevos: {
            numeroFactura: numeroFactura,
            nombreArchivo: file.name,
            tamaño: file.size,
            publicId: uploadResult.public_id,
          },
          ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
          userAgent: request.headers.get('user-agent') || 'unknown',
        }).save();
      } catch {
        // Ignorar errores de auditoría
      }

      return NextResponse.json({
        success: true,
        data: facturaData,
        message: 'Factura subida exitosamente a Cloudinary'
      });

    } catch (err) {
      // Mejor logging del error de Cloudinary
      console.error('Error en /api/solicitudes/upload al subir a Cloudinary:', err);

      // Intentar enviar un mensaje de error más detallado en desarrollo
      const errMsg = err instanceof Error ? err.message : JSON.stringify(err);
      return NextResponse.json(
        { success: false, message: `Error al subir el archivo a Cloudinary: ${errMsg}` },
        { status: 500 }
      );
    }

  } catch {
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}