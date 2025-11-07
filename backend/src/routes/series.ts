import { Router, Request, Response } from 'express';
// 1. Importamos el modelo de la base de datos
import Serie from '../models/Serie';

const router = Router();

// --- OBTENER TODAS LAS SERIES ---
// GET /api/series
router.get('/', async (req: Request, res: Response) => {
  try {
    // 2. Busca todos los documentos en la colección 'Serie'
    const series = await Serie.find();
    res.json(series);
  } catch (error: any) {
    res.status(500).json({ msg: 'Error al obtener las series', error: error.message });
  }
});

// --- OBTENER UNA SERIE POR ID ---
// GET /api/series/:id (ej: /api/series/60f7e1b3b3f3f3001f3f3f3f)
router.get('/:id', async (req: Request, res: Response) => {
  try {
    // 3. Busca una serie por el ID que viene en la URL
    const serie = await Serie.findById(req.params.id);
    
    // Si no la encuentra, devuelve un error 404
    if (!serie) {
      return res.status(404).json({ msg: 'Serie no encontrada' });
    }
    
    res.json(serie);
  } catch (error: any) {
    res.status(500).json({ msg: 'Error al obtener la serie', error: error.message });
  }
});

// --- CREAR UNA NUEVA SERIE ---
// POST /api/series
router.post('/', async (req: Request, res: Response) => {
  try {
    // 4. Obtenemos los datos del body de la petición
    // (Asegúrate de que tu `server.ts` usa `express.json()`)
    const { 
      titulo, 
      sinopsis, 
      fechaLanzamiento, 
      director, 
      elenco, 
      numeroTemporadas,
      urlVideo, // <-- ¡NUEVO!
      urlImagenDeFondo // <-- ¡NUEVO!
    } = req.body;

    // 5. Creamos una nueva instancia del modelo
    const nuevaSerie = new Serie({
      titulo,
      sinopsis,
      fechaLanzamiento,
      director,
      elenco,
      numeroTemporadas,
      urlVideo, // <-- ¡NUEVO!
      urlImagenDeFondo // <-- ¡NUEVO!
    });

    // 6. Guardamos la nueva serie en la base de datos
    const serieGuardada = await nuevaSerie.save();

    // 7. Respondemos con la serie que acabamos de guardar (código 201 = Creado)
    res.status(201).json(serieGuardada);

  } catch (error: any) {
    // Si hay un error (ej: un 'titulo' duplicado), lo capturamos aquí
    res.status(500).json({ msg: 'Error al crear la serie', error: error.message });
  }
});

// --- (U) ACTUALIZAR UNA SERIE ---
// PUT /api/series/:id
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { 
      titulo, 
      sinopsis, 
      fechaLanzamiento, 
      director, 
      elenco, 
      numeroTemporadas,
      urlVideo, // <-- ¡NUEVO!
      urlImagenDeFondo // <-- ¡NUEVO!
    } = req.body;

    // 1. Busca la serie por ID y la actualiza
    // { new: true } -> le dice a Mongoose que nos devuelva el documento actualizado
    // { runValidators: true } -> le dice que aplique las reglas del Schema (ej: 'required')
    const serieActualizada = await Serie.findByIdAndUpdate(
      id, 
      { 
        titulo, 
        sinopsis, 
        fechaLanzamiento, 
        director, 
        elenco, 
        numeroTemporadas,
        urlVideo, // <-- ¡NUEVO!
        urlImagenDeFondo // <-- ¡NUEVO!
      }, 
      { new: true, runValidators: true }
    );

    // 2. Si no la encuentra, devuelve 404
    if (!serieActualizada) {
      return res.status(404).json({ msg: 'Serie no encontrada para actualizar' });
    }

    // 3. Responde con la serie actualizada
    res.json(serieActualizada);

  } catch (error: any) {
    res.status(500).json({ msg: 'Error al actualizar la serie', error: error.message });
  }
});

// --- (D) BORRAR UNA SERIE ---
// DELETE /api/series/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // 1. Busca la serie por ID y la borra
    const serieBorrada = await Serie.findByIdAndDelete(id);

    // 2. Si no la encuentra, devuelve 404
    if (!serieBorrada) {
      return res.status(404).json({ msg: 'Serie no encontrada para borrar' });
    }

    // 3. Responde con un mensaje de éxito
    res.json({ msg: 'Serie borrada exitosamente' });

  } catch (error: any) {
    res.status(500).json({ msg: 'Error al borrar la serie', error: error.message });
  }
});


export default router;