const db = require("../../db/connection");

async function findAll({ categoria, estado } = {}) {
  let sql = "SELECT * FROM productos WHERE 1=1";
  const params = [];

  if (categoria) { sql += " AND categoria = ?"; params.push(categoria); }
  if (estado)    { sql += " AND estado = ?";    params.push(estado); }

  sql += " ORDER BY nombre ASC";
  const [rows] = await db.query(sql, params);
  return rows;
}

async function findById(id) {
  const [rows] = await db.query("SELECT * FROM productos WHERE id = ? LIMIT 1", [id]);
  return rows[0] || null;
}

async function findByNombre(nombre) {
  const [rows] = await db.query("SELECT * FROM productos WHERE LOWER(nombre) = LOWER(?) LIMIT 1", [nombre]);
  return rows[0] || null;
}

async function create(datos) {
  const {
    nombre, categoria, descripcion, unidad_compra, stock, stock_minimo,
    precio_arroba, precio_libra, precio_kilo, precio_unidad, precio_docena,
    precio_decena, precio_bulto, precio_litro, precio_paquete,
    dulces_por_paquete, precio_base, estado,
  } = datos;

  const [result] = await db.query(
    `INSERT INTO productos (
       nombre, categoria, descripcion, unidad_compra, stock, stock_minimo,
       precio_arroba, precio_libra, precio_kilo, precio_unidad, precio_docena,
       precio_decena, precio_bulto, precio_litro, precio_paquete,
       dulces_por_paquete, precio_base, estado
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      nombre, categoria, descripcion || null, unidad_compra || "arroba",
      stock || 0, stock_minimo || 10,
      precio_arroba || null, precio_libra || null, precio_kilo || null,
      precio_unidad || null, precio_docena || null, precio_decena || null,
      precio_bulto || null, precio_litro || null, precio_paquete || null,
      dulces_por_paquete || null, precio_base || 0,
      estado || "activo",
    ]
  );
  return findById(result.insertId);
}

async function update(id, datos) {
  const campos = [];
  const params = [];
  const permitidos = [
    "nombre", "categoria", "descripcion", "unidad_compra", "stock", "stock_minimo",
    "precio_arroba", "precio_libra", "precio_kilo", "precio_unidad", "precio_docena",
    "precio_decena", "precio_bulto", "precio_litro", "precio_paquete",
    "dulces_por_paquete", "precio_base", "estado",
  ];

  for (const campo of permitidos) {
    if (datos[campo] !== undefined) {
      campos.push(`${campo} = ?`);
      params.push(datos[campo]);
    }
  }

  if (campos.length === 0) return findById(id);

  params.push(id);
  await db.query(`UPDATE productos SET ${campos.join(", ")} WHERE id = ?`, params);
  return findById(id);
}

async function updateStock(id, cantidad, conn = db) {
  await conn.query("UPDATE productos SET stock = stock + ? WHERE id = ?", [cantidad, id]);
}

async function remove(id) {
  const [result] = await db.query("DELETE FROM productos WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

async function findBajoStock() {
  const [rows] = await db.query(
    "SELECT * FROM productos WHERE stock <= stock_minimo AND estado = 'activo' ORDER BY stock ASC"
  );
  return rows;
}

module.exports = { findAll, findById, findByNombre, create, update, updateStock, remove, findBajoStock };
