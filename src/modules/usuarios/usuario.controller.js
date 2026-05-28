const usuarioService = require("./usuario.service");

async function listar(req, res) {
  const result = await usuarioService.listar(req.query);
  return res.status(result.status).json(result.body);
}

async function obtenerPorId(req, res) {
  const result = await usuarioService.obtenerPorId(req.params.id);
  return res.status(result.status).json(result.body);
}

async function crear(req, res) {
  const result = await usuarioService.crear(req.body);
  return res.status(result.status).json(result.body);
}

async function actualizar(req, res) {
  const result = await usuarioService.actualizar(req.params.id, req.body);
  return res.status(result.status).json(result.body);
}

async function eliminar(req, res) {
  const result = await usuarioService.eliminar(req.params.id);
  return res.status(result.status).json(result.body);
}

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar };
