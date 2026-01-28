import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool, { testConnection } from './index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function setupDatabase() {
  console.log('🔧 Configurando base de datos...\n');

  // Test de conexión
  const connected = await testConnection();
  if (!connected) {
    console.error('❌ No se pudo conectar a la base de datos');
    process.exit(1);
  }

  try {
    // Leer archivo de esquema
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    console.log('📋 Ejecutando esquema SQL...');
    await pool.query(schema);
    console.log('✅ Esquema creado exitosamente\n');

    // Leer archivo de seed
    const seedPath = path.join(__dirname, 'seed.sql');
    const seed = fs.readFileSync(seedPath, 'utf8');

    console.log('🌱 Insertando datos iniciales...');
    await pool.query(seed);
    console.log('✅ Datos iniciales insertados exitosamente\n');

    // Verificar que se crearon las tablas
    const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);

    console.log('📊 Tablas creadas:');
    result.rows.forEach((row, index) => {
      console.log(`   ${index + 1}. ${row.table_name}`);
    });

    console.log('\n✅ Base de datos configurada correctamente!\n');
    
    // Verificar usuario admin
    const adminResult = await pool.query('SELECT username, nombre_completo, role FROM usuarios WHERE username = $1', ['admin']);
    if (adminResult.rows.length > 0) {
      console.log('👤 Usuario admin creado:');
      console.log('   Username: admin');
      console.log('   Password: admin123');
      console.log('   Role: ADMIN\n');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error configurando base de datos:', error);
    process.exit(1);
  }
}

setupDatabase();
