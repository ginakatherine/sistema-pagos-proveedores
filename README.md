# Sistema de Pagos a Proveedores

Sistema web para gestión y control de pagos a proveedores desarrollado para Inmoconstrucciones Cia. Ltda.

## Características

- Gestión de usuarios con control de acceso por roles
- Administración de proveedores y empleados
- Creación y seguimiento de solicitudes de pago
- Gestión de nómina con cálculos automáticos
- Registro de auditoría
- Calendario de pagos
- Dashboard con métricas

## Tecnologías

- Next.js 14 + TypeScript
- MongoDB + Mongoose
- Tailwind CSS
- JWT para autenticación
- Cloudinary para almacenamiento de archivos

## Instalación

### Requisitos
- Node.js 18+
- MongoDB
- Cuenta de Cloudinary

### Configuración

1. Clonar repositorio
```bash
git clone <url>
cd sistema-pagos-proveedores
```

2. Instalar dependencias
```bash
npm install
```

3. Configurar variables de entorno (.env.local)
```env
MONGODB_URI=tu_uri_mongodb
JWT_SECRET=tu_clave_secreta
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
```

4. Iniciar en desarrollo
```bash
npm run dev
```

Acceder en: http://localhost:3000

## Roles de Usuario

- **Administrador (Rol 0)**: Acceso completo al sistema, gestión de usuarios y configuración
- **Usuario (Rol 1)**: Gestión de proveedores y solicitudes de pago
- **Supervisor (Rol 2)**: Revisión y aprobación de solicitudes

## Scripts Disponibles

```bash
npm run dev        # Desarrollo
npm run build      # Compilar para producción
npm start          # Ejecutar en producción
npm run lint       # Verificar código
```
