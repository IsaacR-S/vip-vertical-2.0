import express, { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs'; // Importamos 'fs' para poder borrar archivos si es necesario
import Serie, { ISerie } from '../models/Serie';
import { auth, adminAuth } from '../middleware/auth'; // Importamos los "guardianes"

const router: Router = express.Router();

// --- Configuración de Multer para la subida de archivos ---

// 1. Dónde guardar los archivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Nos aseguramos de que el directorio exista
    const uploadPath = 'public/uploads/';
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Creamos un nombre de archivo único para evitar colisiones
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// 2. Filtro de archivos (opcional, pero recomendado)
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de archivo no soportado. Solo imágenes y videos.'));
  }
};

// 3. Inicializamos Multer
const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 1024 * 1024 * 500 } // Límite de 500MB por archivo (ajusta según necesites)
});

// --- Definición de Rutas de la API para Series ---

/**
 * @route   POST /api/series
 * @desc    Crear una nueva serie (Solo Admin)
 * @access  Admin
 */
router.post(
  '/', 
  [auth, adminAuth], // Protegemos la ruta
  // Usamos el middleware de multer para 2 campos: 'urlImagenDeFondo' y 'urlVideo'
  upload.fields([
    { name: 'urlImagenDeFondo', maxCount: 1 },
    { name: 'urlVideo', maxCount: 1 }
  ]),
  async (req: Request, res: Response) => {
    try {
      const { titulo, year, genre, synopsis, cast, director, numeroTemporadas } = req.body;

      // req.files contendrá los archivos subidos
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };

      if (!files.urlImagenDeFondo || !files.urlVideo) {
        return res.status(400).json({ msg: 'Faltan la imagen de fondo o el video.' });
      }

      // Creamos la nueva serie con los datos del body y las rutas a los archivos
      const nuevaSerie = new Serie({
        titulo,
        year,
        genre,
        synopsis,
        cast: Array.isArray(cast) ? cast : cast.split(',').map((s: string) => s.trim()), // Aseguramos que 'cast' sea un array
        director,
        numeroTemporadas: numeroTemporadas ? Number(numeroTemporadas) : undefined,
        // Guardamos la ruta PÚBLICA (relativa) al archivo
        urlImagenDeFondo: `/${files.urlImagenDeFondo[0].path.replace(/\\/g, '/')}`, // ej: /public/uploads/img-123.jpg
        urlVideo: `/${files.urlVideo[0].path.replace(/\\/g, '/')}`,           // ej: /public/uploads/video-123.mp4
      });

      // Quitamos 'public' del inicio de la ruta para que sea relativa al servidor
      nuevaSerie.urlImagenDeFondo = nuevaSerie.urlImagenDeFondo.replace('/public', '');
      nuevaSerie.urlVideo = nuevaSerie.urlVideo.replace('/public', '');

      const serieGuardada = await nuevaSerie.save();
      res.status(201).json(serieGuardada);

    } catch (error) {
      console.error('Error al crear serie:', error);
      res.status(500).send('Error del servidor');
    }
  }
);


/**
 * @route   GET /api/series
 * @desc    Obtener todas las series
 * @access  Privado (Solo usuarios logueados)
 */
router.get('/', auth, async (req: Request, res: Response) => {
  try {
    const series = await Serie.find();
    res.json(series);
  } catch (error) {
    console.error(error);
    res.status(500).send('Error del servidor');
  }
});

/**
 * @route   GET /api/series/:id
 * @desc    Obtener una serie por ID
 * @access  Privado (Solo usuarios logueados)
 */
router.get('/:id', auth, async (req: Request, res: Response) => {
  try {
    const serie = await Serie.findById(req.params.id);
    if (!serie) {
      return res.status(404).json({ msg: 'Serie no encontrada' });
    }
    res.json(serie);
  } catch (error) {
    console.error(error);
    res.status(500).send('Error del servidor');
  }
});


