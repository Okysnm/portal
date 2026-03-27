/**
 * CommentList - Listado de comentarios
 * NewsPro Portal - Comment List Component
 */

import React, { useState, useEffect } from 'react';
import ApiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import CommentForm from './CommentForm';
import { Calendar, Loader } from 'lucide-react';

interface CommentListProps {
  newsId: number;
}

export const CommentList: React.FC<CommentListProps> = ({ newsId }) => {
  const { isAuthenticated } = useAuth();
  const [comentarios, setComentarios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    loadComments();
  }, [newsId, page, refreshTrigger]);

  const loadComments = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await ApiClient.getComments(newsId, page);

      if (response.success) {
        setComentarios(response.data || []);
        if (response.pagination) {
          setTotalPages(response.pagination.totalPages);
        }
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.message || 'Error al cargar comentarios');
    } finally {
      setLoading(false);
    }
  };

  const handleCommentAdded = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader className="h-6 w-6 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {isAuthenticated && (
        <CommentForm newsId={newsId} onCommentAdded={handleCommentAdded} />
      )}

      {!isAuthenticated && (
        <div className="bg-blue-50 border border-blue-200 rounded p-4 text-blue-800">
          Inicia sesión para dejar un comentario
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded p-4 text-red-800">
          {error}
        </div>
      )}

      {comentarios.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded p-8 text-center text-gray-600">
          No hay comentarios aún
        </div>
      ) : (
        <div className="space-y-4">
          {comentarios.map((comentario) => (
            <div
              key={comentario.id}
              className="border border-gray-200 rounded-lg p-4"
            >
              <div className="flex items-center gap-3 mb-2">
                {comentario.avatar_url && (
                  <img
                    src={comentario.avatar_url}
                    alt={comentario.usuario}
                    className="h-10 w-10 rounded-full"
                  />
                )}
                <div>
                  <p className="font-semibold">{comentario.usuario}</p>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Calendar className="h-3 w-3" />
                    {new Date(comentario.fecha_creacion).toLocaleDateString(
                      'es-ES'
                    )}
                  </div>
                </div>
              </div>
              <p className="text-gray-700">{comentario.texto}</p>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-4 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
          >
            Anterior
          </button>

          <span className="text-sm text-gray-600 self-center">
            Página {page} de {totalPages}
          </span>

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
};

export default CommentList;
