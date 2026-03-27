/**
 * NewsList - Listado de noticias con paginación
 * NewsPro Portal - News List Component
 */

import React, { useState, useEffect } from 'react';
import ApiClient from '../../api/client';
import NewsCard from './NewsCard';
import { ChevronLeft, ChevronRight, Loader } from 'lucide-react';

interface NewsListProps {
  category?: string;
  onSelectNews?: (newsId: number) => void;
}

export const NewsList: React.FC<NewsListProps> = ({ category, onSelectNews }) => {
  const [noticias, setNoticias] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    loadNews();
  }, [page, category]);

  const loadNews = async () => {
    setLoading(true);
    setError(null);

    try {
      let response;

      if (category) {
        response = await ApiClient.getNewsByCategory(category, page);
      } else {
        response = await ApiClient.getNews(page, pageSize);
      }

      if (response.success) {
        setNoticias(response.data || []);
        if (response.pagination) {
          setTotalPages(response.pagination.totalPages);
        }
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.message || 'Error al cargar noticias');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded p-4 text-red-800">
        {error}
      </div>
    );
  }

  if (noticias.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded p-8 text-center text-gray-600">
        No hay noticias disponibles
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {noticias.map((noticia) => (
          <NewsCard
            key={noticia.id}
            {...noticia}
            onClick={() => onSelectNews?.(noticia.id)}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-5 w-5" />
            Anterior
          </button>

          <span className="text-sm text-gray-600">
            Página {page} de {totalPages}
          </span>

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Siguiente
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default NewsList;
