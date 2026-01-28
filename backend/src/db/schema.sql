-- ESQUEMA COMPLETO BASE DE DATOS
-- Sistema de Relevamiento Técnico - Persiana Total

-- Habilitar extensión UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLA: USUARIOS
-- ============================================
CREATE TABLE IF NOT EXISTS usuarios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  nombre_completo VARCHAR(200) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('EMPLEADO', 'ADMIN')),
  activo BOOLEAN DEFAULT true,
  fecha_creacion TIMESTAMP DEFAULT NOW(),
  fecha_ultimo_acceso TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_usuarios_username ON usuarios(username);
CREATE INDEX IF NOT EXISTS idx_usuarios_role ON usuarios(role);

-- ============================================
-- TABLA: OBRAS
-- ============================================
CREATE TABLE IF NOT EXISTS obras (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cliente VARCHAR(200) NOT NULL,
  direccion VARCHAR(300) NOT NULL,
  telefono VARCHAR(50),
  referencia TEXT,
  latitud DECIMAL(10, 8),
  longitud DECIMAL(11, 8),
  link_google_maps TEXT,
  creado_por_id UUID NOT NULL REFERENCES usuarios(id),
  creado_por_nombre VARCHAR(200) NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'BORRADOR' CHECK (estado IN ('BORRADOR', 'FINAL')),
  fecha_creacion TIMESTAMP DEFAULT NOW(),
  fecha_modificacion TIMESTAMP DEFAULT NOW(),
  modificado_por_id UUID REFERENCES usuarios(id),
  modificado_por_nombre VARCHAR(200)
);

CREATE INDEX IF NOT EXISTS idx_obras_creado_por ON obras(creado_por_id);
CREATE INDEX IF NOT EXISTS idx_obras_estado ON obras(estado);
CREATE INDEX IF NOT EXISTS idx_obras_fecha ON obras(fecha_creacion DESC);

