/**
 * Header - Encabezado de la aplicación
 * NewsPro Portal - Header Component
 */

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Menu, X, LogOut, User, Settings } from 'lucide-react';

interface HeaderProps {
  onNavigate?: (page: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavigate }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      onNavigate?.('home');
    } catch (err) {
      console.error('Error logging out:', err);
    }
  };

  return (
    <header className="bg-blue-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <div
            className="text-2xl font-bold cursor-pointer"
            onClick={() => onNavigate?.('home')}
          >
            NewsPro
          </div>

          {/* Desktop Menu */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => onNavigate?.('home')}
              className="hover:bg-blue-700 px-3 py-2 rounded transition"
            >
              Inicio
            </button>
            <button
              onClick={() => onNavigate?.('noticias')}
              className="hover:bg-blue-700 px-3 py-2 rounded transition"
            >
              Noticias
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                {user?.rol === 'Periodista' || user?.rol === 'SuperAdmin' ? (
                  <button
                    onClick={() => onNavigate?.('crear-noticia')}
                    className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded transition"
                  >
                    Nueva noticia
                  </button>
                ) : null}

                {user?.rol === 'SuperAdmin' && (
                  <button
                    onClick={() => onNavigate?.('admin')}
                    className="flex items-center gap-2 hover:bg-blue-700 px-3 py-2 rounded transition"
                  >
                    <Settings className="h-5 w-5" />
                    Admin
                  </button>
                )}

                <div className="flex items-center gap-2">
                  {user?.avatar_url && (
                    <img
                      src={user.avatar_url}
                      alt={user.nombre}
                      className="h-8 w-8 rounded-full"
                    />
                  )}
                  <span>{user?.nombre}</span>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 hover:bg-blue-700 px-3 py-2 rounded transition"
                >
                  <LogOut className="h-5 w-5" />
                  Salir
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => onNavigate?.('login')}
                  className="hover:bg-blue-700 px-4 py-2 rounded transition"
                >
                  Iniciar sesión
                </button>
                <button
                  onClick={() => onNavigate?.('registro')}
                  className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded transition"
                >
                  Registrarse
                </button>
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <nav className="md:hidden mt-4 space-y-2 pb-4">
            <button
              onClick={() => {
                onNavigate?.('home');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left hover:bg-blue-700 px-3 py-2 rounded transition"
            >
              Inicio
            </button>
            <button
              onClick={() => {
                onNavigate?.('noticias');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left hover:bg-blue-700 px-3 py-2 rounded transition"
            >
              Noticias
            </button>

            {isAuthenticated ? (
              <>
                {user?.rol === 'Periodista' || user?.rol === 'SuperAdmin' ? (
                  <button
                    onClick={() => {
                      onNavigate?.('crear-noticia');
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full text-left bg-green-500 hover:bg-green-600 px-3 py-2 rounded transition"
                  >
                    Nueva noticia
                  </button>
                ) : null}

                {user?.rol === 'SuperAdmin' && (
                  <button
                    onClick={() => {
                      onNavigate?.('admin');
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full text-left hover:bg-blue-700 px-3 py-2 rounded transition"
                  >
                    Panel de Admin
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  className="block w-full text-left hover:bg-blue-700 px-3 py-2 rounded transition"
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    onNavigate?.('login');
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left hover:bg-blue-700 px-3 py-2 rounded transition"
                >
                  Iniciar sesión
                </button>
                <button
                  onClick={() => {
                    onNavigate?.('registro');
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left bg-green-500 hover:bg-green-600 px-3 py-2 rounded transition"
                >
                  Registrarse
                </button>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
