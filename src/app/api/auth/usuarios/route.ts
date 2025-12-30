import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/dbConnect';
import { User, ConfiguracionSistema } from '../../../../models';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

// GET: Obtener todos los usuarios
export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ success: false, message: 'Token requerido' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
    const userCheck = await User.findById(decoded.id);
    
    if (!userCheck || userCheck.rol !== 0 || !userCheck.activo) {
      return NextResponse.json({ success: false, message: 'No autorizado' }, { status: 403 });
    }

    const usuarios = await User.find({}).select('-password').sort({ createdAt: -1 });
    
    return NextResponse.json({
      success: true,
      data: usuarios
    });
  } catch {
    return NextResponse.json({ 
      success: false, 
      message: 'Error interno del servidor' 
    }, { status: 500 });
  }
}

// POST: Crear nuevo usuario
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ success: false, message: 'Token requerido' }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
    const userCheck = await User.findById(decoded.id);
    
    if (!userCheck || userCheck.rol !== 0 || !userCheck.activo) {
      return NextResponse.json({ success: false, message: 'No autorizado' }, { status: 403 });
    }

    const body = await request.json();
    const { nombre, apellido, email, password, rol, telefono, departamento } = body;

    // Validaciones básicas
    if (!nombre || !apellido || !email || !password) {
      return NextResponse.json({ 
        success: false, 
        message: 'Nombre, apellido, email y password son requeridos' 
      }, { status: 400 });
    }

    // Obtener configuración del sistema para validaciones de contraseña
    const configuracion = await ConfiguracionSistema.findOne();
    
    // Validar contraseña según configuración del sistema
    if (configuracion) {
      // Validar longitud mínima
      if (password.length < configuracion.longitudMinima) {
        return NextResponse.json(
          { 
            success: false, 
            message: `La contraseña debe tener al menos ${configuracion.longitudMinima} caracteres` 
          },
          { status: 400 }
        );
      }

      // Validar caracteres especiales si están requeridos
      if (configuracion.requiereCaracteresEspeciales) {
        const tieneCaracteresEspeciales = /[!@#$%^&*(),.?":{}|<>]/.test(password);
        if (!tieneCaracteresEspeciales) {
          return NextResponse.json(
            { 
              success: false, 
              message: 'La contraseña debe contener al menos un carácter especial' 
            },
            { status: 400 }
          );
        }
      }
    }

    // Verificar si el email ya existe
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ 
        success: false, 
        message: 'El email ya está registrado' 
      }, { status: 400 });
    }

    // Encriptar password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario
    const nuevoUsuario = await User.create({
      nombre,
      apellido,
      email,
      password: hashedPassword,
      rol: rol || 1, // Por defecto Usuario
      telefono,
      departamento,
      activo: true
    });

    // Remover password de la respuesta
    const usuarioRespuesta = await User.findById(nuevoUsuario._id).select('-password');
    
    return NextResponse.json({
      success: true,
      message: 'Usuario creado exitosamente',
      data: usuarioRespuesta
    });

  } catch {
    return NextResponse.json({ 
      success: false, 
      message: 'Error interno del servidor' 
    }, { status: 500 });
  }
}
