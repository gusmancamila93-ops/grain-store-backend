const db = require("../../db/connection");

/**
 * Repositorio de usuarios.
 * Solo contiene consultas SQL.
 */

async function findAll({ rol, estado } = {}) {
  let sql = "SELECT id, nombre, correo, rol, estado, fecha_creacion FROM usuarios WHERE 1=1";
  const params = [];

  if (rol) { sql += " AND rol = ?"; params.push(rol); }
  if (estado) { sql += " AND estado = ?"; params.push(estado); }

  sql += " ORDER BY fecha_creacion DESC";
  const [rows] = await db.query(sql, params);
  return rows;
}

async function findById(id) {
  const [rows] = await db.query(
    "SELECT id, nombre, correo, rol, estado, fecha_creacion FROM usuarios WHERE id = ? LIMIT 1",
    [id]
  );
  return rows[0] || null;
}

async function findByEmail(correo) {
  const [rows] = await db.query(
    "SELECT * FROM usuarios WHERE correo = ? LIMIT 1",
    [correo.toLowerCase().trim()]
  );
  return rows[0] || null;
}

async function create({ nombre, correo, contrasena, rol }) {
  const [result] = await db.query(
    "INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)",
    [nombre.trim(), correo.toLowerCase().trim(), contrasena, rol]
  );
  return findById(result.insertId);
}

async function update(id, { nombre, correo, rol, estado }) {
  const campos = [];
  const params = [];

  if (nombre !== undefined) { campos.push("nombre = ?"); params.push(nombre.trim()); }
  if (correo !== undefined) { campos.push("correo = ?"); params.push(correo.toLowerCase().trim()); }
  if (rol !== undefined)    { campos.push("rol = ?");    params.push(rol); }
  if (estado !== undefined) { campos.push("estado = ?"); params.push(estado); }

  if (campos.length === 0) return findById(id);

  params.push(id);
  await db.query(`UPDATE usuarios SET ${campos.join(", ")} WHERE id = ?`, params);
  return findById(id);
}

async function updatePassword(id, contrasena) {
  await db.query("UPDATE usuarios SET contrasena = ? WHERE id = ?", [contrasena, id]);
}

async function remove(id) {
  const [result] = await db.query("DELETE FROM usuarios WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

module.exports = { findAll, findById, findByEmail, create, update, updatePassword, remove };
