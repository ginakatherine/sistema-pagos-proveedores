// HU-002: Registro de Usuario - API para crear nuevos usuarios
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/dbConnect';
import { User, ConfiguracionSistema } from '../../../../models';
import { hashPassword } from '../../../../utils/auth';
import { usuarioSchema } from '../../../../utils/validations';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const body = await request.json();

    // HU-002: Validar datos de entrada del nuevo usuario
    await usuarioSchema.validate(body);

    const { nombre, email, password, rol } = body;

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

    // HU-002: Verificar si el usuario ya existe
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'El usuario ya existe' },
        { status: 400 }
      );
    }

    // HU-002: Hashear la contraseña para almacenamiento seguro
    const hashedPassword = await hashPassword(password);

    // HU-002: Crear nuevo usuario
    const newUser = new User({
      nombre,
      email: email.toLowerCase(),
      password: hashedPassword,
      rol,
    });

    await newUser.save();

    // Eliminar la contraseña de la respuesta
    const userResponse = newUser.toObject();
    delete userResponse.password;

    return NextResponse.json({
      success: true,
      message: 'Usuario creado exitosamente',
      data: userResponse,
    });

  } catch (error) {
    if (error instanceof Error && error.name === 'ValidationError') {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
