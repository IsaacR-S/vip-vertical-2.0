import React from 'react';
import { X } from 'lucide-react';

// --- 5. COMPONENTE TRAILER MODAL (Sin cambios) ---
interface TrailerModalProps {
  videoUrl: string;
  onClose: () => void;
}

export const TrailerModal: React.FC<TrailerModalProps> = ({ videoUrl, onClose }) => {
  if (!videoUrl) return null; 
  
  // Asumimos que el proxy de Vite maneja esto, así que usamos la URL relativa
  const finalVideoUrl = videoUrl.startsWith('http') ? videoUrl : videoUrl;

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