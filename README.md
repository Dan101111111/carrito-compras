# Carrito Compras

Aplicación e-commerce con panel administrativo, catálogo público, carrito, checkout, órdenes, inventario, dashboard y reportes PDF.

## Stack principal

- `Frontend`: React + Vite + TypeScript + React Query + Zustand + Tailwind
- `Backend`: Node.js + Express + TypeScript + Prisma
- `Base de datos`: PostgreSQL

## Cambios relevantes implementados

### Inventario y stock

- Los indicadores de stock ahora usan `stock_disponible = stock_fisico - stock_reservado`.
- Se corrigieron métricas de dashboard e inventario para distinguir correctamente:
  - `Stock bajo`
  - `Sin stock`
- El carrito valida cantidades contra stock disponible.
- El catálogo deshabilita agregar al carrito cuando no hay disponibilidad.

### Órdenes

- Se agregó vista detalle para órdenes en el panel admin.
- Se corrigió el flujo de cambio de estado para evitar transiciones inválidas en órdenes terminales.
- Al marcar una orden como `Entregada` se descuenta stock físico y reservado.
- Al marcar una orden como `Cancelada` se libera `stock_reservado`.
- Se mejoró el feedback en admin con notificaciones de éxito y error.
- En admin (productos e inventario) se muestran miniaturas de imagen por producto.

### Checkout y métodos

- El checkout usa métodos de envío activos desde backend.
- Se unificaron y normalizaron las etiquetas de métodos de pago.
- Se mejoró la consistencia de etiquetas entre checkout, mis pedidos y órdenes admin.
- El checkout ahora funciona por pasos: identificación, dirección, envío, pago y revisión.
- Se reemplazó la integración externa por una pasarela artesanal simulada desde backend (`/pagos/simulado/cobrar`) para pruebas sin webhooks.

### Catálogo

- Se agregaron filtros por:
  - categoría
  - precio mínimo
  - precio máximo
  - disponibilidad
- Se agregaron ordenamientos por:
  - recientes
  - nombre A-Z
  - nombre Z-A
  - precio ascendente
  - precio descendente

### Reportes PDF

- El reporte de ventas usa la misma lógica de servicios del dashboard para:
  - ventas diarias
  - ventas por categoría
  - top productos
  - distribución por estado en el período
- El PDF de ventas ahora respeta mejor el rango de fechas local para evitar omitir órdenes recientes por desfase horario.
- El detalle del reporte de ventas muestra únicamente las órdenes del período consultado.
- Se corrigió una inconsistencia en el reporte de inventario donde una tarjeta mostraba una métrica incorrecta del dashboard.
- Se añadió descarga de PDF por orden desde el detalle de órdenes en admin (`/reportes/ordenes/:ordenId`).

## Estructura general del proyecto

```text
carrito-compras/
├─ backend/
├─ frontend/
├─ sql/
├─ package.json
└─ README.md
```

## Módulos del sistema y cómo funcionan

### Frontend (tienda)

- **Autenticación (`Login`, `Register`)**: permite registro e inicio de sesión con JWT.
- **Perfil (`Perfil`)**: edición de datos personales y gestión de direcciones del cliente.
- **Catálogo (`Catalogo`)**: lista de productos con filtros, ordenamientos, stock disponible e imágenes.
- **Carrito (`Carrito`)**: persistencia local con Zustand, edición de cantidades y validación de stock en tiempo real.
- **Checkout (`Checkout`)**: flujo por pasos (Identificación → Dirección → Envío → Pago → Revisión), crea orden y procesa pago simulado.
- **Mis pedidos (`MisPedidos`)**: consulta de órdenes del cliente y detalle de estado/pago.

### Frontend (panel admin)

- **Dashboard (`Dashboard`)**: KPIs, ventas diarias, ventas por categoría, top productos y distribución por estado.
- **Productos (`Productos`)**: CRUD de catálogo, precios, stock mínimo, marca/categoría y miniaturas.
- **Inventario (`Inventario`)**: stock físico/reservado/disponible, ajustes manuales y movimientos recientes con miniaturas.
- **Órdenes (`Ordenes`)**: listado, cambio de estado, vista detalle completa y descarga PDF por orden.
- **Clientes (`Clientes`)**: listado comercial de clientes con métricas de compra.
- **Reportes (`Reportes`)**: descarga de reportes PDF de ventas, inventario y clientes.

### Backend (API Express + Prisma)

- **`/auth`**: registro/login/refresh/logout, perfil y direcciones del usuario.
- **`/productos`**: catálogo público y mantenimiento admin (crear, editar, eliminar lógico).
- **`/ordenes`**: creación de orden desde checkout, métodos de envío, pedidos del cliente y gestión admin.
- **`/pagos`**: estado de pago por orden y cobro simulado (`/simulado/cobrar`).
- **`/inventario`**: consulta de stock, movimientos y ajustes.
- **`/dashboard`**: endpoints agregados para gráficas y KPIs.
- **`/clientes`**: consulta administrativa de clientes.
- **`/reportes`**: generación de PDFs (ventas, inventario, clientes y orden individual).

