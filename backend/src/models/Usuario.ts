import mongoose, { Schema, Document } from 'mongoose';

export interface IUsuario extends Document {
  name: string;
  password: string;
  isAdmin: boolean;
  // --- AÑADIMOS ESTOS CAMPOS ---
  createdAt: Date;
  updatedAt: Date;
  // --------------------------
}

const UsuarioSchema: Schema = new Schema({
  name: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  isAdmin: { type: Boolean, default: false }
}, {
  timestamps: true // Esto crea createdAt y updatedAt
});

export default mongoose.model<IUsuario>('Usuario', UsuarioSchema);