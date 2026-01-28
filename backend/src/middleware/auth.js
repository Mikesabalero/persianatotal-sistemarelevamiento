import jwt from 'jsonwebtoken';

// Middleware para verificar JWT
export const verifyToken = (req, res, next) => {
  try {
    // Obtener token del header
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({ error: 'Token no proporcionado' });
    }

    // El formato esperado es: "Bearer TOKEN"
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Formato de token inválido' });
    }

    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Agregar datos del usuario al request
    req.user = decoded;
    
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Token inválido' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expirado' });
    }
    return res.status(500).json({ error: 'Error verificando token' });
  }
};

// Middleware para verificar rol ADMIN
export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'No autenticado' });
  }

  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Acceso denegado. Se requiere rol ADMIN' });
  }

  next();
};

// Middleware para verificar que el usuario puede acceder a una obra
export const canAccessObra = async (req, res, next) => {
  try {
    // Soportar tanto 'id' como 'obra_id'
    const obraId = req.params.id || req.params.obra_id;
    const { role, userId } = req.user;

    // Si es ADMIN, puede acceder a todo
    if (role === 'ADMIN') {
      return next();
    }

    // Si es EMPLEADO, solo puede acceder a sus obras
    const { query } = await import('../db/index.js');
    const result = await query(
      'SELECT creado_por_id FROM obras WHERE id = ?',
      [obraId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Obra no encontrada' });
    }

    if (result.rows[0].creado_por_id !== userId) {
      return res.status(403).json({ error: 'No tienes permiso para acceder a esta obra' });
    }

    next();
  } catch (error) {
    console.error('Error en canAccessObra:', error);
    return res.status(500).json({ error: 'Error verificando permisos' });
  }
};

// Middleware para verificar que el usuario puede editar una obra
export const canEditObra = async (req, res, next) => {
  try {
    // Soportar tanto 'id' como 'obra_id'
    const obraId = req.params.id || req.params.obra_id;
    const { role, userId } = req.user;

    const { query } = await import('../db/index.js');
    const result = await query(
      'SELECT creado_por_id, estado FROM obras WHERE id = ?',
      [obraId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Obra no encontrada' });
    }

    const obra = result.rows[0];

    // ADMIN puede editar todo
    if (role === 'ADMIN') {
      return next();
    }

    // EMPLEADO solo puede editar sus obras en BORRADOR
    if (role === 'EMPLEADO') {
      if (obra.creado_por_id !== userId) {
        return res.status(403).json({ error: 'No tienes permiso para editar esta obra' });
      }
      
      if (obra.estado === 'FINAL') {
        return res.status(403).json({ error: 'No puedes editar una obra FINAL' });
      }
    }

    next();
  } catch (error) {
    console.error('Error en canEditObra:', error);
    return res.status(500).json({ error: 'Error verificando permisos' });
  }
};

export default {
  verifyToken,
  requireAdmin,
  canAccessObra,
  canEditObra
};
