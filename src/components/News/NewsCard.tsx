/**
 * NewsCard - Componente para mostrar una noticia resumida
 * NewsPro Portal - News Card Component
 */

import React from 'react';
import { Eye, Heart, Calendar } from 'lucide-react';

interface NewsCardProps {
  id: number;
  titulo: string;
  slug: string;
  resumen?: string;
  imagen_url?: string;
  visitas: number;
  likes: number;
  autor: string;
  fecha_publicacion: string;
  onClick?: () => void;
}

export const NewsCard: React.FC<NewsCardProps> = ({
  id,
  titulo,
  slug,
  resumen,
  imagen_url,
  visitas,
  likes,
  autor,
  fecha_publicacion,
  onClick,
}) => {
  const formattedDate = new Date(fecha_publicacion).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg overflow-hidden shadow hover:shadow-lg transition cursor-pointer"
    >
      {imagen_url && (
        <div className="h-48 overflow-hidden bg-gray-200">
          <img
            src={imagen_url}
            alt={titulo}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="p-4">
        <h3 className="font-bold text-lg mb-2 line-clamp-2 text-balance">{titulo}</h3>

        {resumen && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{resumen}</p>
        )}

        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
          <span>{autor}</span>
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            {formattedDate}
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-gray-600">
          <div className="flex items-center gap-1">
            <Eye className="h-4 w-4" />
            {visitas}
          </div>
          <div className="flex items-center gap-1">
            <Heart className="h-4 w-4" />
            {likes}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsCard;
