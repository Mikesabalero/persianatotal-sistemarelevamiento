import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { testConnection } from './db/index.js';

// Importar rutas (las crearemos después)
import authRoutes from './routes/auth.js';
import usuariosRoutes from './routes/usuarios.js';
import obrasRoutes from './routes/obras.js';
import itemsRoutes from './routes/items.js';
import catalogoRoutes from './routes/catalogo.js';
import motorRoutes from './routes/motor.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ============================================
// MIDDLEWARES
// ============================================

// CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logger simple
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// ============================================
// RUTAS
// ============================================

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    service: 'Persiana Total API'
  });
});

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/obras', obrasRoutes);
app.use('/api/items', itemsRoutes);
app.use('/api/catalogo', catalogoRoutes);
app.use('/api/motor', motorRoutes);

// Ruta 404
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ============================================
// INICIAR SERVIDOR
// ============================================

async function startServer() {
  try {
    // Test de conexión a la base de datos
    const connected = await testConnection();
    
    if (!connected) {
      console.error('❌ No se pudo conectar a la base de datos');
      console.log('💡 Ejecuta: npm run db:setup');
      process.exit(1);
    }

    // Iniciar servidor
    app.listen(PORT, '0.0.0.0', () => {
      console.log('\n╔════════════════════════════════════════════════╗');
      console.log('║   🚀 PERSIANA TOTAL - API BACKEND           ║');
      console.log('╠════════════════════════════════════════════════╣');
      console.log(`║   Servidor: http://localhost:${PORT}            ║`);
      console.log(`║   Ambiente: ${process.env.NODE_ENV || 'development'}                  ║`);
      console.log(`║   Base de datos: PostgreSQL                    ║`);
      console.log('╚════════════════════════════════════════════════╝\n');
    });
  } catch (error) {
    console.error('❌ Error iniciando el servidor:', error);
    process.exit(1);
  }
}

startServer();

export default app;
