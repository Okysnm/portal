/**
 * AdminModeration - Panel de moderación de comentarios
 * NewsPro Portal - Admin Moderation Component
 */

import React, { useEffect, useState } from 'react';
import ApiClient from '../../api/client';
import { Check, X, Loader, Calendar } from 'lucide-react';

export const AdminModeration: React.FC = () => {
  const [comentarios, setComentarios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [processingId, setProcessingId] = useState<number | null>(null);

  useEffect(() => {
    loadPendingComments();
  }, [page]);

  const loadPendingComments = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await ApiClient.getPendingModeration(page);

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

  const handleApprove = async (id: number) => {
    setProcessingId(id);

    try {
      const response = await ApiClient.approveComment(id);

      if (response.success) {
        setComentarios((prev) => prev.filter((c) => c.id !== id));
      } else {
        alert(response.message);
      }
    } catch (err: any) {
      alert(err.message || 'Error al aprobar comentario');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: number) => {
    if (!confirm('¿Estás seguro de que deseas rechazar este comentario?')) {
      return;
    }

    setProcessingId(id);

    try {
      const response = await ApiClient.rejectComment(id);

      if (response.success) {
        setComentarios((prev) => prev.filter((c) => c.id !== id));
      } else {
        alert(response.message);
      }
    } catch (err: any) {
      alert(err.message || 'Error al rechazar comentario');
    } finally {
      setProcessingId(null);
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

  if (comentarios.length === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded p-8 text-center text-green-800">
        No hay comentarios pendientes de aprobación
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">
          Moderación de comentarios ({comentarios.length})
        </h2>
      </div>

      <div className="space-y-4">
        {comentarios.map((comentario) => (
          <div
            key={comentario.id}
            className="bg-white border border-gray-200 rounded-lg p-6"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="font-semibold text-lg">{comentario.noticia}</h4>
                <p className="text-sm text-gray-600">Por {comentario.usuario}</p>
                <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                  <Calendar className="h-3 w-3" />
                  {new Date(comentario.fecha_creacion).toLocaleDateString(
                    'es-ES'
                  )}
                </div>
              </div>
              <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded text-xs font-semibold">
                Pendiente
              </span>
            </div>

            <div className="bg-gray-50 rounded p-4 mb-4">
              <p className="text-gray-700">{comentario.texto}</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleApprove(comentario.id)}
                disabled={processingId === comentario.id}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded transition"
              >
                <Check className="h-5 w-5" />
                Aprobar
              </button>

              <button
                onClick={() => handleReject(comentario.id)}
                disabled={processingId === comentario.id}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-4 py-2 rounded transition"
              >
                <X className="h-5 w-5" />
                Rechazar
              </button>
            </div>
          </div>
        ))}
      </div>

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

export default AdminModeration;
