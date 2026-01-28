import express from 'express';
import {
  getItemById,
  updateItem,
  deleteItem,
  copiarItem
} from '../controllers/itemsController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken);

// GET /api/items/:id - Obtener item por ID
router.get('/:id', getItemById);

// PUT /api/items/:id - Actualizar item
router.put('/:id', updateItem);

// DELETE /api/items/:id - Eliminar item
router.delete('/:id', deleteItem);

// POST /api/items/:id/copiar - Copiar item (obtener datos para pre-cargar)
router.post('/:id/copiar', copiarItem);

export default router;
