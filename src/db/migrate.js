const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");
const env = require("../config/env");

async function migrate() {
  // Conectar sin base de datos para poder crearla si no existe
  const tempConn = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
  });

  await tempConn.query(
    `CREATE DATABASE IF NOT EXISTS \`${env.db.name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await tempConn.query(`USE \`${env.db.name}\``);

  console.log(`📦 Base de datos '${env.db.name}' lista`);

  // ─── TABLA: usuarios ─────────────────────────────────────────────────────────
  await tempConn.query(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      nombre      VARCHAR(100)  NOT NULL,
      correo      VARCHAR(150)  NOT NULL UNIQUE,
      contrasena  VARCHAR(255)  NOT NULL,
      rol         ENUM('ADMINISTRADOR','VENDEDOR','CONTADOR') NOT NULL DEFAULT 'VENDEDOR',
      estado      ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
      fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log("  ✓ Tabla usuarios");

  // ─── TABLA: clientes ─────────────────────────────────────────────────────────
  await tempConn.query(`
    CREATE TABLE IF NOT EXISTS clientes (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      nombre      VARCHAR(100)  NOT NULL,
      telefono    VARCHAR(20)   DEFAULT NULL,
      direccion   VARCHAR(255)  DEFAULT NULL,
      correo      VARCHAR(150)  DEFAULT NULL,
      tipo        ENUM('natural','empresarial') NOT NULL DEFAULT 'natural',
      notas       TEXT          DEFAULT NULL,
      estado      ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
      fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log("  ✓ Tabla clientes");

  // ─── TABLA: productos ────────────────────────────────────────────────────────
  await tempConn.query(`
    CREATE TABLE IF NOT EXISTS productos (
      id              INT AUTO_INCREMENT PRIMARY KEY,
      nombre          VARCHAR(100) NOT NULL UNIQUE,
      categoria       ENUM('Arroz','Frijol','Maíz','Lenteja','Garbanzo','Trigo','Quinoa','Avena','Soya','Limpiador','Jugo','Dulcería','Otro') NOT NULL,
      descripcion     TEXT         DEFAULT NULL,
      unidad_compra   ENUM('arroba','bulto','kilo','unidad','docena','libra','litro','paquete') NOT NULL DEFAULT 'arroba',
      stock           DECIMAL(12,2) NOT NULL DEFAULT 0,
      stock_minimo    DECIMAL(12,2) NOT NULL DEFAULT 10,
      precio_arroba   DECIMAL(12,2) DEFAULT NULL,
      precio_libra    DECIMAL(12,2) DEFAULT NULL,
      precio_kilo     DECIMAL(12,2) DEFAULT NULL,
      precio_unidad   DECIMAL(12,2) DEFAULT NULL,
      precio_docena   DECIMAL(12,2) DEFAULT NULL,
      precio_decena   DECIMAL(12,2) DEFAULT NULL,
      precio_bulto    DECIMAL(12,2) DEFAULT NULL,
      precio_litro    DECIMAL(12,2) DEFAULT NULL,
      precio_paquete  DECIMAL(12,2) DEFAULT NULL,
      dulces_por_paquete INT        DEFAULT NULL,
      precio_base     DECIMAL(12,2) NOT NULL DEFAULT 0,
      estado          ENUM('activo','inactivo') NOT NULL DEFAULT 'activo',
      fecha_creacion  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log("  ✓ Tabla productos");

  // ─── TABLA: ventas ───────────────────────────────────────────────────────────
  await tempConn.query(`
    CREATE TABLE IF NOT EXISTS ventas (
      id              INT AUTO_INCREMENT PRIMARY KEY,
      cliente_id      INT          NOT NULL,
      usuario_id      INT          NOT NULL,
      tipo_venta      ENUM('contado','credito') NOT NULL DEFAULT 'contado',
      total           DECIMAL(14,2) NOT NULL DEFAULT 0,
      abono_inicial   DECIMAL(14,2) NOT NULL DEFAULT 0,
      deuda_pendiente DECIMAL(14,2) NOT NULL DEFAULT 0,
      fecha_limite_pago DATE        DEFAULT NULL,
      estado          ENUM('pendiente','pagada','cancelada') NOT NULL DEFAULT 'pendiente',
      fecha_venta     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
      fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_venta_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON UPDATE CASCADE,
      CONSTRAINT fk_venta_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log("  ✓ Tabla ventas");

  // ─── TABLA: detalle_ventas ───────────────────────────────────────────────────
  await tempConn.query(`
    CREATE TABLE IF NOT EXISTS detalle_ventas (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      venta_id      INT           NOT NULL,
      producto_id   INT           NOT NULL,
      presentacion  VARCHAR(50)   NOT NULL,
      cantidad      DECIMAL(12,2) NOT NULL,
      precio_unitario DECIMAL(12,2) NOT NULL,
      subtotal      DECIMAL(14,2) NOT NULL,
      CONSTRAINT fk_detalle_venta   FOREIGN KEY (venta_id)    REFERENCES ventas(id)    ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_detalle_producto FOREIGN KEY (producto_id) REFERENCES productos(id) ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log("  ✓ Tabla detalle_ventas");

  // ─── TABLA: abonos ───────────────────────────────────────────────────────────
  await tempConn.query(`
    CREATE TABLE IF NOT EXISTS abonos (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      venta_id    INT           NOT NULL,
      cliente_id  INT           NOT NULL,
      monto       DECIMAL(14,2) NOT NULL,
      fecha_abono DATE          NOT NULL,
      notas       TEXT          DEFAULT NULL,
      usuario_id  INT           NOT NULL,
      fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_abono_venta   FOREIGN KEY (venta_id)   REFERENCES ventas(id)   ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_abono_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON UPDATE CASCADE,
      CONSTRAINT fk_abono_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log("  ✓ Tabla abonos");

  // ─── TABLA: egresos ──────────────────────────────────────────────────────────
  await tempConn.query(`
    CREATE TABLE IF NOT EXISTS egresos (
      id           INT AUTO_INCREMENT PRIMARY KEY,
      descripcion  VARCHAR(255) NOT NULL,
      categoria    VARCHAR(100) DEFAULT NULL,
      monto        DECIMAL(14,2) NOT NULL,
      fecha        DATE         NOT NULL DEFAULT (CURRENT_DATE),
      responsable  VARCHAR(100) DEFAULT NULL,
      notas        TEXT         DEFAULT NULL,
      usuario_id   INT          NOT NULL,
      fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_egreso_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log("  ✓ Tabla egresos");

  // ─── TABLA: configuracion ────────────────────────────────────────────────────
  await tempConn.query(`
    CREATE TABLE IF NOT EXISTS configuracion (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      clave         VARCHAR(100) NOT NULL UNIQUE,
      valor         TEXT         DEFAULT NULL,
      descripcion   VARCHAR(255) DEFAULT NULL,
      fecha_actualizacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  console.log("  ✓ Tabla configuracion");

  // ─── DATOS INICIALES: configuración ─────────────────────────────────────────
  await tempConn.query(`
    INSERT IGNORE INTO configuracion (clave, valor, descripcion) VALUES
      ('empresa_nombre',   'Grain Store',         'Nombre del negocio'),
      ('empresa_nit',      '900000000-0',          'NIT o identificación fiscal'),
      ('empresa_telefono', '3001234567',           'Teléfono de contacto'),
      ('empresa_correo',   'info@grainstore.com',  'Correo del negocio'),
      ('empresa_direccion','Calle 123 # 45-67',    'Dirección física'),
      ('empresa_ciudad',   'Bogotá',               'Ciudad'),
      ('empresa_slogan',   'Lo mejor en granos',   'Slogan del negocio'),
      ('moneda',           'COP',                  'Moneda del sistema'),
      ('zona_horaria',     'America/Bogota',       'Zona horaria'),
      ('idioma',           'es-CO',                'Idioma del sistema'),
      ('notif_stock',      '1',                    'Activar alertas de stock bajo'),
      ('auto_save',        '1',                    'Guardado automático'),
      ('auto_resumen',     '1',                    'Generar resumen automático');
  `);
  console.log("  ✓ Configuración inicial");

  // ─── DATOS INICIALES: usuarios de prueba ─────────────────────────────────────
  const adminHash = await bcrypt.hash("admin123", 10);
  const vendedorHash = await bcrypt.hash("vendedor123", 10);
  const contadorHash = await bcrypt.hash("contador123", 10);

  await tempConn.query(`
    INSERT IGNORE INTO usuarios (nombre, correo, contrasena, rol, estado) VALUES
      ('Administrador',  'admin@grainstore.com',    ?, 'ADMINISTRADOR', 'activo'),
      ('Carlos Pérez',   'vendedor@grainstore.com', ?, 'VENDEDOR',       'activo'),
      ('Ana Gómez',      'contador@grainstore.com', ?, 'CONTADOR',       'activo');
  `, [adminHash, vendedorHash, contadorHash]);
  console.log("  ✓ Usuarios de prueba (admin / vendedor / contador)");

  // ─── DATOS INICIALES: clientes de prueba ─────────────────────────────────────
  await tempConn.query(`
    INSERT IGNORE INTO clientes (nombre, telefono, direccion, correo, tipo) VALUES
      ('Juan García',     '3101234567', 'Carrera 5 #10-20', 'juan@ejemplo.com', 'natural'),
      ('Tienda La Esquina','3209876543', 'Calle 8 #3-15',   'esquina@ejemplo.com', 'empresarial'),
      ('María López',     '3155556666', 'Avenida 12 #7-90', NULL,             'natural');
  `);
  console.log("  ✓ Clientes de prueba");

  // ─── DATOS INICIALES: productos de prueba ────────────────────────────────────
  await tempConn.query(`
    INSERT IGNORE INTO productos (nombre, categoria, descripcion, unidad_compra, stock, stock_minimo, precio_arroba, precio_libra, precio_kilo, precio_bulto, precio_base, estado) VALUES
      ('Arroz Diana', 'Arroz', 'Arroz de primera calidad', 'arroba', 500, 20, 80000, 2800, 5500, 280000, 80000, 'activo'),
      ('Frijol Cargamanto', 'Frijol', 'Frijol rojo cargamanto', 'arroba', 200, 15, 95000, 3200, 6200, 320000, 95000, 'activo'),
      ('Maíz Trillado', 'Maíz', 'Maíz amarillo trillado', 'bulto', 150, 10, 70000, 2400, 4800, 240000, 70000, 'activo'),
      ('Lenteja Pardina', 'Lenteja', 'Lenteja pardina importada', 'kilo', 80, 10, NULL, NULL, 7500, NULL, 7500, 'activo'),
      ('Avena en Hojuelas', 'Avena', 'Avena premium en hojuelas', 'paquete', 300, 25, NULL, NULL, NULL, NULL, 4500, 'activo');
  `);
  console.log("  ✓ Productos de prueba");

  await tempConn.end();
  console.log("\n✅ Migraciones completadas exitosamente");
}

// Ejecutar si se llama directamente: node src/db/migrate.js
if (require.main === module) {
  migrate()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("❌ Error en migraciones:", err.message);
      process.exit(1);
    });
}

module.exports = migrate;
