import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Definimos una extensión de la interfaz de Request de Express
// para poder añadir nuestra propia propiedad 'user'
interface AuthRequest extends Request {
  user?: any; // Puedes definir una interfaz más estricta para 'user'
}

const JWT_SECRET = process.env.JWT_SECRET || 'estapalabraesunsecreto';

/**
 * Middleware 'auth'
 * Verifica si el usuario tiene un token JWT válido.
 */
export const auth = (req: AuthRequest, res: Response, next: NextFunction) => {
  // 1. Obtener el token del header
  const token = req.header('x-auth-token');

  // 2. Si no hay token, no está autorizado
  if (!token) {
    return res.status(401).json({ msg: 'No hay token, permiso denegado.' });
  }

  // 3. Verificar el token
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    // 4. Añadir el 'user' del payload del token al objeto 'req'
    req.user = decoded;
    next(); // Continuar a la siguiente función
  } catch (error) {
    res.status(401).json({ msg: 'Token no es válido.' });
  }
};

/**
 * Middleware 'adminAuth'
 * Verifica si el usuario es un Administrador.
 * (Debe usarse DESPUÉS del middleware 'auth')
 */
export const adminAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  // Primero, nos aseguramos de que esté autenticado (usando 'auth' antes)
  // Luego, revisamos si req.user.isAdmin es true
  if (req.user && req.user.isAdmin) {
    next(); // Es admin, puede continuar
  } else {
    // No es admin, permiso denegado
    res.status(403).json({ msg: 'Acceso denegado. Se requiere ser administrador.' });
  }
};