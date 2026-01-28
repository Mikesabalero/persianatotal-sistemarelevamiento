import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { query } from '../db/index.js';

// Login
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validar campos
    if (!username || !password) {
      return res.status(400).json({ error: 'Username y password son requeridos' });
    }

    // Buscar usuario
    const result = await query(
      'SELECT * FROM usuarios WHERE username = $1 AND activo = true',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const usuario = result.rows[0];

    // Verificar password
    const passwordValido = await bcrypt.compare(password, usuario.password_hash);
    
    if (!passwordValido) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Actualizar último acceso
    await query(
      'UPDATE usuarios SET fecha_ultimo_acceso = NOW() WHERE id = $1',
      [usuario.id]
    );

    // Generar JWT
    const token = jwt.sign(
      {
        userId: usuario.id,
        username: usuario.username,
        role: usuario.role,
        nombreCompleto: usuario.nombre_completo
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Responder con token y datos del usuario (sin password)
    res.json({
      token,
      user: {
        id: usuario.id,
        username: usuario.username,
        nombreCompleto: usuario.nombre_completo,
        role: usuario.role
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// Obtener usuario actual
export const getMe = async (req, res) => {
  try {
    const { userId } = req.user;

    const result = await query(
      'SELECT id, username, nombre_completo, role, fecha_creacion, fecha_ultimo_acceso FROM usuarios WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error en getMe:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
};

// Logout (el cliente borrará el token)
export const logout = (req, res) => {
  res.json({ message: 'Logout exitoso' });
};

export default {
  login,
  getMe,
  logout
};
