# 🌅 INSTRUCCIONES PARA MAÑANA

## 📌 ANTES DE EMPEZAR

### 1. **Configurar GitHub** (5 minutos)
- Ve a la pestaña **#github** en la interfaz
- Autoriza la aplicación de GitHub
- Selecciona o crea un repositorio llamado "persiana-total"
- Una vez configurado, ejecuta:
  ```bash
  cd /home/user/webapp
  git remote add origin https://github.com/TU_USUARIO/persiana-total.git
  git push -u origin main
  ```

### 2. **Verificar que el sistema esté corriendo** (2 minutos)
```bash
# Backend
curl http://localhost:3001/health

# Si no responde, iniciar:
cd /home/user/webapp/backend
pm2 restart all

# Frontend
curl http://localhost:5173

# Si no responde, iniciar:
cd /home/user/webapp/frontend
npm run dev
```

### 3. **URLs de acceso** (pueden cambiar si el sandbox se reinicia)
- Frontend: `https://5173-SANDBOX_ID.sandbox.novita.ai`
- Backend: `https://3001-SANDBOX_ID.sandbox.novita.ai`
- Credenciales: `admin` / `admin123`

---

## 🎯 PLAN DE TRABAJO SUGERIDO

### ✅ PRIORIDAD 1: Mejorar visualización de cortinas (30 min)

**Problema:** Las cortinas se crean pero no se ven bien en el detalle de obra

**Tareas:**
1. Modificar `ObraDetailPage.jsx` para mostrar tarjetas de cortinas
2. Agregar botones de acción (Editar, Eliminar, Duplicar)
3. Mostrar datos clave: medidas, tipo, accionamiento

**Archivos a modificar:**
- `/home/user/webapp/frontend/src/pages/ObraDetailPage.jsx`

---

### ✅ PRIORIDAD 2: Implementar edición de cortinas (30 min)

**Tareas:**
1. Crear ruta `/obras/:id/cortinas/:itemId/editar`
2. Modificar `CortinaFormPage.jsx` para soportar modo edición
3. Pre-cargar datos existentes cuando es edición
4. Actualizar en lugar de crear

**Archivos a modificar:**
- `/home/user/webapp/frontend/src/App.jsx` (agregar ruta)
- `/home/user/webapp/frontend/src/pages/CortinaFormPage.jsx` (detectar modo)
- `/home/user/webapp/frontend/src/services/index.js` (verificar update)

---

### ✅ PRIORIDAD 3: Implementar eliminación de cortinas (15 min)

**Tareas:**
1. Agregar confirmación antes de eliminar
2. Llamar al endpoint DELETE `/api/items/:id`
3. Actualizar lista después de eliminar

**Archivos a modificar:**
- `/home/user/webapp/frontend/src/pages/ObraDetailPage.jsx`

---

### ✅ PRIORIDAD 4: Sistema de catálogos (2-3 horas)

**Tareas:**
1. Crear página `CatalogosPage.jsx` (solo ADMIN)
2. Tabs para cada tipo: Guías, Ejes, Motores, Accesorios, Comandos, Pesos
3. CRUD completo para cada tipo
4. Conectar con endpoints existentes en backend

**Archivos a crear:**
- `/home/user/webapp/frontend/src/pages/CatalogosPage.jsx`
- Verificar que existan los endpoints en backend (ya deberían estar)

---

### ✅ PRIORIDAD 5: Algoritmo de motores (1 hora)

**Tareas:**
1. Implementar cálculo de peso según dimensiones
2. Filtrar motores compatibles
3. Mostrar motor recomendado en formulario de cortina
4. Permitir selección manual si no hay recomendación

**Archivos a modificar:**
- `/home/user/webapp/frontend/src/pages/CortinaFormPage.jsx` (paso 3)
- Verificar endpoint `/api/motor/recomendar` en backend

---

### 🟡 OPCIONAL: Sistema de fotos con Cloudinary (3-4 horas)

**Requiere:**
- Cuenta de Cloudinary (gratuita)
- CLOUDINARY_CLOUD_NAME
- CLOUDINARY_API_KEY
- CLOUDINARY_API_SECRET
- CLOUDINARY_UPLOAD_PRESET

**Tareas:**
1. Configurar variables de entorno
2. Crear componente `ImageUploader.jsx`
3. Integrar en `ObraDetailPage.jsx` (fotos de obra)
4. Integrar en `CortinaFormPage.jsx` (fotos de cortina)

---

### 🟢 OPCIONAL: Generación básica de PDF (2-3 horas)

**Tareas:**
1. Crear componente `ObraPrintView.jsx`
2. Implementar CSS `@media print`
3. Agregar botón "Imprimir" en detalle de obra
4. Generar ficha técnica básica

---

## 📝 CHECKLIST RÁPIDO

Antes de empezar a codear, verificá:

- [ ] El backend está corriendo (`curl http://localhost:3001/health`)
- [ ] El frontend está corriendo (`curl http://localhost:5173`)
- [ ] Podés hacer login en la app
- [ ] Podés crear una obra
- [ ] Podés agregar una cortina
- [ ] La cortina se guardó en la base de datos
- [ ] GitHub está configurado (si querés subir código)

---

## 🆘 TROUBLESHOOTING

### Si el backend no responde:
```bash
cd /home/user/webapp/backend
pm2 delete all
pm2 start ecosystem.config.cjs
pm2 logs --nostream
```

### Si el frontend no carga:
```bash
cd /home/user/webapp/frontend
fuser -k 5173/tcp
npm run dev
```

### Si olvidaste las credenciales:
- Usuario: `admin`
- Contraseña: `admin123`

### Si necesitás resetear la base de datos:
```bash
cd /home/user/webapp/backend
rm persiana_total.db
npm run db:setup
node src/db/create-admin.js
```

---

## 💾 BACKUP DISPONIBLE

Si algo sale mal, tenés el backup de hoy:
```
https://www.genspark.ai/api/files/s/vkdLpOvN
```

Descargar y extraer:
```bash
wget https://www.genspark.ai/api/files/s/vkdLpOvN -O backup.tar.gz
tar -xzf backup.tar.gz -C ~
```

---

## 📚 DOCUMENTACIÓN ÚTIL

- **PROGRESO_ACTUAL.md** - Estado del proyecto
- **SISTEMA_FUNCIONANDO.md** - URLs y cómo probar
- **RESUMEN_SESION.md** - Lo que hicimos hoy
- **NEXT_STEPS.md** - Pasos futuros detallados
- **README.md** - Información general

---

## 🎯 OBJETIVO DEL DÍA

Al final de la sesión de mañana, el sistema debería tener:

✅ Visualización clara de cortinas en obras  
✅ Edición de cortinas funcionando  
✅ Eliminación de cortinas con confirmación  
✅ Catálogos editables (al menos estructura básica)  
✅ Código subido a GitHub  

**Bonus:** Sistema de fotos o PDF si hay tiempo

---

## 💪 ¡VAMOS QUE SE PUEDE!

El proyecto está muy bien encaminado. Ya tenés:
- Sistema de autenticación ✅
- CRUD de obras ✅
- Creación de cortinas ✅
- Permisos por rol ✅

Solo falta pulir los detalles y agregar las funcionalidades avanzadas.

---

**¡Nos vemos mañana!** 🚀
