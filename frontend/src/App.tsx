import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios'; // Importamos axios para hacer peticiones HTTP

// --- Interfaces y Constantes ---

interface ISerie {
  _id: string;
  titulo: string;
  sinopsis: string;
  fechaLanzamiento: string;
  director: string;
  elenco: string[];
  numeroTemporadas: number;
  urlVideo: string;
  urlImagenDeFondo: string;
  createdAt?: string;
  updatedAt?: string;
}

const API_URL = 'http://localhost:5002/api/series';

// --- Iconos SVG para la UI ---

const PlayIcon = () => (
  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
);

const PauseIcon = () => (
  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
);

const AddToListIcon = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
);


// --- 1. Componente Navbar (Simple) ---
function Navbar() {
  return (
    <nav className="bg-gray-800/80 backdrop-blur-sm p-4 shadow-md fixed top-0 left-0 right-0 z-30"> {/* Fixed para que no se mueva con el 'main' */}
      <div className="container mx-auto flex justify-center items-center">
        <h1 className="text-2xl font-bold text-cyan-400 cursor-pointer">
          Vertical VIP
        </h1>
      </div>
    </nav>
  );
}

// --- 2. Componente SeriePlayer (REDISEÑO ESTÉTICO) ---
interface SeriePlayerProps {
  serie: ISerie;
}

function SeriePlayer({ serie }: SeriePlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Función para pausar/reproducir
  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation(); // Evita que el clic se propague al contenedor
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  // Lógica para Autoplay/Pause al scrollear
  useEffect(() => {
    const videoElement = videoRef.current;
    const containerElement = containerRef.current;
    
    if (!videoElement || !containerElement) return;

    // El "observer" vigila cuándo el video entra o sale de la pantalla
    const observer = new IntersectionObserver(
      ([entry]) => {
        // 'entry.isIntersecting' es true si el video está visible
        if (entry.isIntersecting) {
          // Intenta reproducir el video
          videoElement.play().then(() => {
            setIsPlaying(true);
          }).catch((err) => {
            // El navegador bloqueó el autoplay
            console.warn("Autoplay fue bloqueado por el navegador:", err.message);
            setIsPlaying(false);
          });
        } else {
          // Si no está visible, lo pausa
          videoElement.pause();
          setIsPlaying(false);
        }
      },
      {
        threshold: 0.5 // Se activa cuando el 50% del video está visible
      }
    );

    observer.observe(containerElement);

    // Limpieza al desmontar el componente
    return () => {
      observer.unobserve(containerElement);
    };
  }, []);

  return (
    <section
      ref={containerRef} // Referencia para el IntersectionObserver
      key={serie._id}
      className="h-full w-full flex-none snap-start relative overflow-hidden"
    >
      {/* 1. Video de Fondo (z-0) */}
      <video
        ref={videoRef}
        src={serie.urlVideo}
        loop
        muted // Muted es 100% necesario para que el autoplay funcione
        poster={serie.urlImagenDeFondo}
        className="absolute top-0 left-0 w-full h-full object-cover z-0"
      />
      
      {/* 2. Gradiente oscuro (z-10) */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10"></div>

      {/* 3. Contenido (Texto y Botones) (z-20) */}
      <div className="relative z-20 flex flex-col justify-end h-full p-6 md:p-10">
        
        {/* --- Información de la Serie --- */}
        <div className="w-full max-w-lg">
          <h2 className="text-4xl lg:text-5xl font-bold mb-3 text-white drop-shadow-lg">{serie.titulo}</h2>
          <p className="text-gray-200 mb-4 line-clamp-3 drop-shadow-md text-base lg:text-lg">{serie.sinopsis}</p>
          <div className="text-sm text-gray-100 font-light space-y-1">
            <p><strong>Director:</strong> {serie.director}</p>
            <p><strong>Temporadas:</strong> {serie.numeroTemporadas}</p>
          </div>
        </div>

        {/* --- Botones de Acción (Estilo de la imagen de ejemplo) --- */}
        <div className="flex items-center space-x-4 mt-6">
          
          {/* Botón de Play/Pause */}
          <button
            onClick={togglePlay}
            className="flex items-center justify-center px-6 py-3 rounded-lg bg-white/90 text-black font-bold text-lg hover:bg-white transition-transform duration-200 hover:scale-105"
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
            <span className="ml-2">{isPlaying ? "Pausar" : "Reproducir"}</span>
          </button>

          {/* Botón de Mi Lista */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              alert('Funcionalidad "Mi Lista" no implementada');
            }}
            className="flex flex-col items-center justify-center p-3 rounded-full text-white/90 bg-black/30 hover:bg-white/20 transition-colors duration-200"
            title="Añadir a Mi Lista"
          >
            <AddToListIcon />
            <span className="text-xs mt-1">Mi Lista</span>
          </button>

        </div>
      </div>
    </section>
  );
}


// --- 3. Componente App (Principal) ---
function App() {
  const [series, setSeries] = useState<ISerie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSeries = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get(API_URL);
        setSeries(response.data);
      } catch (err) {
        console.error("Error al cargar series:", err);
        setError("Error al cargar las series. Asegúrate de que el backend esté corriendo.");
      } finally {
        setLoading(false);
      }
    };
    fetchSeries();
  }, []); 

  return (
    // 'pt-16' para dejar espacio para el Navbar 'fixed'
    <div className="h-screen overflow-hidden flex flex-col bg-gray-900 pt-16">
      <Navbar />
      
      <main className="flex-1 overflow-y-scroll snap-y snap-mandatory">

        {loading && (
          <div className="flex justify-center items-center h-full snap-start">
            <h2 className="text-2xl text-cyan-400">Cargando series...</h2>
          </div>
        )}
        
        {error && (
          <div className="flex justify-center items-center h-full snap-start">
            <h2 className="text-2xl text-red-500">{error}</h2>
          </div>
        )}

        {!loading && !error && series.length === 0 && (
          <div className="flex justify-center items-center h-full snap-start">
            <p className="text-center text-lg text-gray-500">No hay series para mostrar.</p>
          </div>
        )}

        {/* Mapeamos las series y usamos el nuevo componente SeriePlayer */}
        {!loading && !error && series.length > 0 && (
          series.map((serie) => (
            <SeriePlayer key={serie._id} serie={serie} />
          ))
        )}
      </main>
    </div>
  );
}

export default App;