### Base de datos (PostgreSQL)

- Maneja entidades de catálogo, clientes, direcciones, órdenes, pagos, inventario y trazabilidad de estados.
- Prisma centraliza relaciones y consultas entre módulos (productos ↔ stock, órdenes ↔ items ↔ pagos, etc.).

### Flujo funcional principal

1. El cliente inicia sesión, agrega productos al carrito y valida stock disponible.
2. En checkout se confirma identificación, dirección, método de envío y datos de pago.
3. El backend crea la orden, reserva stock y registra pago en estado pendiente.
4. El módulo de pagos simulado marca el pago como pagado/pendiente/rechazado según la regla de simulación.
5. En admin se gestionan estados de la orden (en proceso, enviada, entregada, cancelada), impactando inventario.
6. Los reportes PDF consumen datos reales de órdenes/inventario/clientes para auditoría operativa.

## Requisitos para desarrollo local

- Node.js 18 o superior recomendado
- npm
- PostgreSQL 14 o superior recomendado

## Variables de entorno

### Backend

Revisa o crea:

```text
backend/.env
```

Variables importantes:

- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_REFRESH_SECRET`
- `PORT`
- cualquier otra variable personalizada de tu entorno

### Frontend

Si tu frontend usa variables de entorno, revisa también:

```text
frontend/.env
```

## Instalación local rápida

### 1. Instalar dependencias

En la raíz:

```powershell
npm install
```

En backend:

```powershell
npm install
```

En frontend:

```powershell
npm install
```

### 2. Crear o restaurar la base de datos

Puedes:

- restaurar una base existente desde backup
- crear una base nueva usando los scripts SQL del proyecto

### 3. Levantar el proyecto

Backend:

```powershell
npm run dev
```

Frontend:

```powershell
npm run dev
```

### 4. URLs habituales

- Backend: `http://localhost:4000`
- Frontend: `http://localhost:5173`

## Migrar e instalar en otra computadora

Esta es la guía recomendada si quieres mover el proyecto completo a otra PC con su base de datos.

## 1. Qué copiar a la nueva computadora

Copia la carpeta raíz del proyecto, especialmente:

- `backend/`
- `frontend/`
- `sql/`
- `package.json`
- `package-lock.json`
- archivos `.env`
- cualquier archivo adicional de configuración que uses

No es necesario copiar:

- `node_modules/`
- `backend/node_modules/`
- `frontend/node_modules/`
- carpetas `dist/`

## 2. Exportar manualmente la base de datos actual

Si quieres conservar todos los datos trabajados, exporta la base actual antes de mover el proyecto.

### Opción recomendada: backup SQL plano

```powershell
pg_dump -U ecommerce_user -d ecommerce_db -f C:\Users\TU_USUARIO\Downloads\carrito-compras\sql\backup_ecommerce_db.sql
```

Esto genera un archivo SQL con estructura y datos.

### Opción alternativa: backup custom

```powershell
pg_dump -U ecommerce_user -d ecommerce_db -F c -f C:\Users\TU_USUARIO\Downloads\carrito-compras\sql\backup_ecommerce_db.backup
```

Esta opción sirve si luego quieres restaurar con `pg_restore`.

### Qué archivo debes llevarte

Debes copiar al menos uno de estos archivos a la nueva PC:

- `sql/backup_ecommerce_db.sql`
- `sql/backup_ecommerce_db.backup`

## 3. Preparar la nueva computadora

Instala:

- Node.js
- npm
- PostgreSQL

Luego copia el proyecto, por ejemplo a:

```text
C:\Users\TU_USUARIO\Documents\carrito-compras
```

## 4. Crear base de datos y usuario en la nueva computadora

Abre `psql` con un usuario administrador:

```powershell
psql -U postgres
```

Luego ejecuta:

```sql
CREATE USER ecommerce_user WITH PASSWORD '4044';
CREATE DATABASE ecommerce_db;
GRANT ALL PRIVILEGES ON DATABASE ecommerce_db TO ecommerce_user;
```

Si el usuario ya existe, no lo vuelvas a crear.

## 5. Restaurar la base de datos

### Si exportaste un `.sql`

```powershell
psql -U ecommerce_user -d ecommerce_db -f C:\Users\TU_USUARIO\Documents\carrito-compras\sql\backup_ecommerce_db.sql
```

### Si exportaste un `.backup`

```powershell
pg_restore -U ecommerce_user -d ecommerce_db C:\Users\TU_USUARIO\Documents\carrito-compras\sql\backup_ecommerce_db.backup
```

## 6. Si quieres empezar desde cero en otra computadora

