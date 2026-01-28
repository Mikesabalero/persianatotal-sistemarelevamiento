import express from 'express';
import {
  getObras,
  getObraById,
  createObra,
  updateObra,
  cambiarEstadoObra,
  deleteObra
} from '../controllers/obrasController.js';
import {
  getItemsByObra,
  createItem
} from '../controllers/itemsController.js';
import { verifyToken, canAccessObra, canEditObra } from '../middleware/auth.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(verifyToken);

// GET /api/obras - Obtener obras (filtradas por permisos)
router.get('/', getObras);

// POST /api/obras - Crear obra
router.post('/', createObra);

// GET /api/obras/:id - Obtener obra por ID
router.get('/:id', canAccessObra, getObraById);

// PUT /api/obras/:id - Actualizar obra
router.put('/:id', canEditObra, updateObra);

// PUT /api/obras/:id/estado - Cambiar estado
router.put('/:id/estado', canEditObra, cambiarEstadoObra);

// DELETE /api/obras/:id - Eliminar obra
router.delete('/:id', canEditObra, deleteObra);

// GET /api/obras/:obra_id/items - Obtener items de una obra
router.get('/:obra_id/items', canAccessObra, getItemsByObra);

// POST /api/obras/:obra_id/items - Crear item en una obra
router.post('/:obra_id/items', canEditObra, createItem);

export default router;
