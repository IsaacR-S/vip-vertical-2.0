// --- 2. INTERFACES DE DATOS ---
export interface ISerie {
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
  
  export interface IUsuario {
    _id: string;
    name: string;
    isAdmin: boolean;
    createdAt: string;
  }