Si no quieres restaurar datos existentes:

- crea la base vacía
- ejecuta los scripts SQL base del proyecto
- crea manualmente usuarios iniciales o datos de prueba si corresponde

En ese escenario, revisa la carpeta:

```text
sql/
```

## 7. Ajustar variables de entorno en la nueva computadora

Revisa especialmente en `backend/.env`:

- `DATABASE_URL`
- `PORT`
- secretos JWT
- cualquier ruta local o configuración propia

Ejemplo de `DATABASE_URL`:

```env
DATABASE_URL="postgresql://ecommerce_user:4044@localhost:5432/ecommerce_db"
```

## 8. Instalar dependencias en la nueva computadora

En raíz:

```powershell
npm install
```

En backend:

```powershell
npm install
```

En frontend:

```powershell
npm install
```

## 9. Levantar backend y frontend en la nueva computadora

Backend:

```powershell
npm run dev
```

Frontend:

```powershell
npm run dev
```

## 10. Verificación posterior a la migración

Valida al menos lo siguiente:

- login correcto
- productos visibles en catálogo
- dashboard con datos
- inventario consistente
- carrito y checkout funcionales
- métodos de envío cargando
- órdenes visibles en admin
- cancelación y entrega de órdenes funcionando
- reportes PDF descargando correctamente

## 11. Recomendación sobre la base de datos antigua

La recomendación práctica es usar **una sola base principal** para evitar confusión.

Haz esto en este orden:

### Paso 1

Mantén un backup de la base actual.

### Paso 2

Migra y valida completamente la nueva PC.

### Paso 3

Cuando todo funcione, decide si:

- dejas la base antigua sin uso
- o la eliminas

No elimines la base antigua antes de confirmar que la nueva instalación funciona correctamente.

## 12. Comandos útiles

### Exportar a SQL plano

```powershell
pg_dump -U ecommerce_user -d ecommerce_db -f C:\Users\TU_USUARIO\Downloads\carrito-compras\sql\backup_ecommerce_db.sql
```

### Exportar a formato custom

```powershell
pg_dump -U ecommerce_user -d ecommerce_db -F c -f C:\Users\TU_USUARIO\Downloads\carrito-compras\sql\backup_ecommerce_db.backup
```

### Restaurar desde SQL

```powershell
psql -U ecommerce_user -d ecommerce_db -f C:\Users\TU_USUARIO\Documents\carrito-compras\sql\backup_ecommerce_db.sql
```

### Restaurar desde backup custom

```powershell
pg_restore -U ecommerce_user -d ecommerce_db C:\Users\TU_USUARIO\Documents\carrito-compras\sql\backup_ecommerce_db.backup
```

### Levantar backend

```powershell
npm run dev
```

### Levantar frontend

```powershell
npm run dev
```

## Deploy (Backend en Render + Frontend en Vercel)

### Backend (Render)

Este repositorio ya incluye `render.yaml` en la raíz para crear el servicio web del backend (usa `rootDir: backend`).

1. En Render, crea un **Web Service** desde este repo (o usa Blueprint).
2. Configura las variables de entorno del backend:
   - `DATABASE_URL`
   - `JWT_ACCESS_SECRET`
   - `JWT_REFRESH_SECRET`
   - `FRONTEND_URL` (URL pública de Vercel)
   - `FRONTEND_URLS` (lista separada por coma para dominios permitidos, por ejemplo producción + preview)
   - Variables SMTP/Culqi si las usas
3. El servicio ejecuta:
   - Build: `npm ci && npm run build && npx prisma generate`
   - Start: `npx prisma migrate deploy && npm run start`
4. Health check: `GET /health`

### Frontend (Vercel)

El frontend ya incluye `frontend/vercel.json` para Vite + SPA rewrite.

1. En Vercel, importa este repo y selecciona `frontend` como **Root Directory**.
2. Define la variable:
   - `VITE_API_URL` = `https://TU_BACKEND_RENDER/api/v1`
3. Deploy.

### Orden recomendado

1. Desplegar backend en Render.
2. Copiar URL pública del backend y configurarla en `VITE_API_URL` de Vercel.
3. Desplegar frontend en Vercel.
4. Actualizar en Render `FRONTEND_URL`/`FRONTEND_URLS` con el dominio final de Vercel.

## 13. Observación importante sobre dashboard y reportes

- El dashboard combina bloques globales y bloques de últimos 30 días.
- El reporte PDF de ventas usa el **período consultado** para su detalle, tendencia, categorías, top productos y distribución por estado.

Por eso, si comparas el gráfico pastel del PDF con el del dashboard, pueden diferir si el período del reporte no coincide con el alcance global del dashboard.

En otras palabras:

- **el reporte no está mal** si muestra solo el período consultado
- **el dashboard tampoco está mal** si muestra una vista global

La diferencia es de **alcance temporal**, no necesariamente de cálculo.
