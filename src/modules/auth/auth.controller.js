const authService = require("./auth.service");

/**
 * Controlador de autenticación.
 * Solo maneja req/res y delega lógica al service.
 */

async function register(req, res) {
  const result = await authService.register(req.body);
  return res.status(result.status).json(result.body);
}

async function login(req, res) {
  const result = await authService.login(req.body);
  return res.status(result.status).json(result.body);
}

async function profile(req, res) {
  const result = await authService.profile(req.user.id);
  return res.status(result.status).json(result.body);
}

module.exports = { register, login, profile };
