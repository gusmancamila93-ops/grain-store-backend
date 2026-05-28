const clienteRepo = require("./cliente.repository");

const TIPOS_VALIDOS = ["natural", "empresarial"];

async function listar(filtros) {
  const clientes = await clienteRepo.findAll(filtros);
  return { status: 200, body: { success: true, message: "Clientes obtenidos", data: { clientes } } };
}

async function obtenerPorId(id) {
  const cliente = await clienteRepo.findById(id);
  if (!cliente) {
    return { status: 404, body: { success: false, message: "Cliente no encontrado" } };
  }
  return { status: 200, body: { success: true, message: "Cliente obtenido", data: { cliente } } };
}

async function crear(datos) {
  const { nombre, tipo } = datos;

  if (!nombre) {
    return { status: 400, body: { success: false, message: "El nombre del cliente es obligatorio" } };
  }
  if (tipo && !TIPOS_VALIDOS.includes(tipo)) {
    return { status: 400, body: { success: false, message: `Tipo inválido. Opciones: ${TIPOS_VALIDOS.join(", ")}` } };
  }

  const cliente = await clienteRepo.create(datos);
  return { status: 201, body: { success: true, message: "Cliente creado correctamente", data: { cliente } } };
}

async function actualizar(id, datos) {
  const existente = await clienteRepo.findById(id);
  if (!existente) {
    return { status: 404, body: { success: false, message: "Cliente no encontrado" } };
  }
  if (datos.tipo && !TIPOS_VALIDOS.includes(datos.tipo)) {
    return { status: 400, body: { success: false, message: `Tipo inválido. Opciones: ${TIPOS_VALIDOS.join(", ")}` } };
  }

  const cliente = await clienteRepo.update(id, datos);
  return { status: 200, body: { success: true, message: "Cliente actualizado correctamente", data: { cliente } } };
}

async function eliminar(id) {
  const existente = await clienteRepo.findById(id);
  if (!existente) {
    return { status: 404, body: { success: false, message: "Cliente no encontrado" } };
  }
  await clienteRepo.remove(id);
  return { status: 200, body: { success: true, message: "Cliente eliminado correctamente", data: null } };
}

async function deudores() {
  const clientes = await clienteRepo.findDeudores();
  return { status: 200, body: { success: true, message: "Clientes deudores obtenidos", data: { clientes } } };
}

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar, deudores };
