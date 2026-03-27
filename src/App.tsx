/**
 * App - Componente principal de la aplicación
 * NewsPro Portal - Main App Component
 */

import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import LoginForm from './components/Auth/LoginForm';
import RegisterForm from './components/Auth/RegisterForm';
import NewsList from './components/News/NewsList';
import NewsDetail from './components/News/NewsDetail';
import './App.css';

type Page = 'home' | 'login' | 'registro' | 'noticias' | 'news-detail' | 'crear-noticia' | 'admin';

interface AppState {
  currentPage: Page;
  selectedNewsId?: number;
}

function AppContent() {
  const [appState, setAppState] = useState<AppState>({
    currentPage: 'home',
  });

  const handleNavigate = (page: string) => {
    setAppState({
      currentPage: page as Page,
      selectedNewsId: undefined,
    });
    window.scrollTo(0, 0);
  };

  const handleSelectNews = (newsId: number) => {
    setAppState({
      currentPage: 'news-detail',
      selectedNewsId: newsId,
    });
    window.scrollTo(0, 0);
  };

  const handleBackFromDetail = () => {
    setAppState({
      currentPage: 'noticias',
      selectedNewsId: undefined,
    });
  };

  const renderPage = () => {
    switch (appState.currentPage) {
      case 'login':
        return (
          <div className="max-w-md mx-auto py-12">
            <LoginForm onSuccess={() => handleNavigate('home')} />
          </div>
        );

      case 'registro':
        return (
          <div className="max-w-md mx-auto py-12">
            <RegisterForm onSuccess={() => handleNavigate('home')} />
          </div>
        );

      case 'noticias':
        return (
          <div className="max-w-7xl mx-auto py-8">
            <h1 className="text-3xl font-bold mb-8">Todas las noticias</h1>
            <NewsList onSelectNews={handleSelectNews} />
          </div>
        );

      case 'news-detail':
        return appState.selectedNewsId ? (
          <div className="max-w-7xl mx-auto py-8">
            <NewsDetail
              newsId={appState.selectedNewsId}
              onBack={handleBackFromDetail}
            />
          </div>
        ) : (
          <div>Noticia no encontrada</div>
        );

      case 'crear-noticia':
        return (
          <div className="max-w-2xl mx-auto py-12">
            <div className="bg-blue-50 border border-blue-200 rounded p-6 text-blue-800">
              Módulo de creación de noticias - Próximamente
            </div>
          </div>
        );

      case 'admin':
        return (
          <div className="max-w-7xl mx-auto py-12">
            <div className="bg-blue-50 border border-blue-200 rounded p-6 text-blue-800">
              Panel de administración - Próximamente
            </div>
          </div>
        );

      case 'home':
      default:
        return (
          <div className="max-w-7xl mx-auto py-12">
            <section className="mb-12">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg p-12 text-center">
                <h1 className="text-4xl font-bold mb-4">Bienvenido a NewsPro</h1>
                <p className="text-xl mb-6">
                  Tu portal de noticias confiable y actualizado
                </p>
                <button
                  onClick={() => handleNavigate('noticias')}
                  className="bg-white text-blue-600 hover:bg-gray-100 font-bold py-3 px-8 rounded-lg transition"
                >
                  Explorar noticias
                </button>
              </div>
            </section>

            <section className="mb-12">
              <h2 className="text-3xl font-bold mb-8">Últimas noticias</h2>
              <NewsList onSelectNews={handleSelectNews} />
            </section>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Header onNavigate={handleNavigate} />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
