import express, { Application, Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './db';

// Importar nuestras rutas
import seriesRoutes from './routes/series';
import authRoutes from './routes/auth';

// Cargar variables de entorno
dotenv.config();

// Conectar a la base de datos
connectDB();

const app: Application = express();
const port = process.env.PORT || 5000;

// Middlewares
// CORS: Permite que nuestro frontend (en otro dominio) se comunique con este backend
app.use(cors());
// express.json: Permite al servidor entender datos en formato JSON
app.use(express.json());

// Rutas de la API
app.use('/api/series', seriesRoutes);
app.use('/api/auth', authRoutes);

// Ruta de prueba
app.get('/', (req: Request, res: Response) => {
  res.send('¡API de Series Verticales funcionando!');
});

// Iniciar el servidor
app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});