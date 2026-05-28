/**
 * Helpers para respuestas JSON estandarizadas.
 * Formato uniforme: { success, message, data?, errors? }
 */

function ok(res, data = null, message = "OK", status = 200) {
  return res.status(status).json({
    success: true,
    message,
    data,
  });
}

function created(res, data = null, message = "Creado correctamente") {
  return ok(res, data, message, 201);
}

function notFound(res, message = "Recurso no encontrado") {
  return res.status(404).json({ success: false, message });
}

function badRequest(res, message = "Solicitud inválida", errors = null) {
  return res.status(400).json({ success: false, message, errors });
}

function unauthorized(res, message = "No autorizado") {
  return res.status(401).json({ success: false, message });
}

function forbidden(res, message = "Acceso denegado") {
  return res.status(403).json({ success: false, message });
}

function conflict(res, message = "Conflicto con datos existentes") {
  return res.status(409).json({ success: false, message });
}

function serverError(res, message = "Error interno del servidor") {
  return res.status(500).json({ success: false, message });
}

module.exports = { ok, created, notFound, badRequest, unauthorized, forbidden, conflict, serverError };
