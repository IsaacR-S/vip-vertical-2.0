import mongoose, { Schema, Document } from 'mongoose';

// --- Interfaces para TypeScript (definen la forma de los datos) ---

// Interface principal para la Serie (¡Simplificada!)
export interface ISerie extends Document {
  titulo: string;
  sinopsis: string;
  fechaLanzamiento: Date;
  director: string;
  elenco: string[]; // Un array de strings
  numeroTemporadas: number; 
  urlVideo: string; // <-- ¡NUEVO!
  urlImagenDeFondo: string; // <-- ¡NUEVO!
}

// --- Esquema para Mongoose (define la estructura en la DB) ---

const SerieSchema: Schema = new Schema({
  titulo: { type: String, required: true, unique: true },
  sinopsis: { type: String, required: true },
  fechaLanzamiento: { type: Date, required: true },
  director: { type: String, required: true },
  elenco: [{ type: String }],
  numeroTemporadas: { type: Number, required: true },
  urlVideo: { type: String, required: true }, // <-- ¡NUEVO!
  urlImagenDeFondo: { type: String, required: true } // <-- ¡NUEVO!
}, {
  // Agrega timestamps (createdAt, updatedAt) automáticamente
  timestamps: true 
});

// Exportar el modelo
export default mongoose.model<ISerie>('Serie', SerieSchema);