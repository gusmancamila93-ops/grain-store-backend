const bcrypt = require("bcrypt");
const usuarioRepo = require("./usuario.repository");

const ROLES_VALIDOS = ["ADMINISTRADOR", "VENDEDOR", "CONTADOR"];
const ESTADOS_VALIDOS = ["activo", "inactivo"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 10;

async function listar(filtros) {
  const usuarios = await usuarioRepo.findAll(filtros);
  return { status: 200, body: { success: true, message: "Usuarios obtenidos", data: { usuarios } } };
}

async function obtenerPorId(id) {
  const usuario = await usuarioRepo.findById(id);
  if (!usuario) {
    return { status: 404, body: { success: false, message: "Usuario no encontrado" } };
  }
  return { status: 200, body: { success: true, message: "Usuario obtenido", data: { usuario } } };
}

async function crear({ nombre, correo, contrasena, rol }) {
  if (!nombre || !correo || !contrasena || !rol) {
    return { status: 400, body: { success: false, message: "nombre, correo, contrasena y rol son obligatorios" } };
  }
  if (!EMAIL_REGEX.test(correo)) {
    return { status: 400, body: { success: false, message: "Correo con formato inválido" } };
  }
  if (!ROLES_VALIDOS.includes(rol)) {
    return { status: 400, body: { success: false, message: `Rol inválido. Opciones: ${ROLES_VALIDOS.join(", ")}` } };
  }
  if (contrasena.length < 6) {
    return { status: 400, body: { success: false, message: "La contraseña debe tener mínimo 6 caracteres" } };
  }

  const existente = await usuarioRepo.findByEmail(correo);
  if (existente) {
    return { status: 409, body: { success: false, message: "El correo ya está registrado" } };
  }

  const hash = await bcrypt.hash(contrasena, SALT_ROUNDS);
  const usuario = await usuarioRepo.create({ nombre, correo, contrasena: hash, rol });

  return { status: 201, body: { success: true, message: "Usuario creado correctamente", data: { usuario } } };
}

async function actualizar(id, datos) {
  const { nombre, correo, rol, estado, contrasena } = datos;

  const existente = await usuarioRepo.findById(id);
  if (!existente) {
    return { status: 404, body: { success: false, message: "Usuario no encontrado" } };
  }

  if (correo && !EMAIL_REGEX.test(correo)) {
    return { status: 400, body: { success: false, message: "Correo con formato inválido" } };
  }
  if (rol && !ROLES_VALIDOS.includes(rol)) {
    return { status: 400, body: { success: false, message: `Rol inválido. Opciones: ${ROLES_VALIDOS.join(", ")}` } };
  }
  if (estado && !ESTADOS_VALIDOS.includes(estado)) {
    return { status: 400, body: { success: false, message: `Estado inválido. Opciones: ${ESTADOS_VALIDOS.join(", ")}` } };
  }

  // Si se envía nueva contraseña, hashearla
  if (contrasena) {
    if (contrasena.length < 6) {
      return { status: 400, body: { success: false, message: "La contraseña debe tener mínimo 6 caracteres" } };
    }
    const hash = await bcrypt.hash(contrasena, SALT_ROUNDS);
    await usuarioRepo.updatePassword(id, hash);
  }

  const usuario = await usuarioRepo.update(id, { nombre, correo, rol, estado });
  return { status: 200, body: { success: true, message: "Usuario actualizado correctamente", data: { usuario } } };
}

async function eliminar(id) {
  const existente = await usuarioRepo.findById(id);
  if (!existente) {
    return { status: 404, body: { success: false, message: "Usuario no encontrado" } };
  }
  await usuarioRepo.remove(id);
  return { status: 200, body: { success: true, message: "Usuario eliminado correctamente", data: null } };
}

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar };
