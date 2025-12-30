// Configuración de conexión MongoDB para el sistema
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || '';

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI no está definido en las variables de entorno');
}

// Tipo para el cache global de mongoose
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Declarar el tipo global
declare global {
  var mongoose: MongooseCache | undefined;
}

// Cache global para evitar múltiples conexiones
if (!global.mongoose) {
  global.mongoose = { conn: null, promise: null };
}

const cached = global.mongoose;

async function connectDB() {
  // HU1 - Si ya hay conexión, la reutiliza
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    // HU1 - Crear nueva conexión
    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error(' Error conectando MongoDB:', e);
    throw e;
  }

  return cached.conn;
}

export default connectDB;
