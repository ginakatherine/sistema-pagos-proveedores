// HU-009: API gestión de documentos adicionales para expedientes - Sprint 4
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/dbConnect';
import { Proveedor } from '../../../../../models';
import { getUserFromRequest } from '../../../../../utils/auth';
import { TipoDocumento, UserRole } from '../../../../../types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    
    // Solo Supervisores (rol 2) y Administradores (rol 0) pueden gestionar documentos
    const usuario = await getUserFromRequest(request);
    if (!usuario) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (usuario.rol !== UserRole.SUPERVISOR && usuario.rol !== UserRole.ADMIN) {
      return NextResponse.json({ error: 'Sin permisos. Solo Supervisores y Administradores' }, { status: 403 });
    }

    const proveedor = await Proveedor.findById(id);
    if (!proveedor) {
      return NextResponse.json({ error: 'Proveedor no encontrado' }, { status: 404 });
    }

    // Criterio 3: Validar completitud de expedientes
    const documentosRequeridos = [
      TipoDocumento.IDENTIFICACION,
      TipoDocumento.REGISTRO_MERCANTIL,
      TipoDocumento.COMPROBANTE_BANCARIO
    ];

    interface DocumentoType {
      tipo: TipoDocumento;
      estado: string;
    }

    const documentos = proveedor.documentos || [];
    const documentosAprobados = documentos.filter((doc: DocumentoType) => 
      documentosRequeridos.includes(doc.tipo) && doc.estado === 'aprobado'
    );

    const completitud = {
      completos: documentosAprobados.length,
      total: documentosRequeridos.length,
      porcentaje: Math.round((documentosAprobados.length / documentosRequeridos.length) * 100),
      esCompleto: documentosAprobados.length === documentosRequeridos.length
    };

    return NextResponse.json({
      documentos,
      completitud,
      proveedor: {
        _id: proveedor._id,
        nombre: proveedor.nombre,
        rfc: proveedor.rfc
      }
    });

  } catch (error) {
    console.error('Error al obtener documentos:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    
    // Solo Supervisores (rol 2) y Administradores (rol 0) pueden subir documentos
    const usuario = await getUserFromRequest(request);
    if (!usuario) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (usuario.rol !== UserRole.SUPERVISOR && usuario.rol !== UserRole.ADMIN) {
      return NextResponse.json({ error: 'Sin permisos. Solo Supervisores y Administradores' }, { status: 403 });
    }

    const proveedor = await Proveedor.findById(id);
    if (!proveedor) {
      return NextResponse.json({ error: 'Proveedor no encontrado' }, { status: 404 });
    }

    const formData = await request.formData();
    const archivo = formData.get('archivo') as File;
    const tipo = formData.get('tipo') as TipoDocumento;
    const observaciones = formData.get('observaciones') as string;

    if (!archivo || !tipo) {
      return NextResponse.json({ error: 'Archivo y tipo son obligatorios' }, { status: 400 });
    }

    // Criterio 2: Categorizar tipos de documentos - Validar tipo
    if (!Object.values(TipoDocumento).includes(tipo)) {
      return NextResponse.json({ error: 'Tipo de documento no válido' }, { status: 400 });
    }

    // Validar tamaño (10MB)
    if (archivo.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'Archivo debe ser menor a 10MB' }, { status: 400 });
    }

    // Criterio 1: Subir documentos adicionales (simulado - en producción usar Cloudinary/AWS)
    const urlArchivo = `/uploads/${Date.now()}_${archivo.name}`;

    // Determinar si es documento requerido
    const documentosRequeridos = [
      TipoDocumento.IDENTIFICACION,
      TipoDocumento.REGISTRO_MERCANTIL,
      TipoDocumento.COMPROBANTE_BANCARIO
    ];

    const nuevoDocumento = {
      tipo,
      nombreArchivo: archivo.name,
      urlArchivo,
      fechaSubida: new Date(),
      subidoPor: usuario._id,
      requerido: documentosRequeridos.includes(tipo),
      estado: 'pendiente',
      observaciones: observaciones || undefined
    };

    // Agregar documento al proveedor
    if (!proveedor.documentos) {
      proveedor.documentos = [];
    }
    proveedor.documentos.push(nuevoDocumento);
    
    await proveedor.save();

    return NextResponse.json({
      message: 'Documento subido exitosamente',
      documento: nuevoDocumento
    });

  } catch (error) {
    console.error('Error al subir documento:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}