/**
 * CommentForm - Formulario para crear comentarios
 * NewsPro Portal - Comment Form Component
 */

import React, { useState } from 'react';
import ApiClient from '../../api/client';
import { AlertCircle } from 'lucide-react';

interface CommentFormProps {
  newsId: number;
  onCommentAdded?: () => void;
}

export const CommentForm: React.FC<CommentFormProps> = ({
  newsId,
  onCommentAdded,
}) => {
  const [texto, setTexto] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!texto.trim()) {
      setError('El comentario no puede estar vacío');
      return;
    }

    if (texto.length > 1000) {
      setError('El comentario es muy largo (máximo 1000 caracteres)');
      return;
    }

    setLoading(true);

    try {
      const response = await ApiClient.createComment({
        noticia_id: newsId,
        texto: texto.trim(),
      });

      if (response.success) {
        setSuccess(true);
        setTexto('');
        onCommentAdded?.();

        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.message || 'Error al crear comentario');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
      <h3 className="font-semibold mb-4">Dejar un comentario</h3>

      {error && (
        <div className="flex gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-3 mb-4 bg-green-50 border border-green-200 rounded text-green-800">
          Comentario creado. Pendiente de aprobación.
        </div>
      )}

      <div className="mb-4">
        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escribe tu comentario aquí..."
          maxLength={1000}
          disabled={loading}
          className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          rows={4}
        />
        <div className="text-xs text-gray-500 mt-1">
          {texto.length}/1000
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded transition"
      >
        {loading ? 'Enviando...' : 'Enviar comentario'}
      </button>
    </form>
  );
};

export default CommentForm;
