import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './components/LoginPage';
import { SeriesVertApp } from './components/SeriesVertApp';

// --- 11. (NUEVO) COMPONENTE APP (Router principal) ---
// Este es el componente que decide si mostrar el Login o la App
export default function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}

// Componente hijo que puede acceder al contexto
const AppRouter: React.FC = () => {
  const { isAuthenticated, loading } = useAuth();

  // Muestra un 'Cargando...' global mientras se verifica el token
  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-black text-blue-500">
        <p className="text-2xl">Cargando...</p>
      </div>
    );
  }

  // Si está autenticado, muestra la app principal. Si no, la página de Login.
  return isAuthenticated ? <SeriesVertApp /> : <LoginPage />;
};