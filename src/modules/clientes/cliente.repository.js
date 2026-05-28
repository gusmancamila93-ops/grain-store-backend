const db = require("../../db/connection");

async function findAll({ tipo, estado, buscar } = {}) {
  let sql = "SELECT * FROM clientes WHERE 1=1";
  const params = [];

  if (tipo)   { sql += " AND tipo = ?";   params.push(tipo); }
  if (estado) { sql += " AND estado = ?"; params.push(estado); }
  if (buscar) {
    sql += " AND (nombre LIKE ? OR telefono LIKE ? OR correo LIKE ?)";
    const like = `%${buscar}%`;
    params.push(like, like, like);
  }

  sql += " ORDER BY nombre ASC";
  const [rows] = await db.query(sql, params);
  return rows;
}

async function findById(id) {
  const [rows] = await db.query("SELECT * FROM clientes WHERE id = ? LIMIT 1", [id]);
  return rows[0] || null;
}

async function create({ nombre, telefono, direccion, correo, tipo, notas }) {
  const [result] = await db.query(
    "INSERT INTO clientes (nombre, telefono, direccion, correo, tipo, notas) VALUES (?, ?, ?, ?, ?, ?)",
    [nombre.trim(), telefono || null, direccion || null, correo || null, tipo || "natural", notas || null]
  );
  return findById(result.insertId);
}

async function update(id, { nombre, telefono, direccion, correo, tipo, notas, estado }) {
  const campos = [];
  const params = [];

  if (nombre !== undefined)    { campos.push("nombre = ?");    params.push(nombre.trim()); }
  if (telefono !== undefined)  { campos.push("telefono = ?");  params.push(telefono); }
  if (direccion !== undefined) { campos.push("direccion = ?"); params.push(direccion); }
  if (correo !== undefined)    { campos.push("correo = ?");    params.push(correo); }
  if (tipo !== undefined)      { campos.push("tipo = ?");      params.push(tipo); }
  if (notas !== undefined)     { campos.push("notas = ?");     params.push(notas); }
  if (estado !== undefined)    { campos.push("estado = ?");    params.push(estado); }

  if (campos.length === 0) return findById(id);

  params.push(id);
  await db.query(`UPDATE clientes SET ${campos.join(", ")} WHERE id = ?`, params);
  return findById(id);
}

async function remove(id) {
  const [result] = await db.query("DELETE FROM clientes WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

// Clientes con deuda pendiente
async function findDeudores() {
  const [rows] = await db.query(`
    SELECT c.*, SUM(v.deuda_pendiente) AS deuda_total
    FROM clientes c
    INNER JOIN ventas v ON v.cliente_id = c.id
    WHERE v.deuda_pendiente > 0 AND v.estado = 'pendiente'
    GROUP BY c.id
    ORDER BY deuda_total DESC
  `);
  return rows;
}

module.exports = { findAll, findById, create, update, remove, findDeudores };
