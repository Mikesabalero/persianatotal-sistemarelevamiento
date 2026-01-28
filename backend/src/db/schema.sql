-- ESQUEMA COMPLETO BASE DE DATOS SQLITE
-- Sistema de Relevamiento Técnico - Persiana Total

-- ============================================
-- TABLA: USUARIOS
-- ============================================
CREATE TABLE IF NOT EXISTS usuarios (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  nombre_completo TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('EMPLEADO', 'ADMIN')),
  activo INTEGER DEFAULT 1,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_ultimo_acceso DATETIME
);

CREATE INDEX IF NOT EXISTS idx_usuarios_username ON usuarios(username);
CREATE INDEX IF NOT EXISTS idx_usuarios_role ON usuarios(role);

-- ============================================
-- TABLA: OBRAS
-- ============================================
CREATE TABLE IF NOT EXISTS obras (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  cliente TEXT NOT NULL,
  direccion TEXT NOT NULL,
  telefono TEXT,
  referencia TEXT,
  latitud REAL,
  longitud REAL,
  link_google_maps TEXT,
  creado_por_id TEXT NOT NULL,
  creado_por_nombre TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'BORRADOR' CHECK (estado IN ('BORRADOR', 'FINAL')),
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  modificado_por_id TEXT,
  modificado_por_nombre TEXT,
  FOREIGN KEY (creado_por_id) REFERENCES usuarios(id)
);

CREATE INDEX IF NOT EXISTS idx_obras_creado_por ON obras(creado_por_id);
CREATE INDEX IF NOT EXISTS idx_obras_estado ON obras(estado);
CREATE INDEX IF NOT EXISTS idx_obras_fecha ON obras(fecha_creacion DESC);

