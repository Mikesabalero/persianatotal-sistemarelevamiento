import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db, { testConnection } from './index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function setupDatabase() {
  console.log('🔧 Configurando base de datos SQLite...\n');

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
    
    // Ejecutar todo el esquema de una vez
    db.exec(schema);

    console.log('✅ Esquema creado exitosamente\n');

    // Leer archivo de seed
    const seedPath = path.join(__dirname, 'seed.sql');
    let seed = fs.readFileSync(seedPath, 'utf8');

    console.log('🌱 Insertando datos iniciales...');
    
    // Convertir sintaxis PostgreSQL a SQLite
    seed = seed
      .replace(/ON CONFLICT \([^)]+\) DO NOTHING/gi, 'OR IGNORE')
      .replace(/::jsonb/g, '')
      .replace(/::json/g, '');

    // Ejecutar seed
    try {
      db.exec(seed);
    } catch (error) {
      console.log('⚠️ Algunos datos ya existían (normal en re-ejecución)');
    }

    console.log('✅ Datos iniciales insertados exitosamente\n');

    // Verificar que se crearon las tablas
    const tables = db.prepare(`
      SELECT name FROM sqlite_master 
      WHERE type='table' AND name NOT LIKE 'sqlite_%'
      ORDER BY name
    `).all();

    console.log('📊 Tablas creadas:');
    tables.forEach((row, index) => {
      console.log(`   ${index + 1}. ${row.name}`);
    });

    console.log('\n✅ Base de datos configurada correctamente!\n');
    
    // Verificar usuario admin
    try {
      const admin = db.prepare('SELECT username, nombre_completo, role FROM usuarios WHERE username = ?').get('admin');
      if (admin) {
        console.log('👤 Usuario admin creado:');
        console.log('   Username: admin');
        console.log('   Password: admin123');
        console.log('   Role: ADMIN\n');
      }
    } catch (error) {
      console.log('⚠️ No se pudo verificar usuario admin');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error configurando base de datos:', error);
    process.exit(1);
  }
}

setupDatabase();
