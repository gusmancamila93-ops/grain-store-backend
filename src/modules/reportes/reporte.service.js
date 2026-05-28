const reporteRepo = require("./reporte.repository");

async function ventasTotales(filtros) {
  const datos = await reporteRepo.ventasTotales(filtros);
  return { status: 200, body: { success: true, message: "Reporte de ventas obtenido", data: { reporte: datos } } };
}

async function productosMasVendidos(filtros) {
  const datos = await reporteRepo.productosMasVendidos(filtros);
  return { status: 200, body: { success: true, message: "Productos más vendidos", data: { productos: datos } } };
}

async function stockBajo() {
  const datos = await reporteRepo.productosStockBajo();
  return { status: 200, body: { success: true, message: "Productos con stock bajo", data: { productos: datos } } };
}

async function balance(filtros) {
  const datos = await reporteRepo.balance(filtros);
  return { status: 200, body: { success: true, message: "Balance general", data: { balance: datos } } };
}

async function ventasPorCategoria(filtros) {
  const datos = await reporteRepo.ventasPorCategoria(filtros);
  return { status: 200, body: { success: true, message: "Ventas por categoría", data: { categorias: datos } } };
}

async function inventario() {
  const datos = await reporteRepo.inventario();
  return { status: 200, body: { success: true, message: "Resumen de inventario", data: { inventario: datos } } };
}

module.exports = { ventasTotales, productosMasVendidos, stockBajo, balance, ventasPorCategoria, inventario };
