import React, { useState, useEffect, useRef } from 'react';
import { ISerie } from '../types';
import { TrailerModal } from './TrailerModal';
import { Button } from './ui/Button';
import { 
  Play, 
  CalendarDays, 
  Clapperboard 
} from 'lucide-react';

interface SeriesSectionProps {
  serie: ISerie;
}

export function SeriesSection({ serie }: SeriesSectionProps) {
  const containerRef = useRef<HTMLElement>(null);
  const [showTrailerModal, setShowTrailerModal] = useState(false);

  useEffect(() => {
    const containerElement = containerRef.current;
    if (!containerElement) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Lógica cuando es visible (ej: analytics)
        } else {
          // Lógica cuando no es visible
          if (showTrailerModal) {
            // Cierra el modal si el usuario scrollea fuera
            setShowTrailerModal(false);
          }
        }
      },
      { threshold: 0.5 } // Se activa cuando el 50% es visible
    );

    observer.observe(containerElement);
    return () => {
      if (containerElement) {
        observer.unobserve(containerElement);
      }
    };
  }, [showTrailerModal, serie.titulo]); 

  const handleReproducirClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Evita que se propague el clic
    setShowTrailerModal(true);
  };
  
  // Asumimos que el proxy de Vite maneja esto, así que usamos la URL relativa
  const finalImageUrl = serie.urlImagenDeFondo.startsWith('http') 
    ? serie.urlImagenDeFondo 
    : serie.urlImagenDeFondo;

  return (
    <section
      ref={containerRef}
      className="relative w-full overflow-hidden justify-center py-16 border-b border-gray-800 md:py-0 md:border-b-0 md:h-screen md:flex md:items-center md:snap-start"
    >
      {/* Efectos de luz (no cambian) */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2/3 h-2/3 bg-blue-800/20 blur-[150px] rounded-full" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-1/4 bg-blue-900/20 blur-[100px]" />
      
      {/* Contenedor principal */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-6">
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:items-center justify-items-center">

          {/* --- Columna Izquierda: Info --- */}
          <div className="text-white text-opacity-80 text-center md:text-left p-4">
            
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">{serie.titulo}</h2>
            
            <span className="inline-block bg-blue-600 px-3 py-1 text-sm font-bold rounded-full mb-4">
              {serie.genre}
            </span>
            
            <div className="flex items-center justify-center md:justify-start space-x-4 mb-4 text-lg">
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
            <p className="text-base lg:text-lg mb-6 md:line-clamp-4">{serie.synopsis}</p>
            <div>
              <span className="text-sm text-opacity-60 block">Director</span>
              <h4 className="font-semibold text-white text-lg">{serie.director}</h4>
            </div>
          </div>

          {/* --- Columna Central: Teléfono --- */}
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

          {/* --- Columna Derecha: Elenco y Botones --- */}
          <div className="text-white text-opacity-80 text-center md:text-left p-4">
            <div>
              <span className="text-sm text-opacity-60 block">Elenco</span>
              <h4 className="font-semibold text-white text-lg mb-6">{serie.cast.join(', ')}</h4>
            </div>
            
            <div className="flex justify-center md:justify-start">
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