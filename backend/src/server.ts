import express, { Express, Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path'; // Importamos 'path' para manejar las rutas de archivos
import connectDB from './db';

// Importar nuestras rutas
import seriesRoutes from './routes/series';
import authRoutes from './routes/auth';
import usersRoutes from './routes/users'; // <-- Esta era la que faltaba

// Cargar variables de entorno
dotenv.config();

// Conectar a la base de datos
connectDB();

const app: Express = express();

// Middlewares
// Habilitar CORS para permitir peticiones desde el frontend
app.use(cors());

// Permitir que Express entienda JSON
app.use(express.json());

// --- Servir archivos estáticos (imágenes y videos) ---
// Le decimos a Express que la carpeta 'public' (que contiene 'uploads')
// es accesible públicamente.
app.use(express.static(path.join(__dirname, '../public')));


// --- Definición de Rutas de la API ---
app.use('/api/series', seriesRoutes); // Rutas para las series
app.use('/api/auth', authRoutes);     // Rutas para login/registro
app.use('/api/users', usersRoutes);   // Rutas para gestionar usuarios (Admin)

// Ruta de bienvenida
app.get('/', (req: Request, res: Response) => {
  res.send('¡API de Series Verticales funcionando!');
});

// Definir el puerto
const PORT = process.env.PORT || 5002;

// Iniciar el servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});