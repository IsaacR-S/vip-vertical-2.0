import express, { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Usuario from '../models/Usuario';
import { auth, adminAuth } from '../middleware/auth';

const router: Router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'estapalabraesunsecreto';

/**
 * @route   POST /api/auth/register
 * @desc    Registrar un nuevo usuario
 * @access  Admin (Solo un admin puede crear usuarios)
 */
router.post(
  '/register',
  [auth, adminAuth],
  async (req: Request, res: Response) => {
    const { name, password, isAdmin } = req.body;

    try {
      // 1. Validar que el usuario no exista
      let user = await Usuario.findOne({ name });
      if (user) {
        return res.status(400).json({ msg: 'El usuario ya existe' });
      }

      // 2. Crear nuevo usuario
      user = new Usuario({
        name,
        password,
        isAdmin: isAdmin || false
      });

      // 3. Encriptar contraseña
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);

      // 4. Guardar en BD
      await user.save();

      // 5. Devolver un token
      const payload = {
        id: user.id,
        name: user.name,
        isAdmin: user.isAdmin
      };
      
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
      res.status(201).json({ token });

    } catch (error) {
      console.error(error);
      res.status(500).send('Error del servidor');
    }
  }
);

/**
 * @route   POST /api/auth/login
 * @desc    Autenticar (iniciar sesión) un usuario
 * @access  Público
 */
// --- ¡ESTA ES LA LÓGICA QUE FALTABA! ---
router.post('/login', async (req: Request, res: Response) => {
  const { name, password } = req.body;

  try {
    // 1. Validar que el usuario exista
    const user = await Usuario.findOne({ name });
    if (!user) {
      return res.status(400).json({ msg: 'Credenciales no válidas' });
    }

    // 2. Comparar la contraseña
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Credenciales no válidas' });
    }

    // 3. Si todo está bien, crear y devolver un token
    const payload = {
      id: user.id,
      name: user.name,
      isAdmin: user.isAdmin
    };

    const token = jwt.sign(
      payload,
      JWT_SECRET,
      { expiresIn: '8h' } // Damos 8 horas de sesión
    );

    res.json({ token });

  } catch (error) {
    console.error(error);
    res.status(500).send('Error del servidor');
  }
});
// --- FIN DE LA LÓGICA QUE FALTABA ---

/**
 * @route   GET /api/auth/me
 * @desc    Obtener los datos del usuario logueado (basado en el token)
 * @access  Privado
 */
router.get('/me', auth, async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  try {
    const user = await Usuario.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).send('Error del servidor');
  }
});


export default router;