import mongoose, { Schema, Document } from 'mongoose';

export interface IUsuario extends Document {
  name: string;
  password: string;
  isAdmin: boolean;
}

const UsuarioSchema: Schema = new Schema({
  name: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // ADVERTENCIA: Hashear en producción
  isAdmin: { type: Boolean, default: false }
}, {
  timestamps: true
});

export default mongoose.model<IUsuario>('Usuario', UsuarioSchema);