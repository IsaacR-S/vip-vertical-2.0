import React, { useState } from 'react';
import { ISerie } from '../types';
import { api } from '../api';
import { Button } from './ui/Button';
import { X } from 'lucide-react';

// --- 7. COMPONENTE UPLOAD MODAL (Sin cambios) ---
interface UploadModalProps {
  onClose: () => void;
  onUploadSuccess: (newSerie: ISerie) => void;
  serieToEdit?: ISerie | null;
}

export const UploadModal: React.FC<UploadModalProps> = ({ onClose, onUploadSuccess, serieToEdit }) => {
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