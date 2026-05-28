# 🌾 Grain Store — Backend API

Backend REST completo para el sistema de gestión de tienda de granos **Grain Store**.  
Construido con **Node.js**, **Express.js** y **MySQL**.

---

## 📁 Estructura del proyecto

```
grain-store-backend/
├── src/
│   ├── app.js                    ← App Express (middlewares + rutas)
│   ├── server.js                 ← Punto de entrada, ejecuta migraciones
│   ├── config/
│   │   └── env.js                ← Variables de entorno
│   ├── db/
│   │   ├── connection.js         ← Pool MySQL
│   │   └── migrate.js            ← Crea tablas y datos iniciales
│   ├── middlewares/
│   │   ├── auth.middleware.js    ← Verifica JWT
│   │   └── role.middleware.js    ← Verifica roles
│   ├── modules/
│   │   ├── auth/                 ← Login, registro, perfil
│   │   ├── usuarios/             ← CRUD usuarios
│   │   ├── productos/            ← CRUD productos + stock
│   │   ├── clientes/             ← CRUD clientes + deudores
│   │   ├── ventas/               ← CRUD ventas + abonos
│   │   ├── reportes/             ← Reportes y estadísticas
│   │   └── configuracion/        ← Configuración del sistema
│   └── utils/
│       └── response.js           ← Helpers de respuesta JSON
├── postman/
│   └── grain-store.postman_collection.json
├── .env.example
├── package.json
└── README.md
```

Cada módulo tiene exactamente 4 capas:

| Capa | Responsabilidad |
|------|----------------|
| `routes.js` | Define los endpoints y aplica middlewares |
| `controller.js` | Recibe req/res, llama al service |
| `service.js` | Lógica de negocio, validaciones |
| `repository.js` | Consultas SQL puras |

---

## ⚙️ Instalación

```bash
# 1. Clonar / descomprimir el proyecto
cd grain-store-backend

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus datos de MySQL
```

---

## 🔧 Variables de entorno (`.env`)

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=grain_store

JWT_SECRET=cambia_esto_por_algo_muy_secreto
JWT_EXPIRES_IN=8h

NODE_ENV=development
```

---

## 🗄️ Migraciones

Las migraciones crean automáticamente la base de datos y todas las tablas.  
También insertan datos iniciales (usuarios de prueba, productos, clientes, configuración).

```bash
# Ejecutar migraciones manualmente
npm run migrate

# O simplemente levantar el servidor (ejecuta migraciones automáticamente)
npm run dev
```

### Tablas creadas

| Tabla | Descripción |
|-------|-------------|
| `usuarios` | Empleados del sistema con roles |
| `clientes` | Clientes del negocio |
| `productos` | Catálogo de granos y productos |
| `ventas` | Cabecera de cada venta |
| `detalle_ventas` | Ítems de cada venta |
| `abonos` | Pagos parciales de ventas a crédito |
| `egresos` | Gastos del negocio |
| `configuracion` | Parámetros del sistema |

---

## 🚀 Ejecución

```bash
# Desarrollo (con recarga automática)
npm run dev

# Producción
npm start
```

El servidor estará disponible en: `http://localhost:3000`  
Health check: `GET http://localhost:3000/health`

---

## 👥 Usuarios de prueba

| Correo | Contraseña | Rol |
|--------|-----------|-----|
| admin@grainstore.com | admin123 | ADMINISTRADOR |
| vendedor@grainstore.com | vendedor123 | VENDEDOR |
| contador@grainstore.com | contador123 | CONTADOR |

---

## 🔐 Autenticación

Todos los endpoints (excepto `/api/auth/login` y `/api/auth/register`) requieren un token JWT.

**Cómo usarlo en Postman:**

1. Hacer `POST /api/auth/login` con correo y contraseña
2. Copiar el `token` de la respuesta
3. En cada request: `Authorization: Bearer <token>`

---

## 📋 Endpoints completos

### 🔑 Auth
```
POST   /api/auth/register       ← Registrar usuario
POST   /api/auth/login          ← Iniciar sesión → devuelve token JWT
GET    /api/auth/profile        ← Mi perfil (requiere token)
```

### 👤 Usuarios  *(requiere rol: ADMINISTRADOR o CONTADOR para leer, ADMINISTRADOR para escribir)*
```
GET    /api/usuarios            ← Listar (filtros: ?rol=&estado=)
GET    /api/usuarios/:id        ← Obtener uno
POST   /api/usuarios            ← Crear
PUT    /api/usuarios/:id        ← Actualizar
DELETE /api/usuarios/:id        ← Eliminar
```

