'use client';

import { useState } from 'react';

export function useToast() {
  const [isVisible, setIsVisible] = useState(false);
  const [message, setMessage] = useState('');

  const showToast = (msg: string) => {
    setMessage(msg);
    setIsVisible(true);
  };

  const hideToast = () => {
    setIsVisible(false);
    setMessage('');
  };

  return {
    isVisible,
    message,
    showToast,
    hideToast
  };
}