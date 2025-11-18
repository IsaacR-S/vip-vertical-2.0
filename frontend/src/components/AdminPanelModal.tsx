import React, { useState } from 'react';
import { ISerie, IUsuario } from '../types';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { UploadModal } from './UploadModal';
import { 
  X,
  Video,
  Users,
  Plus,
  Edit,
  Trash,
  ShieldCheck
} from 'lucide-react';

// --- 8. (NUEVO) COMPONENTE ADMIN PANEL MODAL ---
interface AdminPanelModalProps {
  onClose: () => void;
  series: ISerie[];
  users: IUsuario[];
  onDataChange: () => void; // Para forzar recarga de datos
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({ onClose, series, users, onDataChange }) => {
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