import React, { 
  useState, 
  useEffect, 
  useRef, 
  forwardRef, 
  createContext, 
  useContext, 
  ReactNode 
} from 'react';
import axios from 'axios';
import { 
  Menu, 
  Play, 
  Plus, 
  CalendarDays, 
  Clapperboard, 
  X,
  UploadCloud,
  Users, // Icono para 'Gestionar Usuarios'
  Video, // Icono para 'Gestionar Series'
  LogOut, // Icono para 'Cerrar Sesión'
  Edit,   // Icono para 'Editar'
  Trash,  // Icono para 'Borrar'
  ShieldCheck, // Icono para 'Admin'
  Eye, // Icono para 'Ver'
  EyeOff // Icono para 'Ocultar'
} from 'lucide-react';

// --- 1. CONFIGURACIÓN DE AXIOS (para enviar el token en cada petición) ---
const api = axios.create({
  baseURL: '/api', // Todas las peticiones irán a /api
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['x-auth-token'] = token;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});


// --- 2. INTERFACES DE DATOS ---
interface ISerie {
  _id: string;
  titulo: string;
  year: string;
  genre: string;
  synopsis: string;
  cast: string[];
  director: string;
  urlVideo: string; 
  urlImagenDeFondo: string; 
  numeroTemporadas?: number;
}

interface IUsuario {
  _id: string;
  name: string;
  isAdmin: boolean;
  createdAt: string;
}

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
const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

