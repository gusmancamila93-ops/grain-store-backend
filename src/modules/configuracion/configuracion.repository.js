const db = require("../../db/connection");

async function findAll() {
  const [rows] = await db.query("SELECT * FROM configuracion ORDER BY clave ASC");
  return rows;
}

async function findByClave(clave) {
  const [rows] = await db.query("SELECT * FROM configuracion WHERE clave = ? LIMIT 1", [clave]);
  return rows[0] || null;
}

async function upsert(clave, valor, descripcion) {
  await db.query(
    `INSERT INTO configuracion (clave, valor, descripcion) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE valor = VALUES(valor), descripcion = COALESCE(VALUES(descripcion), descripcion)`,
    [clave, valor, descripcion || null]
  );
  return findByClave(clave);
}

async function updateMany(pares) {
  // pares: [{ clave, valor }]
  for (const { clave, valor } of pares) {
    await db.query("UPDATE configuracion SET valor = ? WHERE clave = ?", [valor, clave]);
  }
}

module.exports = { findAll, findByClave, upsert, updateMany };
