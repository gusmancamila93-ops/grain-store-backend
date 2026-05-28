const ventaService = require("./venta.service");

async function listar(req, res) {
  const result = await ventaService.listar(req.query);
  return res.status(result.status).json(result.body);
}

async function obtenerPorId(req, res) {
  const result = await ventaService.obtenerPorId(req.params.id);
  return res.status(result.status).json(result.body);
}

async function crear(req, res) {
  const result = await ventaService.crear(req.body, req.user.id);
  return res.status(result.status).json(result.body);
}

async function actualizar(req, res) {
  const result = await ventaService.actualizar(req.params.id, req.body);
  return res.status(result.status).json(result.body);
}

async function eliminar(req, res) {
  const result = await ventaService.eliminar(req.params.id);
  return res.status(result.status).json(result.body);
}

async function registrarAbono(req, res) {
  const result = await ventaService.registrarAbono(req.params.id, req.body, req.user.id);
  return res.status(result.status).json(result.body);
}

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar, registrarAbono };
