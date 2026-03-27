/**
 * GoogleLoginButton - Botón para login con Google
 * NewsPro Portal - Google OAuth Component
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle } from 'lucide-react';

interface GoogleLoginButtonProps {
  onSuccess?: () => void;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          renderButton: (element: HTMLElement, options: any) => void;
          oneTap: (config: any) => void;
        };
      };
    };
  }
}

export const GoogleLoginButton: React.FC<GoogleLoginButtonProps> = ({
  onSuccess,
}) => {
  const { googleLogin, error, clearError } = useAuth();
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const googleButtonRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Cargar script de Google
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google && googleButtonRef.current) {
        window.google.accounts.id.initialize({
          client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID || '',
          callback: handleGoogleCallback,
        });

        window.google.accounts.id.renderButton(googleButtonRef.current, {
          type: 'standard',
          size: 'large',
          text: 'signin_with',
          locale: 'es',
        });
      }
    };

    document.head.appendChild(script);

    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, []);

  const handleGoogleCallback = async (response: any) => {
    setLocalError(null);
    clearError();
    setLoading(true);

    try {
      if (!response.credential) {
        setLocalError('No se pudo obtener el token de Google');
        return;
      }

      await googleLogin(response.credential);
      onSuccess?.();
    } catch (err: any) {
      setLocalError(err.message || 'Error en login con Google');
    } finally {
      setLoading(false);
    }
  };

  const displayError = localError || error;

  return (
    <div className="w-full">
      {displayError && (
        <div className="flex gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-800">{displayError}</p>
        </div>
      )}

      <div
        ref={googleButtonRef}
        className={loading ? 'opacity-50 pointer-events-none' : ''}
      />

      {loading && (
        <div className="text-center text-sm text-gray-600 mt-2">
          Autenticando con Google...
        </div>
      )}
    </div>
  );
};

export default GoogleLoginButton;
