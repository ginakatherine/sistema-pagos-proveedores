// HU-001, HU-002: Servicios para gestión de usuarios
export class UsuarioService {
  private static getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  // HU-001: Obtener lista de usuarios
  static async getUsuarios() {
    try {
      const response = await fetch('/api/auth/usuarios', {
        headers: this.getAuthHeaders()
      });
      
      const data = await response.json();
      if (data.success) {
        return { success: true, data: data.data };
      } else {
        throw new Error(data.message || 'Error al cargar usuarios');
      }
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
    }
  }

  // HU-001: Crear nuevo usuario
  static async createUsuario(userData: {
    nombre: string;
    email: string;
    password: string;
    rol: number;
  }) {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(userData)
      });
      
      const data = await response.json();
      if (data.success) {
        return { success: true, message: 'Usuario creado exitosamente' };
      } else {
        throw new Error(data.message || 'Error al crear usuario');
      }
    } catch (error) {
      console.error('Error al crear usuario:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
    }
  }

  // HU-002: Actualizar usuario existente
  static async updateUsuario(userId: string, userData: {
    nombre?: string;
    email?: string;
    password?: string;
    rol?: number;
    activo?: boolean;
  }) {
    try {
      const response = await fetch(`/api/auth/usuarios/${userId}`, {
        method: 'PUT',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(userData)
      });
      
      const data = await response.json();
      if (data.success) {
        return { success: true, message: 'Usuario actualizado exitosamente' };
      } else {
        throw new Error(data.message || 'Error al actualizar usuario');
      }
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
    }
  }

  // HU-002: Cambiar estado del usuario (activar/desactivar)
  static async toggleUsuarioStatus(userId: string, currentStatus: boolean) {
    return this.updateUsuario(userId, { activo: !currentStatus });
  }
}
