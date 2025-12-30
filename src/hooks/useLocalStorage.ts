import { useState } from 'react';

export const useLocalStorage = <T>(key: string, initialValue: T) => {
  // Función para obtener el valor inicial
  const getInitialValue = (): T => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error al leer localStorage para la clave "${key}":`, error);
      return initialValue;
    }
  };

  const [storedValue, setStoredValue] = useState<T>(getInitialValue);

  // Función para actualizar el valor
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.warn(`Error al guardar en localStorage para la clave "${key}":`, error);
    }
  };

  // Función para remover el valor
  const removeValue = () => {
    try {
      setStoredValue(initialValue);
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
      }
    } catch (error) {
      console.warn(`Error al remover de localStorage para la clave "${key}":`, error);
    }
  };

  return [storedValue, setValue, removeValue] as const;
};

export default useLocalStorage;
