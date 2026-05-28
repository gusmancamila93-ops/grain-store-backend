const configuracionService = require("./configuracion.service");

async function listar(req, res) {
  const result = await configuracionService.listar();
  return res.status(result.status).json(result.body);
}

async function obtenerPorClave(req, res) {
  const result = await configuracionService.obtenerPorClave(req.params.clave);
  return res.status(result.status).json(result.body);
}

async function actualizar(req, res) {
  const result = await configuracionService.actualizar(req.params.clave, req.body);
  return res.status(result.status).json(result.body);
}

async function actualizarVarios(req, res) {
  const result = await configuracionService.actualizarVarios(req.body);
  return res.status(result.status).json(result.body);
}

module.exports = { listar, obtenerPorClave, actualizar, actualizarVarios };
