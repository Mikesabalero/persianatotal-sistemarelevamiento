# PERSIANA TOTAL - Sistema de Relevamiento Técnico

Sistema web para relevamiento técnico de obras de persianas y cortinas. Permite a los empleados relevar obras en terreno y a los administradores gestionar y generar hojas técnicas para fabricación.

## 🎯 Estado del Proyecto

**FASE 1 - MVP EN DESARROLLO** ✅

### ✅ Completado:
1. **Backend completo base**
   - Express + PostgreSQL + JWT
   - Autenticación y permisos (EMPLEADO/ADMIN)
   - CRUD de usuarios (solo ADMIN)
   - CRUD de obras con permisos
   - Sistema de estados (BORRADOR → FINAL)
   - Esquema de base de datos completo
   - Datos iniciales (seed) con catálogos

2. **Frontend base**
   - React + Vite + TailwindCSS
   - Sistema de autenticación
   - Dashboard con lista de obras
   - Filtros por estado
   - Diseño responsive mobile-first

### 📋 Pendiente (Próximas fases):
- Flujo completo de creación de cortinas
- Sistema de cat álogos y recomendación de motores
- Integración de Cloudinary para fotos
- Sistema de transcripción de voz
- Generación de PDF con CSS print
- GPS y geolocalización
- Sistema de copiar cortina
- Validaciones avanzadas

---

## 🏗️ Arquitectura

```
webapp/
├── backend/          # Node.js + Express + PostgreSQL
│   ├── src/
│   │   ├── db/      # Configuración de BD y migraciones
│   │   ├── routes/  # Rutas de la API
│   │   ├── controllers/  # Lógica de negocio
│   │   ├── middleware/   # Autenticación y permisos
│   │   └── services/     # Servicios externos
│   └── package.json
│
└── frontend/        # React + Vite + TailwindCSS
    ├── src/
    │   ├── components/  # Componentes reutilizables
    │   ├── pages/       # Páginas/vistas
    │   ├── services/    # Servicios API
    │   ├── context/     # Context API
    │   └── hooks/       # Custom hooks
    └── package.json
```

---

## 🚀 Instalación y Configuración

### Requisitos Previos:
- Node.js 18+
- PostgreSQL 13+
- npm o yarn

### 1. Clonar el repositorio
```bash
git clone <repo-url>
cd webapp
```

### 2. Configurar PostgreSQL

Crear base de datos:
```sql
CREATE DATABASE persiana_total;
```

### 3. Backend

```bash
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de PostgreSQL

# Ejecutar migraciones y seed
npm run db:setup

# Iniciar servidor
npm start
```

El backend correrá en: http://localhost:3001

### 4. Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

El frontend correrá en: http://localhost:5173

---

## 📚 Credenciales de Prueba

**Usuario Admin:**
- Username: `admin`
- Password: `admin123`

**Base de datos:**
- Host: `localhost`
- Port: `5432`
- Database: `persiana_total`
- User: `postgres`
- Password: `postgres` (configurable en .env)

---

## 🔌 API Endpoints

### Autenticación
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Usuario actual
- `POST /api/auth/logout` - Logout

### Usuarios (ADMIN)
- `GET /api/usuarios` - Listar usuarios
- `POST /api/usuarios` - Crear usuario
- `PUT /api/usuarios/:id` - Actualizar usuario
- `PUT /api/usuarios/:id/password` - Cambiar contraseña
- `DELETE /api/usuarios/:id` - Desactivar usuario

### Obras
- `GET /api/obras` - Listar obras (filtradas por permisos)
- `GET /api/obras/:id` - Obtener obra completa
- `POST /api/obras` - Crear obra
- `PUT /api/obras/:id` - Actualizar obra
- `PUT /api/obras/:id/estado` - Cambiar estado (BORRADOR ↔ FINAL)
- `DELETE /api/obras/:id` - Eliminar obra

### Items (Cortinas) - EN DESARROLLO
- `GET /api/items/:id` - Obtener item
- `POST /api/obras/:obra_id/items` - Crear item
- `PUT /api/items/:id` - Actualizar item
- `DELETE /api/items/:id` - Eliminar item
- `POST /api/items/:id/copiar` - Copiar item

### Catálogo - EN DESARROLLO
- `GET /api/catalogo/materiales?tipo=GUIA` - Obtener materiales
- `POST /api/catalogo/materiales` - Crear material (ADMIN)
- `PUT /api/catalogo/materiales/:id` - Actualizar material (ADMIN)
- `GET /api/catalogo/pesos` - Obtener pesos de cortinas (ADMIN)
- `PUT /api/catalogo/pesos` - Actualizar pesos (ADMIN)

### Motor - EN DESARROLLO
- `POST /api/motor/recomendar` - Recomendar motor automáticamente

---

## 🗄️ Modelo de Datos

### Tablas Principales:
- **usuarios** - Empleados y administradores
- **obras** - Proyectos de relevamiento
- **items** - Cortinas/persianas dentro de cada obra
- **materiales_catalogo** - Catálogo de guías, ejes, motores, accesorios, comandos
- **pesos_cortinas** - Peso por m² de cada tipo de cortina
- **fotos_obra** - Fotos generales de la obra
- **fotos_item** - Fotos específicas de cada cortina
- **historial_ediciones** - Registro de cambios (auditoría)

