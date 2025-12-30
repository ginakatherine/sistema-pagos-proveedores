// HU-001, HU-002: Modal para crear y editar usuarios
'use client';

import { useState, useEffect } from 'react';
import { useConfiguracion } from '../../../hooks/useConfiguracion';

interface Usuario {
  _id: string;
  nombre: string;
  email: string;
  rol: number;
  activo: boolean;
  createdAt: string;
}

interface FormData {
  nombre: string;
  email: string;
  password: string;
  rol: number;
  activo?: boolean;
}

interface UsuarioModalProps {
  showModal: boolean;
  onClose: () => void;
  onSubmit: (userData: FormData) => Promise<void>;
  editingUser?: Usuario | null;
}

export default function UsuarioModal({ showModal, onClose, onSubmit, editingUser }: UsuarioModalProps) {
  const { configuracion } = useConfiguracion();
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    rol: 1,
    activo: true
  });
  const [submitting, setSubmitting] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  // Obtener políticas de contraseña de la configuración
  const longitudMinima = configuracion?.longitudMinima || 8;
  const requiereCaracteresEspeciales = configuracion?.requiereCaracteresEspeciales || false;

  const validarPassword = (password: string) => {
    if (!password && !editingUser) {
      setPasswordError('La contraseña es requerida');
      return false;
    }
    
    if (password && password.length < longitudMinima) {
      setPasswordError(`La contraseña debe tener al menos ${longitudMinima} caracteres`);
      return false;
    }
    
    if (password && requiereCaracteresEspeciales) {
      const tieneEspeciales = /[!@#$%^&*(),.?":{}|<>]/.test(password);
      const tieneNumeros = /\d/.test(password);
      const tieneMayusculas = /[A-Z]/.test(password);
      
      if (!tieneEspeciales || !tieneNumeros || !tieneMayusculas) {
        setPasswordError('La contraseña debe contener mayúsculas, números y caracteres especiales');
        return false;
      }
    }
    
    setPasswordError('');
    return true;
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setFormData({...formData, password: newPassword});
    if (newPassword) {
      validarPassword(newPassword);
    } else {
      setPasswordError('');
    }
  };

  useEffect(() => {
    if (editingUser) {
      setFormData({
        nombre: editingUser.nombre || '',
        email: editingUser.email || '',
        password: '',
        rol: editingUser.rol || 1,
        activo: editingUser.activo !== undefined ? editingUser.activo : true
      });
    } else {
      setFormData({
        nombre: '',
        email: '',
        password: '',
        rol: 1,
        activo: true
      });
    }
  }, [editingUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validar contraseña antes de enviar
    if (!validarPassword(formData.password)) {
      return;
    }
    
    setSubmitting(true);
    try {
      await onSubmit(formData);
      setFormData({ nombre: '', email: '', password: '', rol: 1, activo: true });
      setPasswordError('');
    } finally {
      setSubmitting(false);
    }
  };

  if (!showModal) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden border border-gray-100">
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 px-6 py-4 text-white relative">
          <h3 className="text-lg font-semibold">
            {editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
          </h3>
          <button 
            type="button" 
            onClick={onClose}
            className="absolute top-4 right-4 text-white hover:text-gray-200 text-xl font-bold w-6 h-6 flex items-center justify-center rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
          >
            ×
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-6 space-y-5 bg-white">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre *
              </label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                placeholder="Ingrese el nombre completo"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email *
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                placeholder="usuario@ejemplo.com"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {editingUser ? 'Nueva contraseña (opcional)' : 'Contraseña *'}
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={handlePasswordChange}
                className={`w-full border rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors ${
                  passwordError ? 'border-red-300 bg-red-50' : 'border-gray-300'
                }`}
                placeholder={editingUser ? "Dejar vacío para mantener la actual" : `Mínimo ${longitudMinima} caracteres${requiereCaracteresEspeciales ? ' (mayúsculas, números y especiales)' : ''}`}
                required={!editingUser}
                minLength={longitudMinima}
              />
              {passwordError && (
                <p className="mt-1 text-sm text-red-600">{passwordError}</p>
              )}
              {configuracion && (
                <div className="mt-1 text-xs text-gray-500">
                  <p>Políticas: Mínimo {longitudMinima} caracteres{requiereCaracteresEspeciales ? ', mayúsculas, números y caracteres especiales' : ''}</p>
                </div>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rol *
              </label>
              <select
                value={formData.rol}
                onChange={(e) => setFormData({...formData, rol: parseInt(e.target.value)})}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors bg-white"
              >
                <option value={1}>Usuario</option>
                <option value={2}>Supervisor</option>
                <option value={0}>Administrador</option>
              </select>
            </div>
            
            {editingUser && (
              <div className="bg-gray-50 p-4 rounded-lg border">
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={formData.activo}
                    onChange={(e) => setFormData({...formData, activo: e.target.checked})}
                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Usuario Activo</span>
                </label>
                <p className="text-xs text-gray-500 mt-1">Desmarcar para desactivar el usuario</p>
              </div>
            )}
          </div>
          
          <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-900 hover:from-indigo-800 hover:via-indigo-700 hover:to-indigo-800 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-lg transition-all duration-200 font-medium flex items-center space-x-2"
            >
              {submitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Guardando...</span>
                </>
              ) : (
                <span>{editingUser ? 'Actualizar Usuario' : 'Crear Usuario'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
