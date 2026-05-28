const reporteService = require("./reporte.service");

async function ventasTotales(req, res) {
  const result = await reporteService.ventasTotales(req.query);
  return res.status(result.status).json(result.body);
}

async function productosMasVendidos(req, res) {
  const result = await reporteService.productosMasVendidos(req.query);
  return res.status(result.status).json(result.body);
}

async function stockBajo(req, res) {
  const result = await reporteService.stockBajo();
  return res.status(result.status).json(result.body);
}

async function balance(req, res) {
  const result = await reporteService.balance(req.query);
  return res.status(result.status).json(result.body);
}

async function ventasPorCategoria(req, res) {
  const result = await reporteService.ventasPorCategoria(req.query);
  return res.status(result.status).json(result.body);
}

async function inventario(req, res) {
  const result = await reporteService.inventario();
  return res.status(result.status).json(result.body);
}

module.exports = { ventasTotales, productosMasVendidos, stockBajo, balance, ventasPorCategoria, inventario };
