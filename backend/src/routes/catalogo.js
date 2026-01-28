import express from 'express';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken);

// TODO: Implementar rutas de catálogo
// GET /api/catalogo/materiales?tipo=GUIA
// POST /api/catalogo/materiales (ADMIN)
// PUT /api/catalogo/materiales/:id (ADMIN)
// GET /api/catalogo/pesos (ADMIN)
// PUT /api/catalogo/pesos (ADMIN)

router.get('/materiales', (req, res) => {
  res.json({ message: 'Ruta de catálogo en desarrollo' });
});

export default router;
