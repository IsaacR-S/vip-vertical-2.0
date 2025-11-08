import mongoose, { Schema, Document } from 'mongoose';

// 1. Definir la Interfaz de TypeScript
// Esto debe coincidir con la interfaz del frontend
export interface ISerie extends Document {
  titulo: string;
  year: string;
  genre: string;
  synopsis: string;
  cast: string[];
  director: string;
  urlVideo: string;
  urlImagenDeFondo: string;
}

// 2. Definir el Schema de Mongoose
// Esta es la "plantilla" para la base de datos
const SerieSchema: Schema = new Schema({
  titulo: { type: String, required: true },
  year: { type: String, required: true },
  genre: { type: String, required: true },
  synopsis: { type: String, required: true },
  cast: { type: [String], required: true, default: [] },
  director: { type: String, required: true },
  urlVideo: { type: String, required: true },
  urlImagenDeFondo: { type: String, required: true },
}, {
  timestamps: true // Esto añade createdAt y updatedAt automáticamente
});

// 3. Exportar el Modelo
export default mongoose.model<ISerie>('Serie', SerieSchema);