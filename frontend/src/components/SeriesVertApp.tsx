import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { ISerie, IUsuario } from '../types';
import { Button } from './ui/Button';
import { SeriesSection } from './SeriesSection';
import { UploadModal } from './UploadModal';
import { AdminPanelModal } from './AdminPanelModal';
import { 
  UploadCloud,
  ShieldCheck,
  LogOut
} from 'lucide-react';

// --- 10. (NUEVO) COMPONENTE APP PRINCIPAL (que se muestra después del login) ---
export const SeriesVertApp: React.FC = () => {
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
  const handleUploadSuccess = (_newOrUpdatedSerie: ISerie) => {
      // Para recargar la lista de series y cerrar el modal
      fetchData(); // Recargamos todo
      setShowUploadModal(false);
    };
  
  // Callback para el panel de admin
  const handleAdminDataChange = () => {
    fetchData(); // Recargamos todo
  };

  return (
    <div className="relative h-screen text-white">
      {/* Header Fijo (no cambia) */}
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

      {/* --- ¡CAMBIO RESPONSIVE AQUÍ! --- */}
      <main className="container mx-auto px-4 pt-24 pb-12 md:pt-0 md:pb-0 md:snap-y md:snap-mandatory md:h-screen md:overflow-y-scroll hide-scrollbar">
        
        {/* --- ¡CAMBIO RESPONSIVE AQUÍ! --- */}
        {loading && (
          <div className="flex justify-center items-center py-40 md:h-screen md:snap-start">
            <p className="text-2xl text-cyan-400">Cargando series...</p>
          </div>
        )}
        
        {error && (
          <div className="flex justify-center items-center py-40 md:h-screen md:snap-start">
            <p className="text-2xl text-red-500">{error}</p>
          </div>
        )}

        {!loading && !error && series.length === 0 && (
          <div className="flex justify-center items-center py-40 md:h-screen md:snap-start">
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