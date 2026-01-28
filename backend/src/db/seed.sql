-- DATOS INICIALES (SEED)
-- Sistema de Relevamiento Técnico - Persiana Total

-- ============================================
-- PESOS CORTINAS
-- ============================================
INSERT INTO pesos_cortinas (tipo_cortina, peso_kg_m2) VALUES
  ('Chapa microperforada', 11.0),
  ('Chapa lisa', 12.0),
  ('Reja', 14.0),
  ('Madera barrio', 9.0),
  ('Madera común', 9.0),
  ('Aluminio barrio', 4.5),
  ('Aluminio común', 4.5),
  ('Aluminio inyectado', 9.0),
  ('PVC reforzado', 5.2),
  ('PVC súper reforzado', 5.5),
  ('PVC mini', 3.1),
  ('Roller blackout', 0.55),
  ('Roller screen', 0.35),
  ('Sistema doble', 0.9),
  ('Bandas verticales', 0.4)
ON CONFLICT (tipo_cortina) DO NOTHING;

-- ============================================
-- GUÍAS
-- ============================================
INSERT INTO materiales_catalogo (nombre, codigo, tipo, familias_compatibles) VALUES
  ('Guía 60x50', 'G6050', 'GUIA', '["SEGURIDAD_CHAPA"]'),
  ('Guía 80x80', 'G8080', 'GUIA', '["SEGURIDAD_CHAPA"]'),
  ('Guía 2020', 'G2020', 'GUIA', '["ALUMINIO_EXTERIOR", "PVC"]'),
  ('Guía U madera', 'GUM', 'GUIA', '["MADERA_EXTERIOR"]'),
  ('Guía roller', 'GR', 'GUIA', '["INTERIOR_ROLLER"]')
ON CONFLICT (nombre) DO NOTHING;

-- ============================================
-- EJES
-- ============================================
INSERT INTO materiales_catalogo (nombre, codigo, tipo, diametro_mm, familias_compatibles) VALUES
  ('Eje octogonal 100mm', 'EO100', 'EJE', 100, '["SEGURIDAD_CHAPA"]'),
  ('Eje octogonal 127mm', 'EO127', 'EJE', 127, '["SEGURIDAD_CHAPA"]'),
  ('Eje hexagonal 70mm', 'EH70', 'EJE', 70, '["MADERA_EXTERIOR"]'),
  ('Eje redondo 60mm', 'ER60', 'EJE', 60, '["ALUMINIO_EXTERIOR", "PVC"]'),
  ('Eje roller 38mm', 'ER38', 'EJE', 38, '["INTERIOR_ROLLER"]')
ON CONFLICT (nombre) DO NOTHING;

-- ============================================
-- MOTORES
-- ============================================
INSERT INTO materiales_catalogo (nombre, tipo, tipo_motor, potencia_nm, peso_minimo_kg, peso_maximo_kg, familias_compatibles) VALUES
  ('Motor tubular 6Nm', 'MOTOR', 'TUBULAR', 6, 0, 5, '["INTERIOR_ROLLER"]'),
  ('Motor tubular 20Nm', 'MOTOR', 'TUBULAR', 20, 5, 15, '["INTERIOR_ROLLER", "PVC"]'),
  ('Motor tubular 40Nm', 'MOTOR', 'TUBULAR', 40, 20, 40, '["ALUMINIO_EXTERIOR", "PVC"]'),
  ('Motor tubular 80Nm', 'MOTOR', 'TUBULAR', 80, 40, 70, '["SEGURIDAD_CHAPA", "ALUMINIO_EXTERIOR", "PVC", "MADERA_EXTERIOR"]'),
  ('Motor tubular 120Nm', 'MOTOR', 'TUBULAR', 120, 70, 100, '["SEGURIDAD_CHAPA"]'),
  ('Motor tubular 160Nm', 'MOTOR', 'TUBULAR', 160, 100, 150, '["SEGURIDAD_CHAPA"]'),
  ('Motor paralelo 200kg', 'MOTOR', 'PARALELO', NULL, 100, 200, '["SEGURIDAD_CHAPA"]')
ON CONFLICT (nombre) DO NOTHING;

-- ============================================
-- ACCESORIOS
-- ============================================
INSERT INTO materiales_catalogo (nombre, tipo, familias_compatibles) VALUES
  ('Burletes antiviento', 'ACCESORIO', '["SEGURIDAD_CHAPA", "ALUMINIO_EXTERIOR", "PVC"]'),
  ('Traba ciega', 'ACCESORIO', '["SEGURIDAD_CHAPA"]'),
  ('Traba a piso', 'ACCESORIO', '["SEGURIDAD_CHAPA"]'),
  ('Freno de caída', 'ACCESORIO', '["SEGURIDAD_CHAPA"]'),
  ('Tensor de cinta', 'ACCESORIO', '["ALUMINIO_EXTERIOR", "PVC"]'),
  ('Zócalo PVC', 'ACCESORIO', '["PVC"]'),
  ('Tope superior', 'ACCESORIO', '["SEGURIDAD_CHAPA", "ALUMINIO_EXTERIOR", "PVC", "MADERA_EXTERIOR"]'),
  ('Tope inferior', 'ACCESORIO', '["SEGURIDAD_CHAPA", "ALUMINIO_EXTERIOR", "PVC", "MADERA_EXTERIOR"]')
ON CONFLICT (nombre) DO NOTHING;

-- ============================================
-- COMANDOS
-- ============================================
INSERT INTO materiales_catalogo (nombre, tipo, familias_compatibles) VALUES
  ('Control remoto', 'COMANDO', '["SEGURIDAD_CHAPA", "ALUMINIO_EXTERIOR", "PVC", "MADERA_EXTERIOR", "INTERIOR_ROLLER"]'),
  ('Llave de pared', 'COMANDO', '["SEGURIDAD_CHAPA", "ALUMINIO_EXTERIOR", "PVC", "MADERA_EXTERIOR", "INTERIOR_ROLLER"]'),
  ('Control + llave', 'COMANDO', '["SEGURIDAD_CHAPA", "ALUMINIO_EXTERIOR", "PVC", "MADERA_EXTERIOR", "INTERIOR_ROLLER"]'),
  ('App móvil', 'COMANDO', '["SEGURIDAD_CHAPA", "ALUMINIO_EXTERIOR", "PVC", "MADERA_EXTERIOR", "INTERIOR_ROLLER"]')
ON CONFLICT (nombre) DO NOTHING;

-- ============================================
-- USUARIO ADMIN POR DEFECTO
-- password: admin123
-- ============================================
INSERT INTO usuarios (username, password_hash, nombre_completo, role) VALUES
  ('admin', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'Administrador', 'ADMIN')
ON CONFLICT (username) DO NOTHING;
