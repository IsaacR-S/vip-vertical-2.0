import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { Eye, EyeOff } from 'lucide-react';

// --- 9. (NUEVO) COMPONENTE LOGIN PAGE ---
export const LoginPage: React.FC = () => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const auth = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await auth.login(name, password);
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex items-center justify-center text-white p-4">
      {/* Efectos de luz */}
      <div className="absolute left-0 top-0 w-1/3 h-1/3 bg-blue-800/30 blur-[150px] rounded-full" />
      <div className="absolute right-0 bottom-0 w-1/3 h-1/3 bg-blue-800/30 blur-[150px] rounded-full" />
      
      <div className="relative z-10 w-full max-w-sm">
        <h1 className="text-4xl font-bold text-blue-600 text-center mb-8">VerticalVip</h1>
        
        <form 
          className="bg-gray-800/80 backdrop-blur-md p-8 rounded-lg shadow-2xl"
          onSubmit={handleSubmit}
        >
          <h2 className="text-2xl font-semibold text-white mb-6 text-center">Iniciar Sesión</h2>
          
          {error && (
            <p className="bg-red-500/20 text-red-300 p-3 rounded-md mb-4 text-sm">{error}</p>
          )}

          <div className="mb-4">
            <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">Nombre</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="mb-6">
            <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">Contraseña</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>
          
          <Button type="submit" variant="danger" className="w-full font-bold" disabled={loading}>
            {loading ? 'Cargando...' : 'Entrar'}
          </Button>
        </form>
      </div>
    </div>
  );
};