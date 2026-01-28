import express from 'express';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken);

// TODO: Implementar recomendación de motores
// POST /api/motor/recomendar
// Body: {tipo_cortina, ancho_mm, alto_mm}

router.post('/recomendar', (req, res) => {
  res.json({ message: 'Ruta de recomendación de motores en desarrollo' });
});

export default router;
