import express, { Router, Request, Response } from 'express';
import Usuario from '../models/Usuario';
import { auth, adminAuth } from '../middleware/auth';
import bcrypt from 'bcryptjs';

const router: Router = express.Router();

// Definimos la interfaz para extender Request y poder usar req.user
interface AuthRequest extends Request {
  user?: {
    id: string;
    isAdmin: boolean;
  };
}

/**
 * @route   GET /api/users
 * @desc    Obtener todos los usuarios (Solo Admin)
 * @access  Admin
 */
router.get('/', [auth, adminAuth], async (req: Request, res: Response) => {
  try {
    // Buscamos todos los usuarios y quitamos el password
    const users = await Usuario.find().select('-password');
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).send('Error del servidor');
  }
});

/**
 * @route   PUT /api/users/:id
 * @desc    Actualizar un usuario (ej: hacerlo admin) (Solo Admin)
 * @access  Admin
 */
router.put('/:id', [auth, adminAuth], async (req: Request, res: Response) => {
  const { name, isAdmin } = req.body;
  try {
    let user = await Usuario.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }

    // Actualizar campos
    if (name) user.name = name;
    if (isAdmin !== undefined) user.isAdmin = isAdmin;
    
    await user.save();

    // Devolvemos el usuario actualizado (sin la contraseña)
    const userResponse = {
      _id: user._id,
      name: user.name,
      isAdmin: user.isAdmin,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
    res.json(userResponse);

  } catch (error) {
    console.error(error);
    res.status(500).send('Error del servidor');
  }
});

/**
 * @route   DELETE /api/users/:id
 * @desc    Eliminar un usuario (Solo Admin)
 * @access  Admin
 */
router.delete('/:id', [auth, adminAuth], async (req: AuthRequest, res: Response) => {
  try {
    // Un admin no debería poder borrarse a sí mismo por accidente
    if (req.params.id === req.user?.id) {
      return res.status(400).json({ msg: 'No puedes eliminar tu propia cuenta de administrador.' });
    }

    const user = await Usuario.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ msg: 'Usuario no encontrado' });
    }

    await user.deleteOne(); // Usamos deleteOne() en el documento

    res.json({ msg: 'Usuario eliminado' });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error del servidor');
  }
});


export default router;