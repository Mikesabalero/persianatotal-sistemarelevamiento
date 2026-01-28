import bcrypt from 'bcrypt';
import { query } from '../db/index.js';

// Obtener todos los usuarios (ADMIN)
export const getUsuarios = async (req, res) => {
  try {
    const result = await query(`
      SELECT id, username, nombre_completo, role, activo, fecha_creacion, fecha_ultimo_acceso
      FROM usuarios
      ORDER BY nombre_completo
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo usuarios:', error);
    res.status(500).json({ error: 'Error obteniendo usuarios' });
  }
};

// Crear usuario (ADMIN)
export const createUsuario = async (req, res) => {
  try {
    const { username, password, nombreCompleto, role } = req.body;

    // Validar campos
    if (!username || !password || !nombreCompleto || !role) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    if (!['EMPLEADO', 'ADMIN'].includes(role)) {
      return res.status(400).json({ error: 'Rol inválido' });
    }

    if (username.length < 3) {
      return res.status(400).json({ error: 'El username debe tener al menos 3 caracteres' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }

    // Verificar que el username no exista
    const existingUser = await query(
      'SELECT id FROM usuarios WHERE username = $1',
      [username]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'El username ya existe' });
    }

    // Hash del password
    const passwordHash = await bcrypt.hash(password, 10);

    // Crear usuario
    const result = await query(
      `INSERT INTO usuarios (username, password_hash, nombre_completo, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, nombre_completo, role, activo, fecha_creacion`,
      [username, passwordHash, nombreCompleto, role]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creando usuario:', error);
    res.status(500).json({ error: 'Error creando usuario' });
  }
};

// Actualizar usuario (ADMIN)
export const updateUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombreCompleto, role, activo } = req.body;

    // Validar que al menos un campo esté presente
    if (!nombreCompleto && !role && activo === undefined) {
      return res.status(400).json({ error: 'Debe proporcionar al menos un campo para actualizar' });
    }

    // Construir query dinámicamente
    const updates = [];
    const values = [];
    let valueIndex = 1;

    if (nombreCompleto) {
      updates.push(`nombre_completo = $${valueIndex}`);
      values.push(nombreCompleto);
      valueIndex++;
    }

    if (role) {
      if (!['EMPLEADO', 'ADMIN'].includes(role)) {
        return res.status(400).json({ error: 'Rol inválido' });
      }
      updates.push(`role = $${valueIndex}`);
      values.push(role);
      valueIndex++;
    }

    if (activo !== undefined) {
      updates.push(`activo = $${valueIndex}`);
      values.push(activo);
      valueIndex++;
    }

    values.push(id);

    const result = await query(
      `UPDATE usuarios 
       SET ${updates.join(', ')}
       WHERE id = $${valueIndex}
       RETURNING id, username, nombre_completo, role, activo, fecha_creacion`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error actualizando usuario:', error);
    res.status(500).json({ error: 'Error actualizando usuario' });
  }
};

// Cambiar contraseña (ADMIN)
export const changePassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await query(
      'UPDATE usuarios SET password_hash = $1 WHERE id = $2 RETURNING id',
      [passwordHash, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json({ message: 'Contraseña actualizada correctamente' });
  } catch (error) {
    console.error('Error cambiando contraseña:', error);
    res.status(500).json({ error: 'Error cambiando contraseña' });
  }
};

// Desactivar usuario (ADMIN) - NO se borra, solo se desactiva
export const deleteUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      'UPDATE usuarios SET activo = false WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json({ message: 'Usuario desactivado correctamente' });
  } catch (error) {
    console.error('Error desactivando usuario:', error);
    res.status(500).json({ error: 'Error desactivando usuario' });
  }
};

export default {
  getUsuarios,
  createUsuario,
  updateUsuario,
  changePassword,
  deleteUsuario
};