### 📦 Productos  *(lectura: todos; escritura: ADMINISTRADOR)*
```
GET    /api/productos            ← Listar (filtros: ?categoria=&estado=)
GET    /api/productos/:id        ← Obtener uno
GET    /api/productos/stock-bajo ← Productos bajo el mínimo
POST   /api/productos            ← Crear
PUT    /api/productos/:id        ← Actualizar
DELETE /api/productos/:id        ← Eliminar
```

### 👥 Clientes  *(lectura: todos; escritura: ADMINISTRADOR o VENDEDOR)*
```
GET    /api/clientes             ← Listar (filtros: ?buscar=&tipo=&estado=)
GET    /api/clientes/:id         ← Obtener uno
GET    /api/clientes/deudores    ← Clientes con deuda pendiente
POST   /api/clientes             ← Crear
PUT    /api/clientes/:id         ← Actualizar
DELETE /api/clientes/:id         ← Eliminar (solo ADMINISTRADOR)
```

### 🛒 Ventas  *(lectura: todos; escritura: ADMINISTRADOR o VENDEDOR)*
```
GET    /api/ventas               ← Listar (filtros: ?desde=&hasta=&estado=&tipo_venta=&cliente_id=)
GET    /api/ventas/:id           ← Obtener una (incluye detalle y abonos)
POST   /api/ventas               ← Crear venta (descuenta stock automáticamente)
POST   /api/ventas/:id/abono     ← Registrar abono a venta crédito
PUT    /api/ventas/:id           ← Actualizar estado
DELETE /api/ventas/:id           ← Eliminar (solo ADMINISTRADOR)
```

**Body para crear venta:**
```json
{
  "cliente_id": 1,
  "tipo_venta": "credito",
  "abono_inicial": 50000,
  "fecha_limite_pago": "2024-12-31",
  "items": [
    {
      "producto_id": 1,
      "presentacion": "arroba",
      "cantidad": 2,
      "precio_unitario": 80000
    }
  ]
}
```

### 📊 Reportes  *(solo ADMINISTRADOR y CONTADOR)*
```
GET    /api/reportes/ventas                 ← Ventas por período (?desde=&hasta=&agrupar=dia|mes|anio)
GET    /api/reportes/productos-mas-vendidos ← Top productos (?limite=10&desde=&hasta=)
GET    /api/reportes/stock-bajo             ← Productos bajo mínimo
GET    /api/reportes/balance                ← Ingresos vs egresos (?desde=&hasta=)
GET    /api/reportes/categorias             ← Ventas por categoría
GET    /api/reportes/inventario             ← Resumen de inventario
```

### ⚙️ Configuración  *(lectura: todos; escritura: ADMINISTRADOR)*
```
GET    /api/configuracion           ← Todas las claves
GET    /api/configuracion/:clave    ← Una clave específica
PUT    /api/configuracion/:clave    ← Actualizar una clave
PUT    /api/configuracion/bulk      ← Actualizar varias (array de {clave, valor})
```

---

## 📮 Colección Postman

Importar el archivo `postman/grain-store.postman_collection.json` en Postman.

La colección incluye:
- Variables de colección (`baseUrl`, `token`)
- Script automático en "Login Admin" que guarda el token
- Todos los endpoints con ejemplos de body
- Filtros opcionales comentados

---

## 🛡️ Roles y permisos

| Acción | ADMINISTRADOR | VENDEDOR | CONTADOR |
|--------|:---:|:---:|:---:|
| Ver usuarios | ✅ | ❌ | ✅ |
| Crear/editar/eliminar usuarios | ✅ | ❌ | ❌ |
| Ver productos | ✅ | ✅ | ✅ |
| Crear/editar/eliminar productos | ✅ | ❌ | ❌ |
| Ver clientes | ✅ | ✅ | ✅ |
| Crear/editar clientes | ✅ | ✅ | ❌ |
| Eliminar clientes | ✅ | ❌ | ❌ |
| Crear ventas y abonos | ✅ | ✅ | ❌ |
| Ver ventas | ✅ | ✅ | ✅ |
| Eliminar ventas | ✅ | ❌ | ❌ |
| Ver reportes | ✅ | ❌ | ✅ |
| Gestionar configuración | ✅ | ❌ | ❌ |

---

## 📐 Formato de respuestas

Todas las respuestas siguen el mismo formato:

```json
{
  "success": true,
  "message": "Operación realizada correctamente",
  "data": { }
}
```

En caso de error:
```json
{
  "success": false,
  "message": "Descripción del error"
}
```

---

## 🗂️ Categorías de productos disponibles

`Arroz`, `Frijol`, `Maíz`, `Lenteja`, `Garbanzo`, `Trigo`, `Quinoa`, `Avena`, `Soya`, `Limpiador`, `Jugo`, `Dulcería`, `Otro`
