const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const env = require("../../config/env");
const userRepo = require("./user.repository");

const ROLES_VALIDOS = ["ADMINISTRADOR", "VENDEDOR", "CONTADOR"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 10;

/**
 * Genera un token JWT con datos mínimos del usuario.
 */
function signToken(usuario) {
  return jwt.sign(
    {
      id: usuario.id,
      correo: usuario.correo,
      rol: usuario.rol,
      nombre: usuario.nombre,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

/**
 * Registrar un nuevo usuario.
 */
async function register({ nombre, correo, contrasena, rol }) {
  // Validaciones
  if (!nombre || !correo || !contrasena) {
    return { status: 400, body: { success: false, message: "nombre, correo y contrasena son obligatorios" } };
  }
  if (!EMAIL_REGEX.test(correo)) {
    return { status: 400, body: { success: false, message: "El correo no tiene formato válido" } };
  }
  if (contrasena.length < 6) {
    return { status: 400, body: { success: false, message: "La contraseña debe tener mínimo 6 caracteres" } };
  }
  if (rol && !ROLES_VALIDOS.includes(rol)) {
    return { status: 400, body: { success: false, message: `Rol inválido. Opciones: ${ROLES_VALIDOS.join(", ")}` } };
  }

  // Verificar duplicado
  const existente = await userRepo.findByEmail(correo);
  if (existente) {
    return { status: 409, body: { success: false, message: "El correo ya está registrado" } };
  }

  // Hashear contraseña y crear usuario
  const hash = await bcrypt.hash(contrasena, SALT_ROUNDS);
  const nuevoUsuario = await userRepo.create({ nombre, correo, contrasena: hash, rol });

  return {
    status: 201,
    body: {
      success: true,
      message: "Usuario registrado correctamente",
      data: { usuario: nuevoUsuario, token: signToken(nuevoUsuario) },
    },
  };
}

/**
 * Iniciar sesión.
 */
async function login({ correo, contrasena }) {
  if (!correo || !contrasena) {
    return { status: 400, body: { success: false, message: "correo y contrasena son obligatorios" } };
  }

  const usuario = await userRepo.findByEmail(correo);
  if (!usuario) {
    return { status: 401, body: { success: false, message: "Credenciales inválidas" } };
  }

  if (usuario.estado !== "activo") {
    return { status: 403, body: { success: false, message: "Usuario inactivo. Contacte al administrador" } };
  }

  const passwordValido = await bcrypt.compare(contrasena, usuario.contrasena);
  if (!passwordValido) {
    return { status: 401, body: { success: false, message: "Credenciales inválidas" } };
  }

  // Datos públicos (sin contraseña)
  const { contrasena: _, ...usuarioPublico } = usuario;

  return {
    status: 200,
    body: {
      success: true,
      message: "Inicio de sesión exitoso",
      data: { usuario: usuarioPublico, token: signToken(usuario) },
    },
  };
}

/**
 * Obtener perfil del usuario autenticado.
 */
async function profile(id) {
  const usuario = await userRepo.findById(id);
  if (!usuario) {
    return { status: 404, body: { success: false, message: "Usuario no encontrado" } };
  }
  return { status: 200, body: { success: true, message: "Perfil obtenido", data: { usuario } } };
}

module.exports = { register, login, profile };