-- ============================================
-- TABLA: FOTOS OBRA (generales)
-- ============================================
CREATE TABLE IF NOT EXISTS fotos_obra (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  obra_id TEXT NOT NULL,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  descripcion TEXT,
  orden INTEGER DEFAULT 0,
  fecha_captura DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (obra_id) REFERENCES obras(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_fotos_obra_obra ON fotos_obra(obra_id);

-- ============================================
-- TABLA: MATERIALES CATALOGO
-- ============================================
CREATE TABLE IF NOT EXISTS materiales_catalogo (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  nombre TEXT UNIQUE NOT NULL,
  codigo TEXT,
  tipo TEXT NOT NULL CHECK (tipo IN ('GUIA', 'EJE', 'MOTOR', 'ACCESORIO', 'COMANDO')),
  tipo_motor TEXT CHECK (tipo_motor IN ('TUBULAR', 'PARALELO')),
  potencia_nm INTEGER,
  peso_minimo_kg REAL,
  peso_maximo_kg REAL,
  diametro_mm INTEGER,
  familias_compatibles TEXT NOT NULL DEFAULT '[]',
  especificaciones TEXT,
  activo INTEGER DEFAULT 1,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_materiales_tipo ON materiales_catalogo(tipo);
CREATE INDEX IF NOT EXISTS idx_materiales_activo ON materiales_catalogo(activo);

-- ============================================
-- TABLA: ITEMS (cortinas)
-- ============================================
CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  obra_id TEXT NOT NULL,
  tipo_relevamiento TEXT NOT NULL CHECK (tipo_relevamiento IN ('CORTINA_NUEVA', 'TRABAJO_EXISTENTE')),
  modo TEXT NOT NULL CHECK (modo IN ('RAPIDO', 'COMPLETO')),
  orden INTEGER NOT NULL,
  ancho_mm INTEGER NOT NULL,
  alto_mm INTEGER NOT NULL,
  aclaracion_medidas TEXT,
  lado_accionamiento TEXT NOT NULL CHECK (lado_accionamiento IN ('IZQUIERDA', 'DERECHA')),
  tiene_motor INTEGER DEFAULT 0,
  motor_id TEXT,
  motor_nombre TEXT,
  comando_id TEXT,
  comando_nombre TEXT,
  lado_motor TEXT CHECK (lado_motor IN ('IZQUIERDA', 'DERECHA')),
  peso_calculado_kg REAL,
  guia_id TEXT,
  guia_nombre TEXT,
  eje_id TEXT,
  eje_nombre TEXT,
  observaciones_texto TEXT,
  observaciones_audio_url TEXT,
  observaciones_audio_transcripcion TEXT,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (obra_id) REFERENCES obras(id) ON DELETE CASCADE,
  FOREIGN KEY (motor_id) REFERENCES materiales_catalogo(id),
  FOREIGN KEY (comando_id) REFERENCES materiales_catalogo(id),
  FOREIGN KEY (guia_id) REFERENCES materiales_catalogo(id),
  FOREIGN KEY (eje_id) REFERENCES materiales_catalogo(id)
);

CREATE INDEX IF NOT EXISTS idx_items_obra ON items(obra_id);

-- ============================================
-- TABLA: DATOS CORTINA NUEVA
-- ============================================
CREATE TABLE IF NOT EXISTS datos_cortina_nueva (
  item_id TEXT PRIMARY KEY,
  categoria TEXT NOT NULL CHECK (categoria IN ('SEGURIDAD', 'EXTERIOR', 'INTERIOR')),
  tipo_cortina TEXT NOT NULL,
  familia_tecnica TEXT NOT NULL,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

-- ============================================
-- TABLA: DATOS TRABAJO EXISTENTE
-- ============================================
CREATE TABLE IF NOT EXISTS datos_trabajo_existente (
  item_id TEXT PRIMARY KEY,
  tipo_cortina_actual TEXT NOT NULL,
  material_pano_actual TEXT NOT NULL,
  tiene_motor_actual TEXT NOT NULL,
  antiguedad TEXT NOT NULL,
  fabricante TEXT NOT NULL,
  estado_funcionamiento TEXT NOT NULL,
  trabajos TEXT NOT NULL,
  trabajos_otros_descripcion TEXT,
  familia_tecnica TEXT NOT NULL,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

-- ============================================
-- TABLA: ACCESORIOS POR ITEM
-- ============================================
CREATE TABLE IF NOT EXISTS accesorios_item (
  item_id TEXT NOT NULL,
  accesorio_id TEXT NOT NULL,
  accesorio_nombre TEXT NOT NULL,
  PRIMARY KEY (item_id, accesorio_id),
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
  FOREIGN KEY (accesorio_id) REFERENCES materiales_catalogo(id)
);

-- ============================================
-- TABLA: FOTOS ITEM (específicas de cortina)
-- ============================================
CREATE TABLE IF NOT EXISTS fotos_item (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  item_id TEXT NOT NULL,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  descripcion TEXT,
  categoria TEXT,
  es_principal INTEGER DEFAULT 0,
  es_foto_antes INTEGER DEFAULT 0,
  orden INTEGER DEFAULT 0,
  fecha_captura DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_fotos_item_item ON fotos_item(item_id);
CREATE INDEX IF NOT EXISTS idx_fotos_principal ON fotos_item(item_id, es_principal);

-- ============================================
-- TABLA: PESOS CORTINAS
-- ============================================
CREATE TABLE IF NOT EXISTS pesos_cortinas (
  tipo_cortina TEXT PRIMARY KEY,
  peso_kg_m2 REAL NOT NULL CHECK (peso_kg_m2 > 0),
  fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- TABLA: HISTORIAL EDICIONES
-- ============================================
CREATE TABLE IF NOT EXISTS historial_ediciones (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  obra_id TEXT NOT NULL,
  usuario_id TEXT NOT NULL,
  usuario_nombre TEXT NOT NULL,
  accion TEXT NOT NULL,
  descripcion TEXT,
  fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (obra_id) REFERENCES obras(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE INDEX IF NOT EXISTS idx_historial_obra ON historial_ediciones(obra_id);
CREATE INDEX IF NOT EXISTS idx_historial_fecha ON historial_ediciones(fecha DESC);
