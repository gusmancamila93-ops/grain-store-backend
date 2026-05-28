const { forbidden } = require("../utils/response");

/**
 * Middleware de roles.
 * Uso: role("ADMINISTRADOR") o role("ADMINISTRADOR", "VENDEDOR")
 * Debe usarse DESPUÉS de authMiddleware.
 */
function role(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.user) {
      return forbidden(res, "Sin autenticación");
    }

    if (!rolesPermitidos.includes(req.user.rol)) {
      return forbidden(
        res,
        `Acceso denegado. Se requiere uno de estos roles: ${rolesPermitidos.join(", ")}`
      );
    }

    return next();
  };
}

module.exports = role;
