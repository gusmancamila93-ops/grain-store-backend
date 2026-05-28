const db = require("../../db/connection");

async function findAll({ cliente_id, usuario_id, estado, tipo_venta, desde, hasta } = {}) {
  let sql = `
    SELECT v.*,
      c.nombre AS cliente_nombre, c.telefono AS cliente_telefono,
      u.nombre AS vendedor_nombre
    FROM ventas v
    INNER JOIN clientes c ON c.id = v.cliente_id
    INNER JOIN usuarios u ON u.id = v.usuario_id
    WHERE 1=1
  `;
  const params = [];

  if (cliente_id)  { sql += " AND v.cliente_id = ?";  params.push(cliente_id); }
  if (usuario_id)  { sql += " AND v.usuario_id = ?";  params.push(usuario_id); }
  if (estado)      { sql += " AND v.estado = ?";      params.push(estado); }
  if (tipo_venta)  { sql += " AND v.tipo_venta = ?";  params.push(tipo_venta); }
  if (desde)       { sql += " AND DATE(v.fecha_venta) >= ?"; params.push(desde); }
  if (hasta)       { sql += " AND DATE(v.fecha_venta) <= ?"; params.push(hasta); }

  sql += " ORDER BY v.fecha_venta DESC";
  const [rows] = await db.query(sql, params);
  return rows;
}

async function findById(id) {
  // Trae la venta con su detalle y los datos de cliente/vendedor
  const [[venta]] = await db.query(`
    SELECT v.*,
      c.nombre AS cliente_nombre, c.telefono AS cliente_telefono, c.direccion AS cliente_direccion,
      u.nombre AS vendedor_nombre, u.rol AS vendedor_rol
    FROM ventas v
    INNER JOIN clientes c ON c.id = v.cliente_id
    INNER JOIN usuarios u ON u.id = v.usuario_id
    WHERE v.id = ?
  `, [id]);

  if (!venta) return null;

  const [detalle] = await db.query(`
    SELECT dv.*, p.nombre AS producto_nombre, p.categoria AS producto_categoria
    FROM detalle_ventas dv
    INNER JOIN productos p ON p.id = dv.producto_id
    WHERE dv.venta_id = ?
  `, [id]);

  const [abonos] = await db.query(
    "SELECT * FROM abonos WHERE venta_id = ? ORDER BY fecha_abono DESC",
    [id]
  );

  return { ...venta, detalle, abonos };
}

async function create({ cliente_id, usuario_id, tipo_venta, total, abono_inicial, deuda_pendiente, fecha_limite_pago, estado }, conn) {
  const connection = conn || db;
  const [result] = await connection.query(
    `INSERT INTO ventas (cliente_id, usuario_id, tipo_venta, total, abono_inicial, deuda_pendiente, fecha_limite_pago, estado)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [cliente_id, usuario_id, tipo_venta || "contado", total, abono_inicial || 0, deuda_pendiente || 0, fecha_limite_pago || null, estado || "pendiente"]
  );
  return result.insertId;
}

async function createDetalle(items, venta_id, conn) {
  const connection = conn || db;
  for (const item of items) {
    await connection.query(
      "INSERT INTO detalle_ventas (venta_id, producto_id, presentacion, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?, ?)",
      [venta_id, item.producto_id, item.presentacion, item.cantidad, item.precio_unitario, item.subtotal]
    );
  }
}

async function update(id, { tipo_venta, estado, abono_inicial, deuda_pendiente, fecha_limite_pago }) {
  const campos = [];
  const params = [];

  if (tipo_venta !== undefined)        { campos.push("tipo_venta = ?");        params.push(tipo_venta); }
  if (estado !== undefined)            { campos.push("estado = ?");            params.push(estado); }
  if (abono_inicial !== undefined)     { campos.push("abono_inicial = ?");     params.push(abono_inicial); }
  if (deuda_pendiente !== undefined)   { campos.push("deuda_pendiente = ?");   params.push(deuda_pendiente); }
  if (fecha_limite_pago !== undefined) { campos.push("fecha_limite_pago = ?"); params.push(fecha_limite_pago); }

  if (campos.length === 0) return findById(id);

  params.push(id);
  await db.query(`UPDATE ventas SET ${campos.join(", ")} WHERE id = ?`, params);
  return findById(id);
}

async function remove(id) {
  const [result] = await db.query("DELETE FROM ventas WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

// Registrar abono a venta de crédito
async function createAbono({ venta_id, cliente_id, monto, fecha_abono, notas, usuario_id }, conn) {
  const connection = conn || db;
  const [result] = await connection.query(
    "INSERT INTO abonos (venta_id, cliente_id, monto, fecha_abono, notas, usuario_id) VALUES (?, ?, ?, ?, ?, ?)",
    [venta_id, cliente_id, monto, fecha_abono || new Date().toISOString().split("T")[0], notas || null, usuario_id]
  );
  return result.insertId;
}

module.exports = { findAll, findById, create, createDetalle, update, remove, createAbono };
