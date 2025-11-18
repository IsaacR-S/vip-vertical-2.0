import React, { 
    useState, 
    useEffect, 
    createContext, 
    useContext, 
    ReactNode 
  } from 'react';
  import { api } from '../api';
  import { IUsuario } from '../types';
  
  // --- 3. CONTEXTO DE AUTENTICACIÓN (El "cerebro" del login) ---
  interface AuthContextType {
    isAuthenticated: boolean;
    user: IUsuario | null;
    loading: boolean;
    login: (name: string, password: string) => Promise<void>;
    logout: () => void;
    registerUser: (name: string, password: string, isAdmin: boolean) => Promise<void>;
  }
  
  const AuthContext = createContext<AuthContextType | undefined>(undefined);
  
  // Hook para usar el contexto
  export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
      throw new Error('useAuth debe ser usado dentro de un AuthProvider');
    }
    return context;
  };
  
  // Proveedor del contexto (envuelve toda la app)
  export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<IUsuario | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
  
    // Función para cargar los datos del usuario si hay un token
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        api.defaults.headers.common['x-auth-token'] = token;
        try {
          const res = await api.get('/auth/me'); // Llama a la nueva ruta del backend
          setUser(res.data);
          setIsAuthenticated(true);
        } catch (err) {
          console.error("Token no válido, deslogueando.");
          logout(); // Limpia si el token es malo
        }
      }
      setLoading(false);
    };
  
    useEffect(() => {
      loadUser();
    }, []);
  
    const login = async (name: string, password: string) => {
      try {
        const res = await api.post('/auth/login', { name, password });
        localStorage.setItem('token', res.data.token);
        await loadUser(); // Carga los datos del usuario después del login
      } catch (err: any) {
        console.error('Error de login:', err.response?.data?.msg || err.message);
        throw new Error(err.response?.data?.msg || 'Error al iniciar sesión');
      }
    };
  
    const logout = () => {
      localStorage.removeItem('token');
      delete api.defaults.headers.common['x-auth-token'];
      setUser(null);
      setIsAuthenticated(false);
    };
  
    // Función para que el Admin cree usuarios
    const registerUser = async (name: string, password: string, isAdmin: boolean) => {
      try {
        await api.post('/auth/register', { name, password, isAdmin });
      } catch (err: any) {
        console.error('Error de registro:', err.response?.data?.msg || err.message);
        throw new Error(err.response?.data?.msg || 'Error al registrar usuario');
      }
    };
  
    return (
      <AuthContext.Provider value={{ isAuthenticated, user, loading, login, logout, registerUser }}>
        {children}
      </AuthContext.Provider>
    );
  };