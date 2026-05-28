const productoService = require("./producto.service");

async function listar(req, res) {
  const result = await productoService.listar(req.query);
  return res.status(result.status).json(result.body);
}

async function obtenerPorId(req, res) {
  const result = await productoService.obtenerPorId(req.params.id);
  return res.status(result.status).json(result.body);
}

async function crear(req, res) {
  const result = await productoService.crear(req.body);
  return res.status(result.status).json(result.body);
}

async function actualizar(req, res) {
  const result = await productoService.actualizar(req.params.id, req.body);
  return res.status(result.status).json(result.body);
}

async function eliminar(req, res) {
  const result = await productoService.eliminar(req.params.id);
  return res.status(result.status).json(result.body);
}

async function stockBajo(req, res) {
  const result = await productoService.stockBajo();
  return res.status(result.status).json(result.body);
}

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar, stockBajo };
