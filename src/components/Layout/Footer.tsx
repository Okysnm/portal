/**
 * Footer - Pie de página
 * NewsPro Portal - Footer Component
 */

import React from 'react';
import { Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-800 text-white py-12 mt-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="text-xl font-bold mb-4">NewsPro</h3>
            <p className="text-gray-400">
              Portal de noticias moderno y confiable.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Secciones</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <a href="#" className="hover:text-white transition">
                  Política
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Economía
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Tecnología
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Deportes
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Información</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <a href="#" className="hover:text-white transition">
                  Contacto
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Política de privacidad
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition">
                  Términos de uso
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 pt-8">
          <div className="flex items-center justify-between">
            <p className="text-gray-400">
              {currentYear} NewsPro. Todos los derechos reservados.
            </p>
            <div className="flex items-center gap-2 text-gray-400">
              Hecho con
              <Heart className="h-5 w-5 text-red-500" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
