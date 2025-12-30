// Configuración de Cloudinary para subida de archivos (Solo servidor)
import { v2 as cloudinary } from 'cloudinary';

// Esta configuración solo debe ejecutarse en el servidor
if (typeof window === 'undefined') {
  // Debug: Verificar que las variables de entorno estén cargadas
  console.log('🔧 Cloudinary Config Debug:', {
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET ? '***hidden***' : 'MISSING'
  });

  // Configurar Cloudinary
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export default cloudinary;

// Función para subir archivos
export const uploadToCloudinary = async (
  file: Buffer,
  originalName: string,
  folder: string = 'facturas'
): Promise<{
  public_id: string;
  secure_url: string;
  original_filename: string;
}> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        resource_type: 'auto',
        public_id: `${folder}/${Date.now()}-${originalName.split('.')[0]}`,
        overwrite: true,
      },
      (error, result) => {
        if (error) {
          console.error('Error uploading to Cloudinary:', error);
          reject(error);
        } else if (result) {
          resolve({
            public_id: result.public_id,
            secure_url: result.secure_url,
            original_filename: originalName,
          });
        } else {
          reject(new Error('Upload failed: No result returned'));
        }
      }
    );

    uploadStream.end(file);
  });
};

// Función para eliminar archivos
export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Error deleting from Cloudinary:', error);
    throw error;
  }
};