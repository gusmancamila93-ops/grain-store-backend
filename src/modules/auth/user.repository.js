const db = require("../../db/connection");

/**
 * Repositorio de usuarios para autenticación.
 * Solo consultas SQL, sin lógica de negocio.
 */

async function findByEmail(correo) {
  const [rows] = await db.query(
    "SELECT * FROM usuarios WHERE correo = ? LIMIT 1",
    [correo.toLowerCase().trim()]
  );
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await db.query(
    "SELECT id, nombre, correo, rol, estado, fecha_creacion FROM usuarios WHERE id = ? LIMIT 1",
    [id]
  );
  return rows[0] || null;
}

async function create({ nombre, correo, contrasena, rol }) {
  const [result] = await db.query(
    "INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)",
    [nombre.trim(), correo.toLowerCase().trim(), contrasena, rol || "VENDEDOR"]
  );
  return findById(result.insertId);
}

module.exports = { findByEmail, findById, create };