Ver esquema completo en: `backend/src/db/schema.sql`

---

## 👥 Usuarios y Permisos

### EMPLEADO (6 usuarios):
- ✅ Crear obras
- ✅ Editar sus obras en BORRADOR
- ✅ Marcar como FINAL
- ✅ Ver/imprimir sus obras
- ❌ NO puede editar obras FINAL
- ❌ NO puede ver obras de otros
- ❌ NO puede editar catálogos

### ADMIN (2 usuarios):
- ✅ Ver TODAS las obras
- ✅ Editar cualquier obra (BORRADOR o FINAL)
- ✅ Cambiar estado BORRADOR ↔ FINAL
- ✅ Reimprimir obras
- ✅ Editar catálogos
- ✅ Gestionar usuarios
- ✅ Ver historial completo

---

## 🎨 Tecnologías Utilizadas

### Backend:
- Node.js + Express
- PostgreSQL
- JWT (autenticación)
- Bcrypt (hashing de passwords)
- Multer (para fase 2 - fotos)
- Cloudinary (para fase 2 - almacenamiento de fotos)

### Frontend:
- React 18
- Vite
- TailwindCSS
- React Router
- Axios
- Lucide React (iconos)

---

## 📱 Características del Sistema

### Ciclo de Vida de una Obra:

**EMPLEADO (celular en obra):**
1. Crea obra (cliente, dirección, GPS)
2. Carga cortinas con medidas, materiales, fotos
3. Marca como FINAL
4. Obra pasa a lista de ADMIN

**ADMIN (computadora en oficina):**
1. Ve obra pendiente
2. Revisa/edita si necesario
3. Imprime hojas técnicas PDF
4. Usa PDF para fabricación/instalación

### Funcionalidades Clave:
- ✅ Responsive (mobile-first)
- ✅ Autoguardado constante (fase 2)
- ✅ Permisos granulares por rol
- ✅ Sistema de estados (BORRADOR/FINAL)
- 🔄 Recomendación inteligente de motores (fase 2)
- 🔄 Catálogos editables por ADMIN (fase 2)
- 🔄 Generación de PDF profesional (fase 2)
- 🔄 Transcripción de notas de voz (fase 2)
- 🔄 Geolocalización GPS (fase 2)

---

## 🚢 Deploy a Hostinger VPS

### Preparación del VPS:

1. **Conectar al VPS via SSH:**
```bash
ssh root@tu-ip-vps
```

2. **Actualizar sistema:**
```bash
apt update && apt upgrade -y
```

3. **Instalar Node.js 18:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs
```

4. **Instalar PostgreSQL:**
```bash
apt install -y postgresql postgresql-contrib
```

5. **Configurar PostgreSQL:**
```bash
su - postgres
psql

CREATE DATABASE persiana_total;
CREATE USER persiana_user WITH PASSWORD 'tu_password_seguro';
GRANT ALL PRIVILEGES ON DATABASE persiana_total TO persiana_user;
\q
exit
```

6. **Instalar Nginx:**
```bash
apt install -y nginx
```

7. **Instalar PM2 (para mantener el backend corriendo):**
```bash
npm install -g pm2
```

### Deploy del Backend:

```bash
# Crear directorio
mkdir -p /var/www/persiana-total
cd /var/www/persiana-total

# Copiar archivos del backend
# (usar scp, git clone, o FTP)

cd backend
npm install --production

# Configurar .env
nano .env
# Actualizar con datos de producción

# Ejecutar migraciones
npm run db:setup

# Iniciar con PM2
pm2 start src/server.js --name persiana-backend
pm2 save
pm2 startup
```

### Deploy del Frontend:

```bash
cd /var/www/persiana-total/frontend

# Build para producción
npm run build

# Configurar Nginx
nano /etc/nginx/sites-available/persiana-total
```

**Configuración Nginx:**
```nginx
server {
    listen 80;
    server_name tu-dominio.com;

    # Frontend
    root /var/www/persiana-total/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # API Backend
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Activar sitio
ln -s /etc/nginx/sites-available/persiana-total /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### SSL con Let's Encrypt:

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d tu-dominio.com
```

---

## 📝 Scripts Disponibles

### Backend:
```bash
npm start        # Iniciar servidor
npm run dev      # Desarrollo con nodemon
npm run db:setup # Configurar BD (crear tablas + seed)
```

### Frontend:
```bash
npm run dev      # Servidor de desarrollo
npm run build    # Build para producción
npm run preview  # Preview del build
```

---

## 🐛 Troubleshooting

### Error de conexión a PostgreSQL:
- Verificar que PostgreSQL esté corriendo: `systemctl status postgresql`
- Verificar credenciales en `.env`
- Verificar que la base de datos exista

### Error de CORS:
- Verificar `CORS_ORIGIN` en backend/.env
- Verificar `VITE_API_URL` en frontend/.env

### Error 401 Unauthorized:
- Verificar que el token JWT sea válido
- Verificar `JWT_SECRET` en backend/.env

---

## 📞 Soporte

Para consultas sobre el sistema, contactar al equipo de desarrollo.

---

## 📄 Licencia

Este proyecto es privado y confidencial. Todos los derechos reservados © 2026 Persiana Total.

---

**Última actualización:** Enero 2026  
**Versión:** 1.0.0 (MVP en desarrollo)
