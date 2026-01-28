import express from 'express';
import {
  getUsuarios,
  createUsuario,
  updateUsuario,
  changePassword,
  deleteUsuario
} from '../controllers/usuariosController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Todas las rutas requieren autenticación y rol ADMIN
router.use(verifyToken, requireAdmin);

// GET /api/usuarios - Obtener todos los usuarios
router.get('/', getUsuarios);

// POST /api/usuarios - Crear usuario
router.post('/', createUsuario);

// PUT /api/usuarios/:id - Actualizar usuario
router.put('/:id', updateUsuario);

// PUT /api/usuarios/:id/password - Cambiar contraseña
router.put('/:id/password', changePassword);

// DELETE /api/usuarios/:id - Desactivar usuario
router.delete('/:id', deleteUsuario);

export default router;
