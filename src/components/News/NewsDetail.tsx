/**
 * NewsDetail - Detalle completo de una noticia
 * NewsPro Portal - News Detail Component
 */

import React, { useState, useEffect } from 'react';
import ApiClient from '../../api/client';
import { Eye, Heart, Calendar, Share2, ArrowLeft } from 'lucide-react';
import CommentList from '../Comments/CommentList';

interface NewsDetailProps {
  newsId: number;
  onBack?: () => void;
}

export const NewsDetail: React.FC<NewsDetailProps> = ({ newsId, onBack }) => {
  const [noticia, setNoticia] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadNews();
  }, [newsId]);

  const loadNews = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await ApiClient.getNewsById(newsId);

      if (response.success) {
        setNoticia(response.data);
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.message || 'Error al cargar noticia');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    if (noticia && navigator.share) {
      navigator.share({
        title: noticia.titulo,
        text: noticia.resumen,
        url: window.location.href,
      });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !noticia) {
    return (
      <div>
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center gap-2 mb-4 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded"
          >
            <ArrowLeft className="h-5 w-5" />
            Volver
          </button>
        )}
        <div className="bg-red-50 border border-red-200 rounded p-4 text-red-800">
          {error || 'Noticia no encontrada'}
        </div>
      </div>
    );
  }

  const formattedDate = new Date(noticia.fecha_publicacion).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <article className="max-w-4xl mx-auto">
      {onBack && (
        <button
          onClick={onBack}
          className="flex items-center gap-2 mb-6 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded"
        >
          <ArrowLeft className="h-5 w-5" />
          Volver
        </button>
      )}

      {noticia.imagen_url && (
        <div className="mb-6 rounded-lg overflow-hidden h-96 bg-gray-200">
          <img
            src={noticia.imagen_url}
            alt={noticia.titulo}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="space-y-4">
        <h1 className="text-4xl font-bold text-balance">{noticia.titulo}</h1>

        <div className="flex items-center gap-6 text-gray-600 border-y py-3">
          <div className="flex items-center gap-2">
            <span className="font-medium">{noticia.autor}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            {formattedDate}
          </div>
          <div className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            {noticia.visitas}
          </div>
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            {noticia.likes}
          </div>
        </div>

        {noticia.resumen && (
          <p className="text-xl text-gray-700 italic">{noticia.resumen}</p>
        )}

        <button
          onClick={handleShare}
          className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded"
        >
          <Share2 className="h-5 w-5" />
          Compartir
        </button>

        {noticia.video_url && (
          <div className="my-6 aspect-video">
            <iframe
              src={noticia.video_url}
              title="Video"
              className="w-full h-full rounded-lg"
              allowFullScreen
            ></iframe>
          </div>
        )}

        <div
          className="prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: noticia.contenido_html }}
        />

        <div className="mt-8 pt-8 border-t">
          <h2 className="text-2xl font-bold mb-6">Comentarios</h2>
          <CommentList newsId={noticia.id} />
        </div>
      </div>
    </article>
  );
};

export default NewsDetail;
