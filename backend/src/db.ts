import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

const connectDB = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      console.error('Error: MONGO_URI no está definida en .env');
      process.exit(1);
    }
    
    await mongoose.connect(mongoUri);
    console.log('MongoDB conectada exitosamente.');
  } catch (error) {
    console.error('Error al conectar con MongoDB:', error);
    // Salir del proceso con error
    process.exit(1);
  }
};

export default connectDB;