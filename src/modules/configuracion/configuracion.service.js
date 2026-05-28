const configRepo = require("./configuracion.repository");

async function listar() {
  const config = await configRepo.findAll();
  // Convertir a objeto clave:valor para fácil consumo
  const datos = {};
  for (const row of config) datos[row.clave] = row.valor;
  return { status: 200, body: { success: true, message: "Configuración obtenida", data: { configuracion: datos } } };
}

async function obtenerPorClave(clave) {
  const config = await configRepo.findByClave(clave);
  if (!config) {
    return { status: 404, body: { success: false, message: "Clave de configuración no encontrada" } };
  }
  return { status: 200, body: { success: true, message: "Configuración obtenida", data: { configuracion: config } } };
}

async function actualizar(clave, { valor, descripcion }) {
  if (valor === undefined || valor === null) {
    return { status: 400, body: { success: false, message: "El campo 'valor' es obligatorio" } };
  }
  const config = await configRepo.upsert(clave, valor, descripcion);
  return { status: 200, body: { success: true, message: "Configuración actualizada", data: { configuracion: config } } };
}

async function actualizarVarios(pares) {
  if (!Array.isArray(pares) || pares.length === 0) {
    return { status: 400, body: { success: false, message: "Se esperaba un arreglo de { clave, valor }" } };
  }
  await configRepo.updateMany(pares);
  const config = await configRepo.findAll();
  const datos = {};
  for (const row of config) datos[row.clave] = row.valor;
  return { status: 200, body: { success: true, message: "Configuración actualizada", data: { configuracion: datos } } };
}

module.exports = { listar, obtenerPorClave, actualizar, actualizarVarios };
