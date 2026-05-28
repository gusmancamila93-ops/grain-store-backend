const mysql = require("mysql2/promise");
const env = require("../config/env");

// Pool de conexiones para mayor rendimiento en producción
const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.name,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: "-05:00", // Colombia
});

// Verificar conexión al iniciar
pool.getConnection()
  .then((conn) => {
    console.log("✅ Conexión a MySQL establecida correctamente");
    conn.release();
  })
  .catch((err) => {
    console.error("❌ Error al conectar con MySQL:", err.message);
    process.exit(1);
  });

module.exports = pool;
