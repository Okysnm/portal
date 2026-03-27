/**
 * AdminStats - Panel de estadísticas para administradores
 * NewsPro Portal - Admin Statistics Component
 */

import React, { useEffect, useState } from 'react';
import ApiClient from '../../api/client';
import { BarChart3, Users, MessageSquare, Newspaper, Loader } from 'lucide-react';

interface StatsData {
  totalNoticias: number;
  totalUsuarios: number;
  totalComentariosPendientes: number;
  noticiasPorCategoria: Array<{ nombre: string; cantidad: number }>;
  topNoticias: Array<{ id: number; titulo: string; visitas: number }>;
  periodistasActivos: Array<{ nombre: string; cantidad_noticias: number }>;
  ultimasNoticias: Array<{ titulo: string; estado: string }>;
}

export const AdminStats: React.FC = () => {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await ApiClient.getAdminStats();
      if (response.success) {
        setStats(response.data);
      } else {
        setError(response.message);
      }
    } catch (err: any) {
      setError(err.message || 'Error al cargar estadísticas');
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

  if (error || !stats) {
    return (
      <div className="bg-red-50 border border-red-200 rounded p-4 text-red-800">
        {error || 'Error al cargar estadísticas'}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-6 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total de noticias</p>
              <p className="text-3xl font-bold text-blue-600">
                {stats.totalNoticias}
              </p>
            </div>
            <Newspaper className="h-12 w-12 text-blue-600 opacity-20" />
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Usuarios activos</p>
              <p className="text-3xl font-bold text-green-600">
                {stats.totalUsuarios}
              </p>
            </div>
            <Users className="h-12 w-12 text-green-600 opacity-20" />
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Comentarios pendientes</p>
              <p className="text-3xl font-bold text-orange-600">
                {stats.totalComentariosPendientes}
              </p>
            </div>
            <MessageSquare className="h-12 w-12 text-orange-600 opacity-20" />
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Categorías</p>
              <p className="text-3xl font-bold text-purple-600">
                {stats.noticiasPorCategoria.length}
              </p>
            </div>
            <BarChart3 className="h-12 w-12 text-purple-600 opacity-20" />
          </div>
        </div>
      </div>

      {/* Noticias por categoría */}
      <div className="bg-white rounded-lg p-6 shadow">
        <h3 className="text-lg font-bold mb-4">Noticias por categoría</h3>
        <div className="space-y-3">
          {stats.noticiasPorCategoria.map((cat, idx) => (
            <div key={idx} className="flex items-center justify-between">
              <span className="text-gray-700">{cat.nombre}</span>
              <div className="w-48 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{
                    width: `${
                      (cat.cantidad /
                        Math.max(
                          ...stats.noticiasPorCategoria.map((c) => c.cantidad)
                        )) *
                      100
                    }%`,
                  }}
                />
              </div>
              <span className="text-gray-600 text-sm ml-4">{cat.cantidad}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Top noticias */}
      <div className="bg-white rounded-lg p-6 shadow">
        <h3 className="text-lg font-bold mb-4">Top 5 noticias más visitadas</h3>
        <div className="space-y-3">
          {stats.topNoticias.map((noticia, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 border border-gray-200 rounded">
              <span className="text-gray-700">{noticia.titulo}</span>
              <span className="text-blue-600 font-semibold">
                {noticia.visitas} visitas
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Periodistas activos */}
      <div className="bg-white rounded-lg p-6 shadow">
        <h3 className="text-lg font-bold mb-4">Periodistas más activos</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200">
              <tr>
                <th className="pb-2 text-gray-700">Periodista</th>
                <th className="pb-2 text-gray-700">Noticias</th>
              </tr>
            </thead>
            <tbody>
              {stats.periodistasActivos.slice(0, 10).map((p, idx) => (
                <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-2">{p.nombre}</td>
                  <td className="py-2 font-semibold">{p.cantidad_noticias}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminStats;
