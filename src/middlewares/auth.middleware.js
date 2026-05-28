const jwt = require("jsonwebtoken");
const env = require("../config/env");
const { unauthorized } = require("../utils/response");

/**
 * Middleware de autenticación.
 * Verifica el token JWT en el header Authorization: Bearer <token>
 * Si es válido, agrega req.user con los datos del usuario.
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return unauthorized(res, "Token no enviado o formato incorrecto");
  }

  const token = authHeader.replace("Bearer ", "").trim();

  try {
    // Verifica la firma y la expiración del token
    req.user = jwt.verify(token, env.jwtSecret);
    return next();
  } catch (error) {
    return unauthorized(res, "Token inválido o expirado");
  }
}

module.exports = authMiddleware;
