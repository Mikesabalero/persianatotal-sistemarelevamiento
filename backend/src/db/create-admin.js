import bcrypt from 'bcrypt';
import db from './index.js';

async function createAdminUser() {
  console.log('🔧 Creando usuario admin...\n');

  try {
    // Generar hash del password
    const passwordHash = await bcrypt.hash('admin123', 10);
    
    // Insertar usuario admin
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO usuarios (username, password_hash, nombre_completo, role, activo)
      VALUES (?, ?, ?, ?, 1)
    `);
    
    stmt.run('admin', passwordHash, 'Administrador', 'ADMIN');
    
    console.log('✅ Usuario admin creado exitosamente!\n');
    console.log('👤 Credenciales:');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('   Role: ADMIN\n');
    
    // Verificar
    const user = db.prepare('SELECT username, role FROM usuarios WHERE username = ?').get('admin');
    console.log('✅ Verificado:', user);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createAdminUser();
