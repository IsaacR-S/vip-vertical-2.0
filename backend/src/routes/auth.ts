import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs'; // Para encriptar y comparar contraseñas
import jwt from 'jsonwebtoken'; // Para crear los tokens
import Usuario from '../models/Usuario'; // Importamos el modelo de usuario

const router = Router();

// --- REGISTRAR UN NUEVO USUARIO ---
// POST /api/auth/register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, password, isAdmin } = req.body;

    // 1. Verificar si el usuario ya existe
    const usuarioExistente = await Usuario.findOne({ name });
    if (usuarioExistente) {
      return res.status(400).json({ msg: 'El nombre de usuario ya está en uso' });
    }

    // 2. Encriptar (hashear) la contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Crear el nuevo usuario
    const nuevoUsuario = new Usuario({
      name,
      password: hashedPassword,
      isAdmin: isAdmin || false // Si no se envía, es 'false' por defecto
    });

    // 4. Guardar el usuario en la DB
    await nuevoUsuario.save();

    // 5. Crear un JSON Web Token (JWT)
    const payload = {
      usuario: {
        id: nuevoUsuario.id,
        isAdmin: nuevoUsuario.isAdmin
      }
    };
    
    // 6. Obtener el secreto del .env
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET no está definido en .env');
    }

    // 7. Firmar el token (válido por 1 hora)
    jwt.sign(
      payload,
      jwtSecret,
      { expiresIn: '1h' },
      (err: Error | null, token: string | undefined) => {
        if (err) throw err;
        // 8. Enviar el token al cliente
        res.status(201).json({ token });
      }
    );

  } catch (error: any) {
    res.status(500).json({ msg: 'Error al registrar el usuario', error: error.message });
  }
});


// --- INICIAR SESIÓN (LOGIN) ---
// POST /api/auth/login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { name, password } = req.body;

    // 1. Verificar si el usuario existe
    const usuario = await Usuario.findOne({ name });
    if (!usuario) {
      return res.status(400).json({ msg: 'Credenciales inválidas (usuario)' });
    }

    // 2. Comparar la contraseña enviada con la guardada (hasheada)
    const esMatch = await bcrypt.compare(password, usuario.password);
    if (!esMatch) {
      return res.status(400).json({ msg: 'Credenciales inválidas (contraseña)' });
    }

    // 3. Si todo es correcto, crear y firmar el token (JWT)
    const payload = {
      usuario: {
        id: usuario.id,
        isAdmin: usuario.isAdmin
      }
    };

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET no está definido en .env');
    }

    jwt.sign(
      payload,
      jwtSecret,
      { expiresIn: '1h' },
      (err: Error | null, token: string | undefined) => {
        if (err) throw err;
        // 4. Enviar el token al cliente
        res.json({ token });
      }
    );

  } catch (error: any) {
    res.status(500).json({ msg: 'Error en el login', error: error.message });
  }
});


export default router;