// Proveedor del contexto (envuelve toda la app)
const AuthProvider = ({ children }: { children: ReactNode }) => {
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


// --- 4. COMPONENTE BUTTON (Sin cambios) ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "ghost" | "default" | "danger" | "outline"; 
  size?: "icon" | "default" | "sm";
  children: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, children, ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background";
    
    const variantStyles = {
      default: "bg-white text-black hover:bg-white/90",
      ghost: "hover:bg-white/20 hover:text-white",
      danger: "bg-blue-600 text-white hover:bg-blue-700", 
      outline: "border border-white/30 text-white hover:bg-white/10"
    };

    const sizeStyles = {
      default: "h-10 py-2 px-4",
      sm: "h-8 px-3 text-sm", 
      icon: "h-10 w-10",
    };

    return (
      <button
        className={`${baseStyles} ${variantStyles[variant || 'default']} ${sizeStyles[size || 'default']} ${className}`}
        ref={ref}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";


// --- 5. COMPONENTE TRAILER MODAL (Sin cambios) ---
interface TrailerModalProps {
  videoUrl: string;
  onClose: () => void;
}

const TrailerModal: React.FC<TrailerModalProps> = ({ videoUrl, onClose }) => {
  if (!videoUrl) return null; 
  
  const finalVideoUrl = videoUrl.startsWith('http') ? videoUrl : `http://localhost:5002${videoUrl}`;

  return (
    <div 
      className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4"
      onClick={onClose} 
    >
      <div 
        className="relative w-full max-w-4xl aspect-video bg-black rounded-lg shadow-2xl"
        onClick={e => e.stopPropagation()} 
      >
        <button 
          onClick={onClose} 
          className="absolute -top-10 right-0 text-white hover:text-blue-500 transition-colors"
          aria-label="Cerrar video"
        >
          <X className="w-8 h-8" />
        </button>
        <video
          src={finalVideoUrl} 
          controls
          autoPlay
          className="w-full h-full rounded-lg"
        >
          Tu navegador no soporta la etiqueta de video.
        </video>
      </div>
    </div>
  );
};

// --- 6. COMPONENTE SERIESECTION (Sin cambios) ---
interface SeriesSectionProps {
  serie: ISerie;
}

function SeriesSection({ serie }: SeriesSectionProps) {
  const containerRef = useRef<HTMLElement>(null);
  const [showTrailerModal, setShowTrailerModal] = useState(false);

  useEffect(() => {
    const containerElement = containerRef.current;
    if (!containerElement) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
        } else {
          if (showTrailerModal) {
            setShowTrailerModal(false);
          }
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(containerElement);
    return () => {
      observer.unobserve(containerElement);
    };
  }, [showTrailerModal, serie.titulo]); 

  const handleReproducirClick = (e: React.MouseEvent) => {
    e.stopPropagation(); 
    setShowTrailerModal(true);
  };
  
  const finalImageUrl = serie.urlImagenDeFondo.startsWith('http') 
    ? serie.urlImagenDeFondo 
    : `http://localhost:5002${serie.urlImagenDeFondo}`;

  return (
    <section
      ref={containerRef}
      className="snap-start relative h-screen w-full overflow-hidden flex items-center justify-center bg-black"
    >
      {/* Efectos de luz */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2/3 h-2/3 bg-blue-800/20 blur-[150px] rounded-full" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1/4 bg-blue-900/20 blur-[100px]" />
      
      {/* Contenedor principal */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-center justify-items-center">

          {/* Columna Izquierda: Info */}
          <div className="text-white text-opacity-80 text-center lg:text-left p-4">
            <span className="inline-block bg-blue-600 px-3 py-1 text-sm font-bold rounded-full mb-4">
              {serie.genre}
            </span>
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">{serie.titulo}</h2>
            
            <div className="flex items-center justify-center lg:justify-start space-x-4 mb-4 text-lg">
              <div className="flex items-center space-x-1">
                <CalendarDays className="w-5 h-5" />
                <span>{serie.year}</span>
              </div>
              {serie.numeroTemporadas && (
                <div className="flex items-center space-x-1">
                  <Clapperboard className="w-5 h-5" />
                  <span>{serie.numeroTemporadas} Temporadas</span>
                </div>
              )}
            </div>
            <p className="text-base lg:text-lg mb-6 line-clamp-4">{serie.synopsis}</p>
            <div>
              <span className="text-sm text-opacity-60 block">Director</span>
              <h4 className="font-semibold text-white text-lg">{serie.director}</h4>
            </div>
          </div>

          {/* Columna Central: Teléfono */}
          <div className="flex justify-center p-4">
            <div 
              className="relative w-[300px] h-[600px] bg-black border-[14px] border-black rounded-[60px] shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-36 h-8 bg-black rounded-b-2xl z-20" />
              <img
                src={finalImageUrl}
                alt={serie.titulo}
                className="w-full h-full object-cover"
                onError={(e) => (e.currentTarget.src = 'https://placehold.co/300x600/111827/FFF?text=Error+Img')}
              />
            </div>
          </div>

          {/* Columna Derecha: Elenco y Botones */}
          <div className="text-white text-opacity-80 text-center lg:text-left p-4">
            <div>
              <span className="text-sm text-opacity-60 block">Elenco</span>
              <h4 className="font-semibold text-white text-lg mb-6">{serie.cast.join(', ')}</h4>
            </div>
            
            <div className="flex flex-col lg:flex-row items-center lg:items-start space-y-4 lg:space-y-0 lg:space-x-4">
              <Button 
                variant="danger" 
                className="font-bold"
                onClick={handleReproducirClick} 
              >
                <Play className="w-5 h-5 mr-2" fill="white" />
                Reproducir
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL DEL TRAILER */}
      {showTrailerModal && (
        <TrailerModal 
          videoUrl={serie.urlVideo} 
          onClose={() => setShowTrailerModal(false)} 
        />
      )}
    </section>
  );
}

// --- 7. COMPONENTE UPLOAD MODAL (Sin cambios) ---
interface UploadModalProps {
  onClose: () => void;
  onUploadSuccess: (newSerie: ISerie) => void;
  // (NUEVO) Prop para modo edición
  serieToEdit?: ISerie | null;
}

const UploadModal: React.FC<UploadModalProps> = ({ onClose, onUploadSuccess, serieToEdit }) => {
  const [formData, setFormData] = useState({
    titulo: serieToEdit?.titulo || '',
    year: serieToEdit?.year || '',
    genre: serieToEdit?.genre || '',
    synopsis: serieToEdit?.synopsis || '',
    cast: serieToEdit?.cast?.join(', ') || '',
    director: serieToEdit?.director || '',
    numeroTemporadas: serieToEdit?.numeroTemporadas?.toString() || '1',
  });
  const [imagenFile, setImagenFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const isEditMode = !!serieToEdit; // Estamos en modo edición si recibimos 'serieToEdit'

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    if (e.target.name === 'urlImagenDeFondo') {
      setImagenFile(e.target.files[0]);
    } else if (e.target.name === 'urlVideo') {
      setVideoFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // En modo edición, los archivos no son requeridos
    if (!isEditMode && (!imagenFile || !videoFile)) {
      setError('Debes seleccionar una imagen y un video.');
      return;
    }

    setIsUploading(true);
    setError(null);

    const data = new FormData();
    data.append('titulo', formData.titulo);
    data.append('year', formData.year);
    data.append('genre', formData.genre);
    data.append('synopsis', formData.synopsis);
    data.append('director', formData.director);
    data.append('numeroTemporadas', formData.numeroTemporadas);
    
    formData.cast.split(',').forEach(actor => data.append('cast', actor.trim()));
    
    // Solo añadimos los archivos si fueron seleccionados
    if (imagenFile) data.append('urlImagenDeFondo', imagenFile);
    if (videoFile) data.append('urlVideo', videoFile);

    try {
      let response;
      if (isEditMode && serieToEdit) {
        // --- Lógica de Edición (PUT) ---
        response = await api.put(`/series/${serieToEdit._id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        // --- Lógica de Creación (POST) ---
        response = await api.post('/series', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      onUploadSuccess(response.data); // El backend devuelve la serie actualizada/creada
      onClose();
    } catch (err: any) {
      console.error('Error al subir la serie:', err.response?.data?.msg || err.message);
      setError('No se pudo guardar la serie. Revisa la consola.');
    } finally {
      setIsUploading(false);
    }
  };

  // Helper para los inputs del formulario
  const renderInput = (name: string, label: string, type = 'text') => (
    <div className="mb-4">
      <label htmlFor={name} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
      <input
        type={type}
        id={name}
        name={name}
        value={(formData as any)[name]}
        onChange={handleChange}
        required
        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="bg-gray-800 p-6 rounded-lg shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-white">
            {isEditMode ? 'Editar Serie' : 'Subir Nueva Serie'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {renderInput('titulo', 'Título')}
          {renderInput('year', 'Año (ej: 2024)')}
          {renderInput('genre', 'Género (ej: Sci-Fi)')}
          {renderInput('numeroTemporadas', 'N° de Temporadas', 'number')}
          <div className="mb-4">
            <label htmlFor="synopsis" className="block text-sm font-medium text-gray-300 mb-1">Sinopsis</label>
            <textarea
              id="synopsis"
              name="synopsis"
              rows={3}
              value={formData.synopsis}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {renderInput('director', 'Director')}
          {renderInput('cast', 'Elenco (separado por comas)')}

          {/* Inputs de Archivos */}
          <div className="mb-4">
            <label htmlFor="urlImagenDeFondo" className="block text-sm font-medium text-gray-300 mb-1">
              Imagen de Portada {isEditMode && '(Opcional: solo si quieres cambiarla)'}
            </label>
            <input type="file" id="urlImagenDeFondo" name="urlImagenDeFondo" accept="image/*" onChange={handleFileChange} required={!isEditMode} className="w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"/>
          </div>
          <div className="mb-6">
            <label htmlFor="urlVideo" className="block text-sm font-medium text-gray-300 mb-1">
              Video (Trailer) {isEditMode && '(Opcional: solo si quieres cambiarlo)'}
            </label>
            <input type="file" id="urlVideo" name="urlVideo" accept="video/*" onChange={handleFileChange} required={!isEditMode} className="w-full text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"/>
          </div>

          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

          <Button type="submit" variant="danger" className="w-full font-bold" disabled={isUploading}>
            {isUploading ? 'Guardando...' : (isEditMode ? 'Guardar Cambios' : 'Subir Serie')}
          </Button>
        </form>
      </div>
    </div>
  );
};

// --- 8. (NUEVO) COMPONENTE ADMIN PANEL MODAL ---
interface AdminPanelModalProps {
  onClose: () => void;
  series: ISerie[];
  users: IUsuario[];
  onDataChange: () => void; // Para forzar recarga de datos
}

const AdminPanelModal: React.FC<AdminPanelModalProps> = ({ onClose, series, users, onDataChange }) => {
  const [currentTab, setCurrentTab] = useState<'series' | 'users'>('series');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [serieToEdit, setSerieToEdit] = useState<ISerie | null>(null);
  
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  
  const auth = useAuth(); // Para registrar nuevos usuarios

  // --- Funciones de Series ---
  const handleEditSerie = (serie: ISerie) => {
    setSerieToEdit(serie);
    setShowUploadModal(true);
  };

  const handleDeleteSerie = async (serieId: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta serie? Esta acción no se puede deshacer.')) {
      try {
        await api.delete(`/series/${serieId}`);
        onDataChange(); // Recarga los datos en la app principal
      } catch (err) {
        alert('Error al eliminar la serie.');
      }
    }
  };

  // --- Funciones de Usuarios ---
  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
      try {
        await api.delete(`/users/${userId}`);
        onDataChange(); // Recarga los datos
      } catch (err: any) {
        alert(err.response?.data?.msg || 'Error al eliminar el usuario.');
      }
    }
  };
  
  const handleToggleAdmin = async (user: IUsuario) => {
     if (window.confirm(`¿Seguro que quieres ${user.isAdmin ? 'quitar' : 'dar'} permisos de admin a ${user.name}?`)) {
        try {
          await api.put(`/users/${user._id}`, { isAdmin: !user.isAdmin });
          onDataChange(); // Recarga los datos
        } catch (err) {
          alert('Error al actualizar el usuario.');
        }
     }
  };
  
  const handleRegisterUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = e.target as typeof e.target & {
      name: { value: string };
      password: { value: string };
      isAdmin: { checked: boolean };
    };
    
    try {
      await auth.registerUser(
        target.name.value, 
        target.password.value, 
        target.isAdmin.checked
      );
      alert('Usuario creado exitosamente');
      target.name.value = '';
      target.password.value = '';
      target.isAdmin.checked = false;
      setShowRegisterModal(false);
      onDataChange(); // Recarga la lista de usuarios
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };


  return (
    <>
      <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-4" onClick={onClose}>
        <div 
          className="bg-gray-800 p-6 rounded-lg shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          {/* Header del Modal */}
          <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-4">
            <h2 className="text-2xl font-bold text-white">Panel de Administrador</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>
          
          {/* Pestañas (Tabs) */}
          <div className="flex space-x-2 border-b border-gray-700 mb-4">
            <button 
              onClick={() => setCurrentTab('series')}
              className={`py-2 px-4 font-medium ${currentTab === 'series' ? 'border-b-2 border-blue-500 text-white' : 'text-gray-400'}`}
            >
              <Video className="w-4 h-4 mr-2 inline" />
              Gestionar Series ({series.length})
            </button>
            <button 
              onClick={() => setCurrentTab('users')}
              className={`py-2 px-4 font-medium ${currentTab === 'users' ? 'border-b-2 border-blue-500 text-white' : 'text-gray-400'}`}
            >
              <Users className="w-4 h-4 mr-2 inline" />
              Gestionar Usuarios ({users.length})
            </button>
          </div>
          
          {/* Contenido de las Pestañas (con scroll) */}
          <div className="flex-1 overflow-y-auto">
            
            {/* --- Pestaña de Series --- */}
            {currentTab === 'series' && (
              <div>
                <table className="w-full text-left text-sm text-gray-300">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="py-2">Título</th>
                      <th className="py-2">Género</th>
                      <th className="py-2">Año</th>
                      <th className="py-2">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {series.map(serie => (
                      <tr key={serie._id} className="border-b border-gray-700 hover:bg-gray-700/50">
                        <td className="py-3">{serie.titulo}</td>
                        <td className="py-3">{serie.genre}</td>
                        <td className="py-3">{serie.year}</td>
                        <td className="py-3 flex space-x-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-400" onClick={() => handleEditSerie(serie)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400" onClick={() => handleDeleteSerie(serie._id)}>
                            <Trash className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
            {/* --- Pestaña de Usuarios --- */}
            {currentTab === 'users' && (
              <div>
                <Button variant="danger" size="sm" className="mb-4" onClick={() => setShowRegisterModal(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Crear Nuevo Usuario
                </Button>
                
                {/* Modal para Registrar Usuario (dentro del modal de admin) */}
                {showRegisterModal && (
                  <div className="fixed inset-0 z-[110] bg-black/80 flex items-center justify-center" onClick={() => setShowRegisterModal(false)}>
                    <form 
                      className="bg-gray-700 p-6 rounded-lg" 
                      onClick={e => e.stopPropagation()}
                      onSubmit={handleRegisterUser}
                    >
                      <h3 className="text-lg font-bold mb-4">Nuevo Usuario</h3>
                      <div className="mb-4">
                        <label className="block text-sm mb-1">Nombre</label>
                        <input name="name" required className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white" />
                      </div>
                      <div className="mb-4">
                        <label className="block text-sm mb-1">Contraseña</label>
                        <input name="password" type="password" required className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white" />
                      </div>
                      <div className="mb-4 flex items-center">
                        <input name="isAdmin" id="isAdmin" type="checkbox" className="h-4 w-4 rounded" />
                        <label htmlFor="isAdmin" className="ml-2 text-sm">¿Es Administrador?</label>
                      </div>
                      <Button type="submit" variant="danger" className="w-full">Crear</Button>
                    </form>
                  </div>
                )}

                {/* Tabla de Usuarios */}
                <table className="w-full text-left text-sm text-gray-300">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="py-2">Nombre</th>
                      <th className="py-2">Admin</th>
                      <th className="py-2">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user._id} className="border-b border-gray-700 hover:bg-gray-700/50">
                        <td className="py-3">{user.name}</td>
                        <td className="py-3">
                          {user.isAdmin ? <ShieldCheck className="w-5 h-5 text-green-400" /> : <X className="w-5 h-5 text-gray-500" />}
                        </td>
                        <td className="py-3 flex space-x-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-400" onClick={() => handleToggleAdmin(user)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          {/* Evita que el admin actual se borre a sí mismo */}
                          {auth.user?._id !== user._id && (
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400" onClick={() => handleDeleteUser(user._id)}>
                              <Trash className="w-4 h-4" />
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            
          </div>
        </div>
      </div>
      
      {/* Modal de Edición de Series (reutilizamos UploadModal) */}
      {showUploadModal && (
        <UploadModal 
          onClose={() => {
            setShowUploadModal(false);
            setSerieToEdit(null); // Limpiamos la serie a editar
          }}
          onUploadSuccess={(updatedSerie) => {
            onDataChange(); // Recargamos datos
            setShowUploadModal(false);
            setSerieToEdit(null);
          }}
          serieToEdit={serieToEdit}
        />
      )}
    </>
  );
};


// --- 9. (NUEVO) COMPONENTE LOGIN PAGE ---
const LoginPage: React.FC = () => {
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
    <div className="h-screen w-full flex items-center justify-center bg-black text-white p-4">
      {/* Efectos de luz */}
      <div className="absolute left-0 top-0 w-1/3 h-1/3 bg-blue-800/30 blur-[150px] rounded-full" />
      <div className="absolute right-0 bottom-0 w-1/3 h-1/3 bg-blue-800/30 blur-[150px] rounded-full" />
      
      <div className="relative z-10 w-full max-w-sm">
        <h1 className="text-4xl font-bold text-blue-600 text-center mb-8">SeriesVert</h1>
        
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

// --- 10. (NUEVO) COMPONENTE APP PRINCIPAL (que se muestra después del login) ---
const SeriesVertApp: React.FC = () => {
  const [series, setSeries] = useState<ISerie[]>([]);
  const [users, setUsers] = useState<IUsuario[]>([]); // Estado para la lista de usuarios
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  
  const auth = useAuth(); // Obtenemos el usuario y la función logout

  // Función para recargar TODOS los datos (series y usuarios)
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Cargamos series y usuarios en paralelo
      const [seriesRes, usersRes] = await Promise.all([
        api.get('/series'),
        auth.user?.isAdmin ? api.get('/users') : Promise.resolve({ data: [] }) // Solo admins cargan usuarios
      ]);
      
      // Mapeo de datos para series
      const dataFromAPI: ISerie[] = seriesRes.data.map((item: any) => ({
        _id: item._id,
        titulo: item.titulo,
        year: item.year || "N/A",
        genre: item.genre || "N/A",
        synopsis: item.synopsis || "Sin sinopsis.",
        cast: item.cast || [],
        director: item.director || "Desconocido",
        urlVideo: item.urlVideo || "",
        urlImagenDeFondo: item.urlImagenDeFondo || "",
        numeroTemporadas: item.numeroTemporadas || 1 
      }));
      
      setSeries(dataFromAPI);
      setUsers(usersRes.data);

    } catch (err: any) {
      console.error("Error al cargar datos:", err); 
      setError("Error al cargar las series. Asegúrate de que el backend esté corriendo.");
      if (err.response?.status === 401) {
        auth.logout(); // Si el token es malo, desloguear
      }
    } finally {
      setLoading(false);
    }
  };

  // Cargar datos al inicio
  useEffect(() => {
    fetchData();
  }, []); // Se ejecuta solo una vez al montar

  // Callback para cuando se sube/edita una serie
  const handleUploadSuccess = (newOrUpdatedSerie: ISerie) => {
    // Para recargar la lista de series y cerrar el modal
    fetchData(); // Recargamos todo
    setShowUploadModal(false);
  };
  
  // Callback para el panel de admin
  const handleAdminDataChange = () => {
    fetchData(); // Recargamos todo
  };

  return (
    <div className="relative bg-black h-screen text-white">
      {/* Header Fijo */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-black/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-blue-600">VerticalVip</h1>
            
            <div className="flex items-center space-x-2">
              {/* Botones de Admin */}
              {auth.user?.isAdmin && (
                <>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowUploadModal(true)}
                  >
                    <UploadCloud className="w-4 h-4 mr-2" />
                    Subir Serie
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowAdminModal(true)}
                  >
                    <ShieldCheck className="w-4 h-4 mr-2" />
                    Panel Admin
                  </Button>
                </>
              )}
              {/* Botón de Cerrar Sesión */}
              <Button 
                variant="ghost" 
                size="sm"
                onClick={auth.logout}
              >
                Cerrar Sesión
                <LogOut className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Contenedor de Scroll Snap */}
      <main className="snap-y snap-mandatory h-screen overflow-y-scroll">
        
        {/* Estados de Carga/Error */}
        {loading && (
          <div className="h-screen snap-start flex justify-center items-center">
            <p className="text-2xl text-cyan-400">Cargando series...</p>
          </div>
        )}
        
        {error && (
          <div className="h-screen snap-start flex justify-center items-center">
            <p className="text-2xl text-red-500">{error}</p>
          </div>
        )}

        {!loading && !error && series.length === 0 && (
          <div className="h-screen snap-start flex justify-center items-center">
            <p className="text-center text-lg text-gray-500">
              {auth.user?.isAdmin ? 'No hay series. ¡Sube la primera!' : 'No hay series disponibles en este momento.'}
            </p>
          </div>
        )}

        {/* Mapeo de Series */}
        {!loading && !error && series.map((serie) => (
          <SeriesSection
            key={serie._id}
            serie={serie}
          />
        ))}
      </main>

      {/* Renderizar el modal de subida si está activo */}
      {showUploadModal && (
        <UploadModal 
          onClose={() => setShowUploadModal(false)}
          onUploadSuccess={handleUploadSuccess}
          serieToEdit={null} // Este modal es solo para crear
        />
      )}
      
      {/* Renderizar el modal de admin si está activo */}
      {showAdminModal && auth.user?.isAdmin && (
        <AdminPanelModal 
          onClose={() => setShowAdminModal(false)}
          series={series}
          users={users}
          onDataChange={handleAdminDataChange}
        />
      )}
    </div>
  );
};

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

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-black text-blue-500">
        <p className="text-2xl">Cargando...</p>
      </div>
    );
  }

  return isAuthenticated ? <SeriesVertApp /> : <LoginPage />;
};