const db = require("../../db/connection");

/**
 * Ventas totales por período (diario, mensual, anual)
 */
async function ventasTotales({ desde, hasta, agrupar } = {}) {
  let agrupacion = "DATE(v.fecha_venta)";
  if (agrupar === "mes")  agrupacion = "DATE_FORMAT(v.fecha_venta, '%Y-%m')";
  if (agrupar === "anio") agrupacion = "YEAR(v.fecha_venta)";

  let sql = `
    SELECT
      ${agrupacion} AS periodo,
      COUNT(v.id)       AS total_ventas,
      SUM(v.total)      AS ingresos_brutos,
      SUM(v.abono_inicial) AS cobrado,
      SUM(v.deuda_pendiente) AS deuda_total
    FROM ventas v
    WHERE v.estado != 'cancelada'
  `;
  const params = [];

  if (desde) { sql += " AND DATE(v.fecha_venta) >= ?"; params.push(desde); }
  if (hasta) { sql += " AND DATE(v.fecha_venta) <= ?"; params.push(hasta); }

  sql += ` GROUP BY ${agrupacion} ORDER BY periodo DESC`;
  const [rows] = await db.query(sql, params);
  return rows;
}

/**
 * Productos más vendidos
 */
async function productosMasVendidos({ desde, hasta, limite = 10 } = {}) {
  let sql = `
    SELECT
      p.id, p.nombre, p.categoria,
      SUM(dv.cantidad)  AS cantidad_vendida,
      SUM(dv.subtotal)  AS ingresos_totales
    FROM detalle_ventas dv
    INNER JOIN productos p ON p.id = dv.producto_id
    INNER JOIN ventas v ON v.id = dv.venta_id
    WHERE v.estado != 'cancelada'
  `;
  const params = [];

  if (desde) { sql += " AND DATE(v.fecha_venta) >= ?"; params.push(desde); }
  if (hasta) { sql += " AND DATE(v.fecha_venta) <= ?"; params.push(hasta); }

  sql += " GROUP BY p.id ORDER BY cantidad_vendida DESC LIMIT ?";
  params.push(Number(limite));

  const [rows] = await db.query(sql, params);
  return rows;
}

/**
 * Productos con stock bajo
 */
async function productosStockBajo() {
  const [rows] = await db.query(`
    SELECT id, nombre, categoria, stock, stock_minimo,
      (stock_minimo - stock) AS faltante
    FROM productos
    WHERE stock <= stock_minimo AND estado = 'activo'
    ORDER BY faltante DESC
  `);
  return rows;
}

/**
 * Balance general: ingresos, egresos, utilidad
 */
async function balance({ desde, hasta } = {}) {
  let ventasSql = "SELECT COALESCE(SUM(abono_inicial), 0) AS ingresos FROM ventas WHERE estado != 'cancelada'";
  let egresosSql = "SELECT COALESCE(SUM(monto), 0) AS egresos FROM egresos WHERE 1=1";
  const ventasParams = [];
  const egresosParams = [];

  if (desde) {
    ventasSql   += " AND DATE(fecha_venta) >= ?";   ventasParams.push(desde);
    egresosSql  += " AND fecha >= ?";                egresosParams.push(desde);
  }
  if (hasta) {
    ventasSql   += " AND DATE(fecha_venta) <= ?";   ventasParams.push(hasta);
    egresosSql  += " AND fecha <= ?";                egresosParams.push(hasta);
  }

  const [[ventasRow]] = await db.query(ventasSql, ventasParams);
  const [[egresosRow]] = await db.query(egresosSql, egresosParams);

  const ingresos = Number(ventasRow.ingresos);
  const egresos  = Number(egresosRow.egresos);
  return { ingresos, egresos, utilidad: ingresos - egresos };
}

/**
 * Ventas por categoría de producto
 */
async function ventasPorCategoria({ desde, hasta } = {}) {
  let sql = `
    SELECT
      p.categoria,
      COUNT(DISTINCT v.id) AS num_ventas,
      SUM(dv.cantidad)     AS cantidad_total,
      SUM(dv.subtotal)     AS ingresos_totales
    FROM detalle_ventas dv
    INNER JOIN productos p ON p.id = dv.producto_id
    INNER JOIN ventas v ON v.id = dv.venta_id
    WHERE v.estado != 'cancelada'
  `;
  const params = [];

  if (desde) { sql += " AND DATE(v.fecha_venta) >= ?"; params.push(desde); }
  if (hasta) { sql += " AND DATE(v.fecha_venta) <= ?"; params.push(hasta); }

  sql += " GROUP BY p.categoria ORDER BY ingresos_totales DESC";
  const [rows] = await db.query(sql, params);
  return rows;
}

/**
 * Resumen del inventario
 */
async function inventario() {
  const [rows] = await db.query(`
    SELECT
      categoria,
      COUNT(*) AS num_productos,
      SUM(stock) AS stock_total,
      SUM(stock * precio_base) AS valor_inventario
    FROM productos
    WHERE estado = 'activo'
    GROUP BY categoria
    ORDER BY valor_inventario DESC
  `);
  return rows;
}

module.exports = { ventasTotales, productosMasVendidos, productosStockBajo, balance, ventasPorCategoria, inventario };
