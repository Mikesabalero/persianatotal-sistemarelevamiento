import express from 'express';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken);

// TODO: Implementar rutas de items (cortinas)
// GET /api/items/:id
// POST /api/obras/:obra_id/items
// PUT /api/items/:id
// DELETE /api/items/:id
// POST /api/items/:id/copiar

router.get('/:id', (req, res) => {
  res.json({ message: 'Ruta de items en desarrollo' });
});

export default router;