-- ============================================
-- TABLA: FOTOS OBRA (generales)
-- ============================================
CREATE TABLE IF NOT EXISTS fotos_obra (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  obra_id UUID NOT NULL REFERENCES obras(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  descripcion TEXT,
  orden INTEGER DEFAULT 0,
  fecha_captura TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fotos_obra_obra ON fotos_obra(obra_id);

-- ============================================
-- TABLA: ITEMS (cortinas)
-- ============================================
CREATE TABLE IF NOT EXISTS items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  obra_id UUID NOT NULL REFERENCES obras(id) ON DELETE CASCADE,
  tipo_relevamiento VARCHAR(50) NOT NULL CHECK (tipo_relevamiento IN ('CORTINA_NUEVA', 'TRABAJO_EXISTENTE')),
  modo VARCHAR(20) NOT NULL CHECK (modo IN ('RAPIDO', 'COMPLETO')),
  orden INTEGER NOT NULL,
  
  -- Medidas
  ancho_mm INTEGER NOT NULL,
  alto_mm INTEGER NOT NULL,
  aclaracion_medidas TEXT,
  
  -- Accionamiento
  lado_accionamiento VARCHAR(20) NOT NULL CHECK (lado_accionamiento IN ('IZQUIERDA', 'DERECHA')),
  
  -- Motor
  tiene_motor BOOLEAN DEFAULT false,
  motor_id UUID REFERENCES materiales_catalogo(id),
  motor_nombre VARCHAR(200),
  comando_id UUID REFERENCES materiales_catalogo(id),
  comando_nombre VARCHAR(200),
  lado_motor VARCHAR(20) CHECK (lado_motor IN ('IZQUIERDA', 'DERECHA')),
  peso_calculado_kg DECIMAL(10, 2),
  
  -- Materiales
  guia_id UUID REFERENCES materiales_catalogo(id),
  guia_nombre VARCHAR(200),
  eje_id UUID REFERENCES materiales_catalogo(id),
  eje_nombre VARCHAR(200),
  
  -- Observaciones
  observaciones_texto TEXT,
  observaciones_audio_url TEXT,
  observaciones_audio_transcripcion TEXT,
  
  fecha_creacion TIMESTAMP DEFAULT NOW(),
  fecha_modificacion TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_items_obra ON items(obra_id);

-- ============================================
-- TABLA: DATOS CORTINA NUEVA
-- ============================================
CREATE TABLE IF NOT EXISTS datos_cortina_nueva (
  item_id UUID PRIMARY KEY REFERENCES items(id) ON DELETE CASCADE,
  categoria VARCHAR(50) NOT NULL CHECK (categoria IN ('SEGURIDAD', 'EXTERIOR', 'INTERIOR')),
  tipo_cortina VARCHAR(100) NOT NULL,
  familia_tecnica VARCHAR(50) NOT NULL
);

-- ============================================
-- TABLA: DATOS TRABAJO EXISTENTE
-- ============================================
CREATE TABLE IF NOT EXISTS datos_trabajo_existente (
  item_id UUID PRIMARY KEY REFERENCES items(id) ON DELETE CASCADE,
  tipo_cortina_actual VARCHAR(100) NOT NULL,
  material_pano_actual VARCHAR(100) NOT NULL,
  tiene_motor_actual VARCHAR(50) NOT NULL,
  antiguedad VARCHAR(20) NOT NULL,
  fabricante VARCHAR(50) NOT NULL,
  estado_funcionamiento VARCHAR(50) NOT NULL,
  trabajos JSONB NOT NULL,
  trabajos_otros_descripcion TEXT,
  familia_tecnica VARCHAR(50) NOT NULL
);

-- ============================================
-- TABLA: ACCESORIOS POR ITEM
-- ============================================
CREATE TABLE IF NOT EXISTS accesorios_item (
  item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  accesorio_id UUID NOT NULL REFERENCES materiales_catalogo(id),
  accesorio_nombre VARCHAR(200) NOT NULL,
  PRIMARY KEY (item_id, accesorio_id)
);

-- ============================================
-- TABLA: FOTOS ITEM (específicas de cortina)
-- ============================================
CREATE TABLE IF NOT EXISTS fotos_item (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  descripcion TEXT,
  categoria VARCHAR(50),
  es_principal BOOLEAN DEFAULT false,
  es_foto_antes BOOLEAN DEFAULT false,
  orden INTEGER DEFAULT 0,
  fecha_captura TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fotos_item_item ON fotos_item(item_id);
CREATE INDEX IF NOT EXISTS idx_fotos_principal ON fotos_item(item_id, es_principal);

-- ============================================
-- TABLA: MATERIALES CATALOGO
-- ============================================
CREATE TABLE IF NOT EXISTS materiales_catalogo (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre VARCHAR(200) UNIQUE NOT NULL,
  codigo VARCHAR(50),
  tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('GUIA', 'EJE', 'MOTOR', 'ACCESORIO', 'COMANDO')),
  
  -- Específico para motores
  tipo_motor VARCHAR(20) CHECK (tipo_motor IN ('TUBULAR', 'PARALELO')),
  potencia_nm INTEGER,
  peso_minimo_kg DECIMAL(10, 2),
  peso_maximo_kg DECIMAL(10, 2),
  
  -- Específico para ejes
  diametro_mm INTEGER,
  
  -- Compatibilidad con familias técnicas
  familias_compatibles JSONB NOT NULL DEFAULT '[]',
  
  especificaciones TEXT,
  activo BOOLEAN DEFAULT true,
  fecha_creacion TIMESTAMP DEFAULT NOW(),
  fecha_modificacion TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_materiales_tipo ON materiales_catalogo(tipo);
CREATE INDEX IF NOT EXISTS idx_materiales_activo ON materiales_catalogo(activo);

-- ============================================
-- TABLA: PESOS CORTINAS
-- ============================================
CREATE TABLE IF NOT EXISTS pesos_cortinas (
  tipo_cortina VARCHAR(100) PRIMARY KEY,
  peso_kg_m2 DECIMAL(10, 2) NOT NULL CHECK (peso_kg_m2 > 0),
  fecha_modificacion TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TABLA: HISTORIAL EDICIONES
-- ============================================
CREATE TABLE IF NOT EXISTS historial_ediciones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  obra_id UUID NOT NULL REFERENCES obras(id) ON DELETE CASCADE,
  usuario_id UUID NOT NULL REFERENCES usuarios(id),
  usuario_nombre VARCHAR(200) NOT NULL,
  accion VARCHAR(50) NOT NULL,
  descripcion TEXT,
  fecha TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_historial_obra ON historial_ediciones(obra_id);
CREATE INDEX IF NOT EXISTS idx_historial_fecha ON historial_ediciones(fecha DESC);

-- ============================================
-- COMENTARIOS
-- ============================================
COMMENT ON TABLE usuarios IS 'Usuarios del sistema (EMPLEADO y ADMIN)';
COMMENT ON TABLE obras IS 'Obras/proyectos de relevamiento';
COMMENT ON TABLE items IS 'Cortinas/items dentro de cada obra';
COMMENT ON TABLE materiales_catalogo IS 'Catálogo de materiales, motores, accesorios';
COMMENT ON TABLE pesos_cortinas IS 'Pesos por m² de cada tipo de cortina';