/**
 * @route   PUT /api/series/:id
 * @desc    Actualizar una serie (Solo Admin)
 * @access  Admin
 */
router.put(
  '/:id', 
  [auth, adminAuth], 
  upload.fields([ // También permitimos subir archivos al actualizar
    { name: 'urlImagenDeFondo', maxCount: 1 },
    { name: 'urlVideo', maxCount: 1 }
  ]),
  async (req: Request, res: Response) => {
    try {
      const { titulo, year, genre, synopsis, cast, director, numeroTemporadas } = req.body;
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };

      let serie = await Serie.findById(req.params.id);
      if (!serie) {
        return res.status(404).json({ msg: 'Serie no encontrada' });
      }

      // Construir el objeto de actualización
      // --- CORRECCIÓN AQUÍ ---
      const camposActualizados: Partial<ISerie> & { [key: string]: any } = {
        titulo, 
        year, 
        genre, 
        synopsis, 
        director, 
        // Corregido: 'numeroTemporadas' puede ser string, convertir a número
        numeroTemporadas: numeroTemporadas ? parseInt(numeroTemporadas as string, 10) : undefined,
        // Corregido: Separar por ',' en lugar de '.'
        cast: Array.isArray(cast) ? cast : cast.split(',').map((s: string) => s.trim()),
      };
      // --- FIN DE LA CORRECCIÓN ---
      
      // Si se subió una nueva imagen, actualizar la ruta y borrar la antigua
      if (files.urlImagenDeFondo) {
        const nuevaImagen = `/${files.urlImagenDeFondo[0].path.replace('public', '').replace(/\\/g, '/')}`;
        // Borrar archivo antiguo
        if (serie.urlImagenDeFondo) {
          fs.unlink(path.join(__dirname, '../../public', serie.urlImagenDeFondo), (err) => {
            if (err) console.error("Error borrando imagen antigua:", err);
          });
        }
        camposActualizados.urlImagenDeFondo = nuevaImagen;
      }

      // Si se subió un nuevo video, actualizar la ruta y borrar el antiguo
      if (files.urlVideo) {
        const nuevoVideo = `/${files.urlVideo[0].path.replace('public', '').replace(/\\/g, '/')}`;
        // Borrar archivo antiguo
        if (serie.urlVideo) {
          fs.unlink(path.join(__dirname, '../../public', serie.urlVideo), (err) => {
            if (err) console.error("Error borrando video antiguo:", err);
          });
        }
        camposActualizados.urlVideo = nuevoVideo;
      }
      
      // Aplicar la actualización
      serie = await Serie.findByIdAndUpdate(
        req.params.id,
        { $set: camposActualizados },
        { new: true } // {new: true} devuelve el documento actualizado
      );

      res.json(serie);

    } catch (error) {
      console.error('Error al actualizar serie:', error);
      res.status(500).send('Error del servidor');
    }
  }
);


/**
 * @route   DELETE /api/series/:id
 * @desc    Eliminar una serie (Solo Admin)
 * @access  Admin
 */
router.delete('/:id', [auth, adminAuth], async (req: Request, res: Response) => {
  try {
    const serie = await Serie.findById(req.params.id);
    if (!serie) {
      return res.status(404).json({ msg: 'Serie no encontrada' });
    }

    // Borrar los archivos de la serie del disco
    if (serie.urlImagenDeFondo) {
      fs.unlink(path.join(__dirname, '../../public', serie.urlImagenDeFondo), (err) => {
        if (err) console.error("Error borrando imagen:", err);
      });
    }
    if (serie.urlVideo) {
      fs.unlink(path.join(__dirname, '../../public', serie.urlVideo), (err) => {
        if (err) console.error("Error borrando video:", err);
      });
    }

    // Eliminar la serie de MongoDB
    await serie.deleteOne();

    res.json({ msg: 'Serie eliminada permanentemente' });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error del servidor');
  }
});


export default router;