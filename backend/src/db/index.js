import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Crear base de datos SQLite
const dbPath = path.join(__dirname, '../../persiana_total.db');
const db = new Database(dbPath);

// Habilitar foreign keys
db.pragma('foreign_keys = ON');

console.log('📁 Base de datos SQLite:', dbPath);

// Función helper para queries (compatible con PostgreSQL syntax)
export const query = async (text, params = []) => {
  const start = Date.now();
  try {
    // Convertir sintaxis PostgreSQL a SQLite
    let sqliteText = text
      .replace(/\$(\d+)/g, '?') // $1, $2 → ?
      .replace(/RETURNING \*/g, '') // SQLite no tiene RETURNING
      .replace(/uuid_generate_v4\(\)/g, "lower(hex(randomblob(16)))") // UUID
      .replace(/gen_random_uuid\(\)/g, "lower(hex(randomblob(16)))")
      .replace(/NOW\(\)/g, "datetime('now')")
      .replace(/TIMESTAMP DEFAULT NOW\(\)/g, "DATETIME DEFAULT CURRENT_TIMESTAMP")
      .replace(/::jsonb/g, '')
      .replace(/::json/g, '');

    // Si es un SELECT, usar all()
    if (sqliteText.trim().toUpperCase().startsWith('SELECT')) {
      const rows = db.prepare(sqliteText).all(...params);
      const duration = Date.now() - start;
      console.log('Query ejecutada', { text: sqliteText.substring(0, 50), duration, rows: rows.length });
      return { rows, rowCount: rows.length };
    }
    
    // Si es INSERT/UPDATE/DELETE, usar run()
    const result = db.prepare(sqliteText).run(...params);
    const duration = Date.now() - start;
    
    // Para INSERT, obtener el último registro insertado
    if (sqliteText.trim().toUpperCase().startsWith('INSERT')) {
      const tableName = sqliteText.match(/INSERT INTO (\w+)/i)?.[1];
      if (tableName && result.lastInsertRowid) {
        const rows = db.prepare(`SELECT * FROM ${tableName} WHERE rowid = ?`).all(result.lastInsertRowid);
        console.log('Query ejecutada', { text: sqliteText.substring(0, 50), duration, rows: 1 });
        return { rows, rowCount: 1, lastID: result.lastInsertRowid };
      }
    }
    
    console.log('Query ejecutada', { text: sqliteText.substring(0, 50), duration, rows: result.changes });
    return { rows: [], rowCount: result.changes, changes: result.changes };
  } catch (error) {
    console.error('Error en query de base de datos:', error.message);
    throw error;
  }
};

// Función para obtener un cliente (para compatibilidad)
export const getClient = () => {
  return db;
};

// Test de conexión
export const testConnection = async () => {
  try {
    const result = db.prepare("SELECT datetime('now') as now").get();
    console.log('✅ Conexión a SQLite exitosa:', result.now);
    return true;
  } catch (error) {
    console.error('❌ Error conectando a SQLite:', error.message);
    return false;
  }
};

export default db;
