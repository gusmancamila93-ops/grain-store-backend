const clienteService = require("./cliente.service");

async function listar(req, res) {
  const result = await clienteService.listar(req.query);
  return res.status(result.status).json(result.body);
}

async function obtenerPorId(req, res) {
  const result = await clienteService.obtenerPorId(req.params.id);
  return res.status(result.status).json(result.body);
}

async function crear(req, res) {
  const result = await clienteService.crear(req.body);
  return res.status(result.status).json(result.body);
}

async function actualizar(req, res) {
  const result = await clienteService.actualizar(req.params.id, req.body);
  return res.status(result.status).json(result.body);
}

async function eliminar(req, res) {
  const result = await clienteService.eliminar(req.params.id);
  return res.status(result.status).json(result.body);
}

async function deudores(req, res) {
  const result = await clienteService.deudores();
  return res.status(result.status).json(result.body);
}

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar, deudores };
